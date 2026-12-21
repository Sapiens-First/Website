import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { isAdmin, requireAdmin } from "./model";

const SETTINGS_KEY = "special-session" as const;
const DEFAULT_START = 100;
const DEFAULT_STEP = 100;
const MAX_GOAL = 1_000_000;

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

function emptyDistricts(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    district: index + 1,
    calls: 0,
    clicks: 0,
  }));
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
  const assembly = emptyDistricts(80);
  const senate = emptyDistricts(40);
  let confirmedCalls = 0;
  let clicks = 0;
  let governorCalls = 0;
  let governorClicks = 0;
  for (const row of await ctx.db.query("calls").collect()) {
    const bucket = row.kind === "call" ? "calls" : "clicks";
    if (row.kind === "call") confirmedCalls += 1;
    else clicks += 1;
    if (row.office === "Governor") {
      if (row.kind === "call") governorCalls += 1;
      else governorClicks += 1;
      continue;
    }
    const list = row.office === "Assembly" ? assembly : senate;
    const index = (row.district ?? 0) - 1;
    if (index >= 0 && index < list.length) list[index][bucket] += 1;
  }
  return {
    confirmedCalls,
    clicks,
    governorCalls,
    governorClicks,
    assemblyCalled: assembly.filter((row) => row.calls > 0).length,
    senateCalled: senate.filter((row) => row.calls > 0).length,
    assembly,
    senate,
  };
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
