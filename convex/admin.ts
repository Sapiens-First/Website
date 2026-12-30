import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import {
  assignmentsByGovernance,
  assignmentsByProfileGovernance,
  governanceByPublicId,
  isCurrent,
  profileByUser,
  today,
  websiteAdministratorRoleId,
} from "./model";

export const pendingReports = internalQuery({
  args: {},
  handler: async (ctx) =>
    (
      await ctx.db
        .query("reports")
        .withIndex("by_approved", (q) => q.eq("approved", false))
        .order("desc")
        .take(200)
    ).map((r) => ({
      id: r._id,
      at: new Date(r._creationTime).toISOString(),
      zip: r.zip,
      type: r.type,
      description: r.description,
    })),
});

export const setApproved = internalMutation({
  args: { id: v.id("reports"), approved: v.optional(v.boolean()) },
  handler: async (ctx, { id, approved }) => {
    await ctx.db.patch("reports", id, { approved: approved ?? true });
    return { ok: true };
  },
});

export const setWebsiteAdministrator = internalMutation({
  args: { userId: v.id("users"), grant: v.boolean() },
  returns: v.object({ ok: v.literal(true), grant: v.boolean() }),
  handler: async (ctx, { userId, grant }) => {
    const user = await ctx.db.get(userId);
    if (!user) throw new Error("No user with that id.");
    const profile = await profileByUser(ctx, userId);
    if (!profile) throw new Error("That user has no profile.");
    const day = await today(ctx);
    let role = await governanceByPublicId(ctx, websiteAdministratorRoleId);
    if (!role) {
      if (!grant)
        throw new Error("The website administrator role does not exist.");
      await ctx.db.insert("governance", {
        publicId: websiteAdministratorRoleId,
        name: "Website administrator",
        type: "Role",
        status: "Active",
        hasTarget: false,
      });
      role = await governanceByPublicId(ctx, websiteAdministratorRoleId);
    }
    if (
      !role ||
      role.type !== "Role" ||
      role.name !== "Website administrator" ||
      role.status !== "Active"
    )
      throw new Error("G-900 is not the active website administrator role.");
    const mine = (
      await assignmentsByProfileGovernance(
        ctx,
        profile.legacyId,
        websiteAdministratorRoleId,
      )
    ).filter((row) => isCurrent(row, day));
    if (grant) {
      if (mine.length === 0)
        await ctx.db.insert("assignments", {
          legacyId: crypto.randomUUID(),
          governanceId: websiteAdministratorRoleId,
          profileLegacyId: profile.legacyId,
          userId,
          assignmentType: "Energizer",
          startedAt: day,
          createdAt: Date.now(),
          open: true,
        });
      else
        for (const row of mine)
          if (row.userId !== userId || row.userIdBackfilled)
            await ctx.db.patch(row._id, {
              userId,
              userIdBackfilled: undefined,
            });
      return { ok: true as const, grant };
    }
    if (mine.length === 0)
      throw new Error("That user does not currently hold the role.");
    const others = (
      await assignmentsByGovernance(ctx, websiteAdministratorRoleId)
    ).filter(
      (row) => row.profileLegacyId !== profile.legacyId && isCurrent(row, day),
    );
    if (others.length === 0)
      throw new Error("The last website administrator cannot be removed.");
    for (const row of mine)
      await ctx.db.patch(row._id, { endedAt: day, open: false });
    return { ok: true as const, grant };
  },
});

export const setProgressPublic = internalMutation({
  args: { public: v.boolean() },
  handler: async (ctx, { public: next }) => {
    const row = await ctx.db
      .query("progressSettings")
      .withIndex("by_key", (q) => q.eq("key", "special-session"))
      .unique();
    if (row) await ctx.db.patch(row._id, { public: next });
    else
      await ctx.db.insert("progressSettings", {
        key: "special-session",
        public: next,
        startGoal: 100,
        step: 100,
      });
    return { ok: true, public: next };
  },
});

export const rebuildProgressCounts = internalMutation({
  args: {},
  handler: async (ctx) => {
    await ctx.scheduler.runAfter(0, internal.progress.rebuildCounts, {});
    return { ok: true };
  },
});

const COLUMNS = {
  signups: [
    "first",
    "last",
    "email",
    "zip",
    "assembly",
    "senate",
    "otherDistricts",
    "page",
    "userId",
  ],
  calls: ["kind", "office", "district", "official", "signupId", "userId"],
  reports: ["zip", "assembly", "senate", "type", "description", "approved"],
} as const;

export const csv = internalQuery({
  args: {
    table: v.union(
      v.literal("signups"),
      v.literal("calls"),
      v.literal("reports"),
    ),
    cursor: v.union(v.string(), v.null()),
  },
  handler: async (ctx, { table, cursor }) => {
    const cols: readonly string[] = COLUMNS[table];
    const cell = (value: unknown) => {
      let s = value === null || value === undefined ? "" : String(value);
      if (/^[=+\-@]/.test(s)) s = "'" + s;
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const page = await ctx.db.query(table).paginate({ cursor, numItems: 2000 });
    const lines = page.page.map((row) => {
      const r = row as Record<string, unknown>;
      return [
        new Date(row._creationTime).toISOString(),
        ...cols.map((c) => r[c]),
      ]
        .map(cell)
        .join(",");
    });
    return {
      header: ["timestamp", ...cols].join(","),
      lines,
      cursor: page.continueCursor,
      isDone: page.isDone,
    };
  },
});
