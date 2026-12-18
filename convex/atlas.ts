import { v } from "convex/values";
import { query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import {
  countsAsMember,
  currentMember,
  governanceByPublicId,
  isCurrent,
  profileByLegacy,
  today,
} from "./model";

const nullableText = v.union(v.string(), v.null());

const atlasRow = v.object({
  id: v.string(),
  name: v.string(),
  type: v.union(v.literal("Circle"), v.literal("Role")),
  parent_circle_id: nullableText,
  purpose: nullableText,
  accountabilities: nullableText,
  privileges: nullableText,
  definition_note: nullableText,
});

export const publicAtlas = query({
  args: {},
  returns: v.array(atlasRow),
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("governance")
      .withIndex("by_status", (q) => q.eq("status", "Active"))
      .take(500);
    return rows
      .map((row) => ({
        id: row.publicId,
        name: row.name,
        type: row.type,
        parent_circle_id: row.parentCircleId ?? null,
        purpose: row.purpose ?? null,
        accountabilities: row.accountabilities ?? null,
        privileges: row.privileges ?? null,
        definition_note: row.definitionNote ?? null,
      }))
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  },
});

const myRole = v.object({
  governanceId: v.string(),
  name: v.string(),
  purpose: v.string(),
  accountabilities: v.string(),
  circleId: v.string(),
  circleName: v.string(),
});

export const myRoles = query({
  args: {},
  returns: v.array(myRole),
  handler: async (ctx) => {
    const member = await currentMember(ctx);
    if (!member) return [];
    const day = await today(ctx);
    const assignments = await ctx.db
      .query("assignments")
      .withIndex("by_profile", (q) =>
        q.eq("profileLegacyId", member.profile.legacyId),
      )
      .take(100);
    const roles = [];
    for (const assignment of assignments) {
      const governance = await governanceByPublicId(
        ctx,
        assignment.governanceId,
      );
      if (!governance || !countsAsMember(assignment, governance, day)) continue;
      const parent = governance.parentCircleId
        ? await governanceByPublicId(ctx, governance.parentCircleId)
        : null;
      roles.push({
        governanceId: governance.publicId,
        name: governance.name.trim(),
        purpose: governance.purpose ?? "",
        accountabilities: governance.accountabilities ?? "",
        circleId: governance.parentCircleId ?? "",
        circleName: parent?.name ?? "",
      });
    }
    return roles.sort((a, b) => a.name.localeCompare(b.name, "en"));
  },
});

async function holdsMembership(ctx: QueryCtx, legacyId: string, day: string) {
  const assignments = await ctx.db
    .query("assignments")
    .withIndex("by_profile", (q) => q.eq("profileLegacyId", legacyId))
    .take(100);
  for (const assignment of assignments) {
    const governance = await governanceByPublicId(ctx, assignment.governanceId);
    if (countsAsMember(assignment, governance, day)) return true;
  }
  return false;
}

export const roleHolders = query({
  args: {},
  returns: v.array(
    v.object({
      governanceId: v.string(),
      holderName: v.string(),
    }),
  ),
  handler: async (ctx) => {
    const viewer = await currentMember(ctx);
    if (!viewer) return [];
    const day = await today(ctx);
    const member = await holdsMembership(ctx, viewer.profile.legacyId, day);
    const assignments = await ctx.db
      .query("assignments")
      .withIndex("by_open", (q) => q.eq("open", true))
      .take(500);
    const seen = new Set<string>();
    const rows = [];
    for (const assignment of assignments) {
      if (!assignment.profileLegacyId || !isCurrent(assignment, day)) continue;
      if (!member && assignment.profileLegacyId !== viewer.profile.legacyId)
        continue;
      const governance = await governanceByPublicId(
        ctx,
        assignment.governanceId,
      );
      if (
        !governance ||
        governance.status === "Retired" ||
        governance.status === "Completed"
      )
        continue;
      const holder = await profileByLegacy(ctx, assignment.profileLegacyId);
      const name = holder?.fullName?.trim() ?? "";
      if (!name || name.includes("@")) continue;
      const key = JSON.stringify([governance.publicId, name]);
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ governanceId: governance.publicId, holderName: name });
    }
    return rows;
  },
});
