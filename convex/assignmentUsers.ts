import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { profileByLegacy } from "./model";

export const backfill = internalMutation({
  args: {
    dryRun: v.boolean(),
    cursor: v.union(v.string(), v.null()),
  },
  returns: v.object({
    inserted: v.number(),
    updated: v.number(),
    unchanged: v.number(),
    skipped: v.number(),
    continueCursor: v.string(),
    isDone: v.boolean(),
  }),
  handler: async (ctx, { dryRun, cursor }) => {
    const page = await ctx.db
      .query("assignments")
      .paginate({ cursor, numItems: 100 });
    let updated = 0;
    let unchanged = 0;
    let skipped = 0;
    for (const row of page.page) {
      if (!row.profileLegacyId) {
        skipped += 1;
        continue;
      }
      const profile = await profileByLegacy(ctx, row.profileLegacyId);
      if (!profile) {
        skipped += 1;
        continue;
      }
      if (row.userId === profile.userId) {
        unchanged += 1;
        continue;
      }
      if (!dryRun) await ctx.db.patch(row._id, { userId: profile.userId });
      updated += 1;
    }
    return {
      inserted: 0,
      updated,
      unchanged,
      skipped,
      continueCursor: page.continueCursor,
      isDone: page.isDone,
    };
  },
});
