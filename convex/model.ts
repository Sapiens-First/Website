import { ConvexError } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";

type Reader = QueryCtx | MutationCtx;

export function blank(value: string | null | undefined) {
  const text = value?.trim() ?? "";
  return text ? text : undefined;
}

export function isCurrent(
  row: { startedAt: string; endedAt?: string },
  today: string,
) {
  return (
    row.startedAt <= today && (row.endedAt === undefined || row.endedAt > today)
  );
}

export async function today(ctx: Reader) {
  const clock = await ctx.db
    .query("clock")
    .withIndex("by_key", (q) => q.eq("key", "today"))
    .unique();
  if (!clock) throw new ConvexError({ code: "CLOCK_NOT_SET" });
  return clock.today;
}

export async function profileByUser(ctx: Reader, userId: Id<"users">) {
  return await ctx.db
    .query("profiles")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .unique();
}

export async function profileByLegacy(ctx: Reader, legacyId: string) {
  return await ctx.db
    .query("profiles")
    .withIndex("by_legacyId", (q) => q.eq("legacyId", legacyId))
    .unique();
}

export async function governanceByPublicId(ctx: Reader, publicId: string) {
  return await ctx.db
    .query("governance")
    .withIndex("by_publicId", (q) => q.eq("publicId", publicId))
    .unique();
}

export function countsAsMember(
  assignment: { startedAt: string; endedAt?: string },
  governance: Doc<"governance"> | null,
  day: string,
) {
  return (
    !!governance &&
    governance.status !== "Retired" &&
    governance.status !== "Completed" &&
    isCurrent(assignment, day)
  );
}

export async function currentMember(
  ctx: Reader,
): Promise<{ user: Doc<"users">; profile: Doc<"profiles"> } | null> {
  const userId = await getAuthUserId(ctx);
  if (!userId) return null;
  const user = await ctx.db.get(userId);
  if (!user) return null;
  const profile = await profileByUser(ctx, user._id);
  if (!profile) return null;
  return { user, profile };
}

export async function requireMember(ctx: Reader) {
  const member = await currentMember(ctx);
  if (!member) throw new ConvexError({ code: "UNAUTHENTICATED" });
  return member;
}

export const websiteAdministratorRoleId = "G-900";

export async function assignmentsByProfile(
  ctx: Reader,
  profileLegacyId: string,
) {
  const rows: Doc<"assignments">[] = [];
  let cursor: string | null = null;
  for (;;) {
    const page = await ctx.db
      .query("assignments")
      .withIndex("by_profile", (q) => q.eq("profileLegacyId", profileLegacyId))
      .paginate({ cursor, numItems: 100 });
    rows.push(...page.page);
    if (page.isDone) return rows;
    cursor = page.continueCursor;
  }
}

export async function assignmentsByGovernance(
  ctx: Reader,
  governanceId: string,
) {
  const rows: Doc<"assignments">[] = [];
  let cursor: string | null = null;
  for (;;) {
    const page = await ctx.db
      .query("assignments")
      .withIndex("by_governance", (q) => q.eq("governanceId", governanceId))
      .paginate({ cursor, numItems: 100 });
    rows.push(...page.page);
    if (page.isDone) return rows;
    cursor = page.continueCursor;
  }
}

export async function isAdmin(ctx: Reader) {
  const member = await currentMember(ctx);
  if (!member) return false;
  const role = await governanceByPublicId(ctx, websiteAdministratorRoleId);
  if (!role || role.type !== "Role" || role.status !== "Active") return false;
  const clock = await ctx.db
    .query("clock")
    .withIndex("by_key", (q) => q.eq("key", "today"))
    .unique();
  if (!clock) return false;
  const assignments = await assignmentsByProfile(ctx, member.profile.legacyId);
  return assignments.some(
    (assignment) =>
      assignment.governanceId === websiteAdministratorRoleId &&
      isCurrent(assignment, clock.today),
  );
}

export async function requireAdmin(ctx: Reader) {
  if (!(await isAdmin(ctx))) throw new ConvexError({ code: "FORBIDDEN" });
}
