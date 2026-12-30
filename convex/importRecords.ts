import { ConvexError, v } from "convex/values";
import type {
  WithOptionalSystemFields,
  WithoutSystemFields,
} from "convex/server";
import { internalMutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import {
  assignmentType,
  campaignId,
  engagementLevel,
  governanceStatus,
  governanceType,
  interestTopic,
} from "./schema";
import type { Doc, Id, TableNames } from "./_generated/dataModel";
import { isCurrent, profileByLegacy } from "./model";
import { upsertSupporter } from "./supporters";

const optionalText = v.optional(v.union(v.string(), v.null()));

const counts = v.object({ inserted: v.number(), updated: v.number() });

type Counts = { inserted: number; updated: number };

function text(value: string | null | undefined) {
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : undefined;
}

function stamp(value: string) {
  const time = Date.parse(value);
  if (Number.isNaN(time)) throw new ConvexError({ code: "INVALID_TIMESTAMP" });
  return time;
}

function same<T extends TableNames>(
  existing: Doc<T>,
  next: WithoutSystemFields<Doc<T>>,
) {
  const before: Record<string, unknown> = existing;
  const after: Record<string, unknown> = next;
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) {
    if (key === "_id" || key === "_creationTime") continue;
    if (before[key] !== after[key]) return false;
  }
  return true;
}

async function upsert<T extends TableNames>(
  ctx: MutationCtx,
  table: T,
  existing: Doc<T> | null,
  next: WithoutSystemFields<Doc<T>> & WithOptionalSystemFields<Doc<T>>,
  tally: Counts,
): Promise<Id<T>> {
  if (!existing) {
    tally.inserted += 1;
    return await ctx.db.insert(table, next);
  }
  if (!same(existing, next)) {
    await ctx.db.replace(table, existing._id, next);
    tally.updated += 1;
  }
  return existing._id;
}

function tallies() {
  return { inserted: 0, updated: 0 };
}

export const load = internalMutation({
  args: {
    accounts: v.array(
      v.object({
        id: v.string(),
        email: v.string(),
        googleSubject: v.string(),
        name: optionalText,
        image: optionalText,
      }),
    ),
    profiles: v.array(
      v.object({
        id: v.string(),
        full_name: optionalText,
        country_code: optionalText,
        city: optionalText,
        region: optionalText,
        postal_code: optionalText,
        phone: optionalText,
        address: optionalText,
        created_at: v.string(),
        updated_at: v.string(),
        agreement_version: optionalText,
        agreement_accepted_at: optionalText,
        primary_email: optionalText,
      }),
    ),
    governance: v.array(
      v.object({
        id: v.string(),
        name: v.string(),
        type: governanceType,
        parent_circle_id: optionalText,
        purpose: optionalText,
        accountabilities: optionalText,
        scope: optionalText,
        privileges: optionalText,
        status: governanceStatus,
        definition_note: optionalText,
        engagement_level: v.optional(v.union(engagementLevel, v.null())),
        assignment_basis: optionalText,
        profile_id: optionalText,
        display_initials: optionalText,
        target_by: optionalText,
        opens_after_id: optionalText,
      }),
    ),
    assignments: v.array(
      v.object({
        id: v.string(),
        governance_id: v.string(),
        profile_id: optionalText,
        assignment_type: assignmentType,
        engagement_level: v.optional(v.union(engagementLevel, v.null())),
        started_at: v.string(),
        ended_at: optionalText,
        created_at: v.string(),
        created_by: optionalText,
      }),
    ),
    discord: v.array(
      v.object({
        profile_id: v.string(),
        discord_user_id: v.string(),
        discord_username: v.string(),
        linked_at: v.string(),
      }),
    ),
    interests: v.array(
      v.object({
        interest: interestTopic,
        email: v.string(),
        created_at: v.string(),
      }),
    ),
    signatures: v.array(
      v.object({
        id: v.string(),
        campaign_id: campaignId,
        email: v.string(),
        name: optionalText,
        zip: optionalText,
        phone: optionalText,
        email_updates: v.boolean(),
        signed_at: v.string(),
      }),
    ),
  },
  returns: v.object({
    users: counts,
    profiles: counts,
    governance: counts,
    assignments: counts,
    discord: counts,
    interests: counts,
    signatures: counts,
  }),
  handler: async (ctx, args) => {
    const touched = new Set<string>();
    const remember = (value: string | null | undefined) => {
      const email = value?.trim().toLowerCase();
      if (email) touched.add(email);
    };
    const today = new Date().toISOString().slice(0, 10);
    const clock = await ctx.db
      .query("clock")
      .withIndex("by_key", (q) => q.eq("key", "today"))
      .unique();
    if (clock) await ctx.db.patch(clock._id, { today });
    else await ctx.db.insert("clock", { key: "today", today });

    const users = tallies();
    const userIds = new Map<string, Id<"users">>();
    for (const account of args.accounts) {
      const existing = await ctx.db
        .query("users")
        .withIndex("by_legacyId", (q) => q.eq("legacyId", account.id))
        .unique();
      remember(existing?.email);
      const image = text(account.image);
      const userId = await upsert(
        ctx,
        "users",
        existing,
        {
          legacyId: account.id,
          googleSubject: existing?.googleSubject ?? account.googleSubject,
          email: account.email.trim().toLowerCase(),
          name: text(account.name),
          image: image?.startsWith("https://") ? image : undefined,
        },
        users,
      );
      userIds.set(account.id, userId);
    }

    const profiles = tallies();
    for (const row of args.profiles) {
      const existing = await ctx.db
        .query("profiles")
        .withIndex("by_legacyId", (q) => q.eq("legacyId", row.id))
        .unique();
      remember(existing?.primaryEmail);
      const owner =
        userIds.get(row.id) ??
        (
          await ctx.db
            .query("users")
            .withIndex("by_legacyId", (q) => q.eq("legacyId", row.id))
            .unique()
        )?._id;
      if (!owner) throw new ConvexError({ code: "PROFILE_WITHOUT_ACCOUNT" });
      await upsert(
        ctx,
        "profiles",
        existing,
        {
          userId: owner,
          legacyId: row.id,
          fullName: text(row.full_name),
          countryCode: text(row.country_code),
          city: text(row.city),
          region: text(row.region),
          postalCode: text(row.postal_code),
          phone: text(row.phone),
          address: text(row.address),
          agreementVersion: text(row.agreement_version),
          agreementAcceptedAt: row.agreement_accepted_at
            ? stamp(row.agreement_accepted_at)
            : undefined,
          primaryEmail: text(row.primary_email)?.toLowerCase(),
          createdAt: stamp(row.created_at),
          updatedAt: stamp(row.updated_at),
        },
        profiles,
      );
    }

    const governance = tallies();
    for (const row of args.governance) {
      const existing = await ctx.db
        .query("governance")
        .withIndex("by_publicId", (q) => q.eq("publicId", row.id))
        .unique();
      const targetBy = text(row.target_by);
      await upsert(
        ctx,
        "governance",
        existing,
        {
          publicId: row.id,
          name: row.name,
          type: row.type,
          parentCircleId: text(row.parent_circle_id),
          purpose: text(row.purpose),
          accountabilities: text(row.accountabilities),
          scope: text(row.scope),
          privileges: text(row.privileges),
          status: row.status,
          definitionNote: text(row.definition_note),
          engagementLevel: row.engagement_level ?? undefined,
          assignmentBasis: text(row.assignment_basis),
          profileLegacyId: text(row.profile_id),
          displayInitials: text(row.display_initials),
          targetBy,
          opensAfterId: text(row.opens_after_id),
          hasTarget: !!targetBy,
        },
        governance,
      );
    }

    const assignments = tallies();
    for (const row of args.assignments) {
      const existing = await ctx.db
        .query("assignments")
        .withIndex("by_legacyId", (q) => q.eq("legacyId", row.id))
        .unique();
      const endedAt = text(row.ended_at);
      const profileLegacyId = text(row.profile_id);
      const holder = profileLegacyId
        ? await profileByLegacy(ctx, profileLegacyId)
        : null;
      const sameHolder = existing?.profileLegacyId === profileLegacyId;
      const userId = holder
        ? holder.userId
        : sameHolder
          ? existing?.userId
          : undefined;
      await upsert(
        ctx,
        "assignments",
        existing,
        {
          legacyId: row.id,
          governanceId: row.governance_id,
          profileLegacyId,
          ...(userId ? { userId } : {}),
          ...(sameHolder &&
          existing?.userIdBackfilled &&
          userId === existing.userId
            ? { userIdBackfilled: true }
            : {}),
          assignmentType: row.assignment_type,
          engagementLevel: row.engagement_level ?? undefined,
          startedAt: row.started_at,
          endedAt,
          createdAt: stamp(row.created_at),
          createdBy: text(row.created_by),
          open: isCurrent({ startedAt: row.started_at, endedAt }, today),
        },
        assignments,
      );
    }

    const discord = tallies();
    for (const row of args.discord) {
      const existing = await ctx.db
        .query("discordLinks")
        .withIndex("by_profile", (q) => q.eq("profileLegacyId", row.profile_id))
        .unique();
      await upsert(
        ctx,
        "discordLinks",
        existing,
        {
          profileLegacyId: row.profile_id,
          discordUserId: row.discord_user_id,
          discordUsername: row.discord_username,
          linkedAt: stamp(row.linked_at),
        },
        discord,
      );
    }

    const interests = tallies();
    for (const row of args.interests) {
      const email = row.email.trim().toLowerCase();
      const existing = await ctx.db
        .query("interests")
        .withIndex("by_interest_email", (q) =>
          q.eq("interest", row.interest).eq("email", email),
        )
        .unique();
      await upsert(
        ctx,
        "interests",
        existing,
        { interest: row.interest, email, createdAt: stamp(row.created_at) },
        interests,
      );
    }

    const signatures = tallies();
    for (const row of args.signatures) {
      const email = row.email.trim().toLowerCase();
      const existing = await ctx.db
        .query("signatures")
        .withIndex("by_campaign_email", (q) =>
          q.eq("campaignId", row.campaign_id).eq("email", email),
        )
        .unique();
      await upsert(
        ctx,
        "signatures",
        existing,
        {
          legacyId: row.id,
          campaignId: row.campaign_id,
          email,
          name: text(row.name),
          zip: text(row.zip),
          phone: text(row.phone),
          emailUpdates: row.email_updates,
          signedAt: stamp(row.signed_at),
        },
        signatures,
      );
    }

    for (const account of args.accounts) remember(account.email);
    for (const row of args.profiles) remember(row.primary_email);
    for (const row of args.interests) remember(row.email);
    for (const row of args.signatures) remember(row.email);
    for (const email of touched)
      await upsertSupporter(ctx, { email, live: false });

    return {
      users,
      profiles,
      governance,
      assignments,
      discord,
      interests,
      signatures,
    };
  },
});
