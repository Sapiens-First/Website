import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";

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
