import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { isCurrent } from "./model";

export const refresh = internalMutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    const today = new Date().toISOString().slice(0, 10);
    const existing = await ctx.db
      .query("clock")
      .withIndex("by_key", (q) => q.eq("key", "today"))
      .unique();
    if (existing) await ctx.db.patch(existing._id, { today });
    else await ctx.db.insert("clock", { key: "today", today });
    const open = await ctx.db
      .query("assignments")
      .withIndex("by_open", (q) => q.eq("open", true))
      .take(500);
    for (const row of open) {
      const stillOpen = isCurrent(row, today);
      if (!stillOpen) await ctx.db.patch(row._id, { open: false });
    }
    const closed = await ctx.db
      .query("assignments")
      .withIndex("by_open", (q) => q.eq("open", false))
      .take(500);
    for (const row of closed) {
      if (isCurrent(row, today)) await ctx.db.patch(row._id, { open: true });
    }
    return today;
  },
});
