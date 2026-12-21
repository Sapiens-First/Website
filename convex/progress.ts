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

async function writeCounts(
  ctx: MutationCtx,
  key: typeof COUNTS_KEY | typeof REBUILD_KEY,
  counts: Counts,
) {
  const row = await countsRow(ctx, key);
  if (row) await ctx.db.patch(row._id, counts);
  else await ctx.db.insert("progressCounts", { key, ...counts });
}

export async function recordCall(ctx: MutationCtx, row: CallRow) {
  const existing = await countsRow(ctx, COUNTS_KEY);
  const counts = existing
    ? {
        confirmedCalls: existing.confirmedCalls,
        clicks: existing.clicks,
        governorCalls: existing.governorCalls,
        governorClicks: existing.governorClicks,
        assembly: existing.assembly.map((item) => ({ ...item })),
        senate: existing.senate.map((item) => ({ ...item })),
      }
    : emptyCounts();
  applyCall(counts, row);
  await writeCounts(ctx, COUNTS_KEY, counts);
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
  return presentCounts(
    row
      ? {
          confirmedCalls: row.confirmedCalls,
          clicks: row.clicks,
          governorCalls: row.governorCalls,
          governorClicks: row.governorClicks,
          assembly: row.assembly,
          senate: row.senate,
        }
      : emptyCounts(),
  );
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

export const rebuildCounts = internalMutation({
  args: { cursor: v.optional(v.union(v.string(), v.null())) },
  returns: v.object({ ok: v.literal(true), isDone: v.boolean() }),
  handler: async (ctx, { cursor }) => {
    const nextCursor = cursor ?? null;
    if (nextCursor === null) await writeCounts(ctx, REBUILD_KEY, emptyCounts());
    const page = await ctx.db
      .query("calls")
      .paginate({ cursor: nextCursor, numItems: REBUILD_PAGE });
    const staging = await countsRow(ctx, REBUILD_KEY);
    const counts = staging
      ? {
          confirmedCalls: staging.confirmedCalls,
          clicks: staging.clicks,
          governorCalls: staging.governorCalls,
          governorClicks: staging.governorClicks,
          assembly: staging.assembly.map((item) => ({ ...item })),
          senate: staging.senate.map((item) => ({ ...item })),
        }
      : emptyCounts();
    for (const row of page.page) applyCall(counts, row);
    await writeCounts(ctx, REBUILD_KEY, counts);
    if (!page.isDone) {
      await ctx.scheduler.runAfter(0, internal.progress.rebuildCounts, {
        cursor: page.continueCursor,
      });
      return { ok: true as const, isDone: false };
    }
    await writeCounts(ctx, COUNTS_KEY, counts);
    return { ok: true as const, isDone: true };
  },
});
