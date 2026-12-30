import { ConvexError, v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { isAdmin, requireAdmin } from "./model";

const SETTINGS_KEY = "special-session" as const;
const COUNTS_KEY = "special-session" as const;
const REBUILD_KEY = "special-session-rebuild" as const;
const DEFAULT_START = 100;
const DEFAULT_STEP = 100;
const MAX_GOAL = 1_000_000;
const REBUILD_PAGE = 500;
const REBUILD_STALE_MS = 15 * 60 * 1000;

const districtCount = v.object({
  district: v.number(),
  calls: v.number(),
  clicks: v.number(),
});

const summaryResult = v.object({
  confirmedCalls: v.number(),
  clicks: v.number(),
  governorCalls: v.number(),
  governorClicks: v.number(),
  assemblyCalled: v.number(),
  senateCalled: v.number(),
  assembly: v.array(districtCount),
  senate: v.array(districtCount),
  goal: v.object({
    startGoal: v.number(),
    step: v.number(),
    current: v.number(),
  }),
  public: v.boolean(),
});

type Reader = QueryCtx | MutationCtx;
type Counts = {
  confirmedCalls: number;
  clicks: number;
  governorCalls: number;
  governorClicks: number;
  assembly: { district: number; calls: number; clicks: number }[];
  senate: { district: number; calls: number; clicks: number }[];
};
type CallRow = {
  kind: "call" | "click";
  office: "Governor" | "Assembly" | "Senate";
  district: number | null;
};

function emptyDistricts(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    district: index + 1,
    calls: 0,
    clicks: 0,
  }));
}

function emptyCounts(): Counts {
  return {
    confirmedCalls: 0,
    clicks: 0,
    governorCalls: 0,
    governorClicks: 0,
    assembly: emptyDistricts(80),
    senate: emptyDistricts(40),
  };
}

function applyCall(counts: Counts, row: CallRow) {
  const bucket = row.kind === "call" ? "calls" : "clicks";
  if (row.kind === "call") counts.confirmedCalls += 1;
  else counts.clicks += 1;
  if (row.office === "Governor") {
    if (row.kind === "call") counts.governorCalls += 1;
    else counts.governorClicks += 1;
    return;
  }
  const list = row.office === "Assembly" ? counts.assembly : counts.senate;
  const index = (row.district ?? 0) - 1;
  if (index >= 0 && index < list.length) list[index][bucket] += 1;
}

function presentCounts(counts: Counts) {
  return {
    ...counts,
    assemblyCalled: counts.assembly.filter((row) => row.calls > 0).length,
    senateCalled: counts.senate.filter((row) => row.calls > 0).length,
  };
}

async function countsRow(
  ctx: Reader,
  key: typeof COUNTS_KEY | typeof REBUILD_KEY,
) {
  return await ctx.db
    .query("progressCounts")
    .withIndex("by_key", (q) => q.eq("key", key))
    .unique();
}

function snapshot(row: Counts): Counts {
  return {
    confirmedCalls: row.confirmedCalls,
    clicks: row.clicks,
    governorCalls: row.governorCalls,
    governorClicks: row.governorClicks,
    assembly: row.assembly.map((item) => ({ ...item })),
    senate: row.senate.map((item) => ({ ...item })),
  };
}

async function writeCounts(
  ctx: MutationCtx,
  key: typeof COUNTS_KEY | typeof REBUILD_KEY,
  counts: Counts,
  extra: {
    ready: boolean;
    rebuildId?: string;
    rebuildStartedAt?: number;
    rebuildAfter?: number;
    rebuildCursor?: string | null;
  },
) {
  const row = await countsRow(ctx, key);
  const value = {
    ...counts,
    ready: extra.ready,
    rebuildId: extra.rebuildId,
    rebuildStartedAt: extra.rebuildStartedAt,
    rebuildAfter: extra.rebuildAfter,
    rebuildCursor: extra.rebuildCursor,
  };
  if (row) await ctx.db.patch(row._id, value);
  else {
    const { rebuildCursor, ...inserted } = value;
    await ctx.db.insert("progressCounts", {
      key,
      ...inserted,
      ...(rebuildCursor !== undefined ? { rebuildCursor } : {}),
    });
  }
}

function rebuildActive(
  staging: {
    ready: boolean;
    rebuildId?: string;
    rebuildStartedAt?: number;
  } | null,
) {
  return (
    !!staging?.rebuildId &&
    !staging.ready &&
    Date.now() - (staging.rebuildStartedAt ?? 0) < REBUILD_STALE_MS
  );
}

async function startRebuild(ctx: MutationCtx) {
  const staging = await countsRow(ctx, REBUILD_KEY);
  if (rebuildActive(staging)) return staging?.rebuildId;
  const latest = await ctx.db.query("calls").order("desc").take(1);
  const rebuildId = crypto.randomUUID();
  await writeCounts(ctx, REBUILD_KEY, emptyCounts(), {
    ready: false,
    rebuildId,
    rebuildStartedAt: Date.now(),
    rebuildAfter: latest[0]?._creationTime ?? Date.now(),
    rebuildCursor: null,
  });
  await ctx.scheduler.runAfter(0, internal.progress.rebuildCounts, {
    cursor: null,
    rebuildId,
  });
  return rebuildId;
}

export async function recordCall(ctx: MutationCtx, row: CallRow) {
  const staging = await countsRow(ctx, REBUILD_KEY);
  if (staging?.rebuildId && !staging.ready) {
    const counts = snapshot(staging);
    applyCall(counts, row);
    await writeCounts(ctx, REBUILD_KEY, counts, {
      ready: false,
      rebuildId: staging.rebuildId,
      rebuildStartedAt: staging.rebuildStartedAt,
      rebuildAfter: staging.rebuildAfter,
      rebuildCursor: staging.rebuildCursor,
    });
    return;
  }
  const existing = await countsRow(ctx, COUNTS_KEY);
  if (existing?.ready) {
    const counts = snapshot(existing);
    applyCall(counts, row);
    await writeCounts(ctx, COUNTS_KEY, counts, { ready: true });
    return;
  }
  const sample = await ctx.db.query("calls").take(2);
  if (sample.length <= 1) {
    const counts = emptyCounts();
    applyCall(counts, row);
    await writeCounts(ctx, COUNTS_KEY, counts, { ready: true });
    return;
  }
  await startRebuild(ctx);
}

function movingGoal(confirmed: number, startGoal: number, step: number) {
  const start = Math.max(1, Math.floor(startGoal));
  const size = Math.max(1, Math.floor(step));
  const total = Math.max(0, Math.floor(confirmed));
  if (total < start) return start;
  return start + (Math.floor((total - start) / size) + 1) * size;
}

function cleanGoal(value: number) {
  if (!Number.isInteger(value) || value < 1 || value > MAX_GOAL)
    throw new ConvexError({ code: "INVALID_GOAL" });
  return value;
}

async function settings(ctx: Reader) {
  const row = await ctx.db
    .query("progressSettings")
    .withIndex("by_key", (q) => q.eq("key", SETTINGS_KEY))
    .unique();
  return {
    public: row?.public ?? false,
    startGoal: row?.startGoal ?? DEFAULT_START,
    step: row?.step ?? DEFAULT_STEP,
    id: row?._id,
  };
}

async function canRead(ctx: Reader) {
  const current = await settings(ctx);
  return current.public || (await isAdmin(ctx));
}

async function tally(ctx: QueryCtx) {
  const row = await countsRow(ctx, COUNTS_KEY);
  if (row?.ready) return presentCounts(snapshot(row));
  const sample = await ctx.db.query("calls").take(1);
  if (sample.length === 0) return presentCounts(emptyCounts());
  throw new ConvexError({ code: "COUNTS_NOT_READY" });
}

export const access = query({
  args: {},
  returns: v.object({
    allowed: v.boolean(),
    admin: v.boolean(),
    public: v.boolean(),
  }),
  handler: async (ctx) => {
    const current = await settings(ctx);
    const admin = await isAdmin(ctx);
    return {
      allowed: current.public || admin,
      admin,
      public: current.public,
    };
  },
});

export const summary = query({
  args: {},
  returns: summaryResult,
  handler: async (ctx) => {
    if (!(await canRead(ctx))) throw new ConvexError({ code: "FORBIDDEN" });
    const current = await settings(ctx);
    const counts = await tally(ctx);
    return {
      ...counts,
      goal: {
        startGoal: current.startGoal,
        step: current.step,
        current: movingGoal(
          counts.confirmedCalls,
          current.startGoal,
          current.step,
        ),
      },
      public: current.public,
    };
  },
});

export const setGoal = mutation({
  args: { startGoal: v.number(), step: v.number() },
  returns: v.object({
    startGoal: v.number(),
    step: v.number(),
  }),
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const startGoal = cleanGoal(args.startGoal);
    const step = cleanGoal(args.step);
    const current = await settings(ctx);
    if (current.id) await ctx.db.patch(current.id, { startGoal, step });
    else
      await ctx.db.insert("progressSettings", {
        key: SETTINGS_KEY,
        public: false,
        startGoal,
        step,
      });
    return { startGoal, step };
  },
});

export const setPublic = mutation({
  args: { public: v.boolean() },
  returns: v.object({ public: v.boolean() }),
  handler: async (ctx, { public: next }) => {
    await requireAdmin(ctx);
    const current = await settings(ctx);
    if (current.id) await ctx.db.patch(current.id, { public: next });
    else
      await ctx.db.insert("progressSettings", {
        key: SETTINGS_KEY,
        public: next,
        startGoal: DEFAULT_START,
        step: DEFAULT_STEP,
      });
    return { public: next };
  },
});

export const prepare = mutation({
  args: {},
  returns: v.object({ ready: v.boolean() }),
  handler: async (ctx) => {
    if (!(await canRead(ctx))) throw new ConvexError({ code: "FORBIDDEN" });
    const live = await countsRow(ctx, COUNTS_KEY);
    if (live?.ready) return { ready: true };
    const sample = await ctx.db.query("calls").take(1);
    if (sample.length === 0) {
      await writeCounts(ctx, COUNTS_KEY, emptyCounts(), { ready: true });
      return { ready: true };
    }
    await startRebuild(ctx);
    return { ready: false };
  },
});

export const rebuildCounts = internalMutation({
  args: {
    cursor: v.optional(v.union(v.string(), v.null())),
    rebuildId: v.optional(v.string()),
  },
  returns: v.object({
    ok: v.literal(true),
    isDone: v.boolean(),
    skipped: v.boolean(),
  }),
  handler: async (ctx, { cursor, rebuildId }) => {
    const nextCursor = cursor ?? null;
    if (nextCursor === null && !rebuildId) {
      const started = await startRebuild(ctx);
      return { ok: true as const, isDone: false, skipped: !started };
    }
    const staging = await countsRow(ctx, REBUILD_KEY);
    if (!rebuildId || !staging || staging.rebuildId !== rebuildId)
      return { ok: true as const, isDone: true, skipped: true };
    const expected = staging.rebuildCursor ?? null;
    if (expected !== nextCursor)
      return { ok: true as const, isDone: staging.ready, skipped: true };
    const page = await ctx.db
      .query("calls")
      .paginate({ cursor: nextCursor, numItems: REBUILD_PAGE });
    const counts = snapshot(staging);
    const cutoff = staging.rebuildAfter;
    for (const row of page.page) {
      if (cutoff !== undefined && row._creationTime > cutoff) continue;
      applyCall(counts, row);
    }
    if (!page.isDone) {
      await writeCounts(ctx, REBUILD_KEY, counts, {
        ready: false,
        rebuildId,
        rebuildStartedAt: staging.rebuildStartedAt,
        rebuildAfter: cutoff,
        rebuildCursor: page.continueCursor,
      });
      await ctx.scheduler.runAfter(0, internal.progress.rebuildCounts, {
        cursor: page.continueCursor,
        rebuildId,
      });
      return { ok: true as const, isDone: false, skipped: false };
    }
    await writeCounts(ctx, COUNTS_KEY, counts, { ready: true });
    await writeCounts(ctx, REBUILD_KEY, counts, { ready: true });
    return { ok: true as const, isDone: true, skipped: false };
  },
});
