import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const governanceStatus = v.union(
  v.literal("Planned"),
  v.literal("Active"),
  v.literal("Completed"),
  v.literal("Retired"),
  v.literal("Needs definition"),
);

export const governanceType = v.union(v.literal("Circle"), v.literal("Role"));

export const assignmentType = v.union(
  v.literal("Energizer"),
  v.literal("Lead Link"),
  v.literal("Rep Link"),
  v.literal("Facilitator"),
  v.literal("Secretary"),
);

export const engagementLevel = v.union(
  v.literal("Fellow"),
  v.literal("Steward"),
  v.literal("Staff"),
);

export const interestTopic = v.union(
  v.literal("start-a-circle"),
  v.literal("fellowship"),
  v.literal("membership"),
);

export const campaignId = v.union(
  v.literal("freeze-ai"),
  v.literal("stop-1984"),
  v.literal("no-killer-robots"),
  v.literal("citizens-dividend"),
  v.literal("email-newsom"),
);

export const emailConsent = v.union(
  v.literal("opted-in"),
  v.literal("not-opted-in"),
  v.literal("unsubscribed"),
);

export const suppressionReason = v.union(
  v.literal("unsubscribe"),
  v.literal("bounce"),
  v.literal("complaint"),
  v.literal("manual"),
);

export const friendSource = v.union(
  v.literal("legacy-list"),
  v.literal("zeffy"),
  v.literal("manual"),
);

export const friendStatus = v.union(
  v.literal("active"),
  v.literal("unsubscribed"),
);

export const giftChannel = v.union(
  v.literal("zeffy"),
  v.literal("check"),
  v.literal("daf"),
  v.literal("wire_ach"),
  v.literal("grant"),
  v.literal("manifund"),
  v.literal("other"),
);

export const giftStage = v.union(
  v.literal("pipeline"),
  v.literal("committed"),
  v.literal("received"),
  v.literal("banked"),
);

export const giftType = v.union(
  v.literal("grant"),
  v.literal("individual_donation"),
  v.literal("fiscal_sponsorship_fee"),
);

const district = v.union(v.number(), v.null());

export const expenseCategorySource = v.union(
  v.literal("rule"),
  v.literal("human"),
  v.literal("mercury"),
  v.literal("unset"),
);

export const expenseStatus = v.union(
  v.literal("pending"),
  v.literal("posted"),
  v.literal("reversed"),
);

export const expenseKind = v.union(
  v.literal("spend"),
  v.literal("internal_transfer"),
  v.literal("refund"),
);

export default defineSchema({
  users: defineTable({
    legacyId: v.string(),
    googleSubject: v.optional(v.string()),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    image: v.optional(v.string()),
  })
    .index("by_legacyId", ["legacyId"])
    .index("by_googleSubject", ["googleSubject"])
    .index("by_email", ["email"]),
  profiles: defineTable({
    userId: v.id("users"),
    legacyId: v.string(),
    fullName: v.optional(v.string()),
    countryCode: v.optional(v.string()),
    city: v.optional(v.string()),
    region: v.optional(v.string()),
    postalCode: v.optional(v.string()),
    phone: v.optional(v.string()),
    address: v.optional(v.string()),
    agreementVersion: v.optional(v.string()),
    agreementAcceptedAt: v.optional(v.number()),
    primaryEmail: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_legacyId", ["legacyId"])
    .index("by_email", ["primaryEmail"]),
  governance: defineTable({
    publicId: v.string(),
    name: v.string(),
    type: governanceType,
    parentCircleId: v.optional(v.string()),
    purpose: v.optional(v.string()),
    accountabilities: v.optional(v.string()),
    scope: v.optional(v.string()),
    privileges: v.optional(v.string()),
    status: governanceStatus,
    definitionNote: v.optional(v.string()),
    engagementLevel: v.optional(engagementLevel),
    assignmentBasis: v.optional(v.string()),
    profileLegacyId: v.optional(v.string()),
    displayInitials: v.optional(v.string()),
    targetBy: v.optional(v.string()),
    opensAfterId: v.optional(v.string()),
    hasTarget: v.boolean(),
  })
    .index("by_publicId", ["publicId"])
    .index("by_status", ["status"]),
  assignments: defineTable({
    legacyId: v.string(),
    governanceId: v.string(),
    profileLegacyId: v.optional(v.string()),
    userId: v.optional(v.id("users")),
    userIdBackfilled: v.optional(v.boolean()),
    assignmentType,
    engagementLevel: v.optional(engagementLevel),
    startedAt: v.string(),
    endedAt: v.optional(v.string()),
    createdAt: v.number(),
    createdBy: v.optional(v.string()),
    open: v.boolean(),
  })
    .index("by_legacyId", ["legacyId"])
    .index("by_profile", ["profileLegacyId"])
    .index("by_userId", ["userId"])
    .index("by_profile_governance", ["profileLegacyId", "governanceId"])
    .index("by_governance", ["governanceId"])
    .index("by_open", ["open"]),
  discordLinks: defineTable({
    profileLegacyId: v.string(),
    discordUserId: v.string(),
    discordUsername: v.string(),
    linkedAt: v.number(),
  })
    .index("by_profile", ["profileLegacyId"])
    .index("by_discordUser", ["discordUserId"]),
  interests: defineTable({
    interest: interestTopic,
    email: v.string(),
    createdAt: v.number(),
  }).index("by_interest_email", ["interest", "email"]),
  signatures: defineTable({
    legacyId: v.string(),
    campaignId,
    email: v.string(),
    name: v.optional(v.string()),
    zip: v.optional(v.string()),
    phone: v.optional(v.string()),
    emailUpdates: v.boolean(),
    signedAt: v.number(),
  }).index("by_campaign_email", ["campaignId", "email"]),
  clock: defineTable({
    key: v.literal("today"),
    today: v.string(),
  }).index("by_key", ["key"]),
  signups: defineTable({
    first: v.string(),
    last: v.string(),
    email: v.string(),
    zip: v.string(),
    assembly: district,
    senate: district,
    otherDistricts: v.string(),
    page: v.string(),
    userId: v.optional(v.id("users")),
  }).index("by_email", ["email"]),
  calls: defineTable({
    kind: v.union(v.literal("call"), v.literal("click")),
    office: v.union(
      v.literal("Governor"),
      v.literal("Assembly"),
      v.literal("Senate"),
    ),
    district,
    official: v.string(),
    signupId: v.optional(v.id("signups")),
    userId: v.optional(v.id("users")),
  }).index("by_kind", ["kind"]),
  progressSettings: defineTable({
    key: v.literal("special-session"),
    public: v.boolean(),
    startGoal: v.number(),
    step: v.number(),
  }).index("by_key", ["key"]),
  progressCounts: defineTable({
    key: v.union(
      v.literal("special-session"),
      v.literal("special-session-rebuild"),
    ),
    confirmedCalls: v.number(),
    clicks: v.number(),
    governorCalls: v.number(),
    governorClicks: v.number(),
    assembly: v.array(
      v.object({
        district: v.number(),
        calls: v.number(),
        clicks: v.number(),
      }),
    ),
    senate: v.array(
      v.object({
        district: v.number(),
        calls: v.number(),
        clicks: v.number(),
      }),
    ),
    ready: v.boolean(),
    rebuildId: v.optional(v.string()),
    rebuildStartedAt: v.optional(v.number()),
    rebuildAfter: v.optional(v.number()),
    rebuildCursor: v.optional(v.union(v.string(), v.null())),
  }).index("by_key", ["key"]),
  reports: defineTable({
    zip: v.string(),
    assembly: district,
    senate: district,
    type: v.string(),
    description: v.string(),
    approved: v.boolean(),
  }).index("by_approved", ["approved"]),
  supporters: defineTable({
    email: v.string(),
    sources: v.array(v.string()),
    consent: emailConsent,
    emailUpdates: v.boolean(),
    optedInAt: v.optional(v.number()),
    optedInVia: v.optional(v.string()),
    unsubscribedAt: v.optional(v.number()),
    suppressed: v.boolean(),
    suppressionReason: v.optional(suppressionReason),
    emailable: v.boolean(),
    unsubscribeToken: v.string(),
    name: v.optional(v.string()),
    zip: v.optional(v.string()),
    phone: v.optional(v.string()),
    userId: v.optional(v.id("users")),
    profileId: v.optional(v.id("profiles")),
    firstSeenAt: v.number(),
    lastSeenAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_emailable", ["emailable"])
    .index("by_unsubscribeToken", ["unsubscribeToken"])
    .index("by_userId", ["userId"]),
  friendsOfTheMovement: defineTable({
    email: v.optional(v.string()),
    legacyId: v.optional(v.string()),
    name: v.optional(v.string()),
    sources: v.array(friendSource),
    anonymous: v.boolean(),
    status: friendStatus,
    addedAt: v.number(),
    unsubscribedAt: v.optional(v.number()),
    importBatchId: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  })
    .index("by_email", ["email"])
    .index("by_legacyId", ["legacyId"])
    .index("by_status", ["status"])
    .index("by_importBatchId", ["importBatchId"]),
  giftFunds: defineTable({
    slug: v.string(),
    feeBps: v.number(),
    minFeeCents: v.number(),
    displayName: v.optional(v.string()),
  }).index("by_slug", ["slug"]),
  gifts: defineTable({
    friendId: v.optional(v.id("friendsOfTheMovement")),
    supporterId: v.optional(v.id("supporters")),
    parentGiftId: v.optional(v.id("gifts")),
    amountCents: v.number(),
    currency: v.string(),
    receivedOn: v.string(),
    channel: giftChannel,
    fund: v.string(),
    stage: giftStage,
    type: giftType,
    feeCents: v.number(),
    netCents: v.number(),
    mercuryMatched: v.boolean(),
    mercuryTransactionId: v.optional(v.string()),
    mercuryMatchedAt: v.optional(v.number()),
    source: v.string(),
    externalId: v.string(),
    notes: v.optional(v.string()),
    importBatchId: v.optional(v.string()),
    recordedAt: v.number(),
    tags: v.optional(v.array(v.string())),
    recurring: v.optional(v.boolean()),
    project: v.optional(v.string()),
  })
    .index("by_source_externalId", ["source", "externalId"])
    .index("by_importBatchId", ["importBatchId"])
    .index("by_fund", ["fund"])
    .index("by_stage", ["stage"])
    .index("by_type", ["type"])
    .index("by_receivedOn", ["receivedOn"])
    .index("by_friendId", ["friendId"])
    .index("by_supporterId", ["supporterId"])
    .index("by_parentGiftId", ["parentGiftId"]),
  expenses: defineTable({
    mercuryTransactionId: v.string(),
    mercuryAccountId: v.string(),
    postedOn: v.string(),
    amountCents: v.number(),
    currency: v.string(),
    counterparty: v.string(),
    mercuryCategory: v.optional(v.string()),
    category: v.string(),
    categorySource: expenseCategorySource,
    memo: v.optional(v.string()),
    status: expenseStatus,
    kind: expenseKind,
    recurring: v.optional(v.boolean()),
    project: v.optional(v.string()),
    recordedAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_mercuryTransactionId", ["mercuryTransactionId"])
    .index("by_postedOn", ["postedOn"])
    .index("by_category", ["category"])
    .index("by_updatedAt", ["updatedAt"]),
  syncState: defineTable({
    key: v.string(),
    cursor: v.optional(v.string()),
    lastRunAt: v.optional(v.number()),
    lastResult: v.optional(v.string()),
  }).index("by_key", ["key"]),
});
