import { ConvexError, v } from "convex/values";
import type { WithoutSystemFields } from "convex/server";
import {
  httpAction,
  internalMutation,
  internalQuery,
} from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { env } from "./_generated/server";
import { giftChannel, giftStage, giftType } from "./schema";

const BATCH = 50;
const LIMIT = 1000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const currencyPattern = /^[A-Z]{3}$/;
const fundPattern = /^[a-z][a-z0-9_]{0,62}$/;
const sourcePattern = /^[a-z][a-z0-9_-]{0,62}$/;
const tagPattern = /^[a-z][a-z0-9_]{0,62}$/;

type Reader = QueryCtx | MutationCtx;
type Gift = WithoutSystemFields<Doc<"gifts">>;
type Channel = Gift["channel"];
type Stage = Gift["stage"];
type GiftKind = Gift["type"];
type Outcome = "inserted" | "unchanged" | "skipped";
type FundRule = { feeBps: number; minFeeCents: number };

const DEFAULT_FUNDS: Record<string, FundRule> = {
  sapiens_first_general: { feeBps: 0, minFeeCents: 0 },
  the_inside_view: { feeBps: 500, minFeeCents: 5000 },
};

const CHANNELS = new Set<string>(
  giftChannel.members.map((member) => member.value),
);
const STAGES = new Set<string>(giftStage.members.map((member) => member.value));
const TYPES = new Set<string>(giftType.members.map((member) => member.value));

const looseValue = v.union(
  v.string(),
  v.number(),
  v.boolean(),
  v.null(),
  v.array(v.union(v.string(), v.number(), v.boolean(), v.null())),
);

const looseRow = v.union(
  v.null(),
  v.boolean(),
  v.number(),
  v.string(),
  v.array(looseValue),
  v.record(v.string(), looseValue),
);

const recordStatus = v.union(
  v.literal("inserted"),
  v.literal("unchanged"),
  v.literal("skipped"),
);

const bucket = v.object({
  grossCents: v.number(),
  feeCents: v.number(),
  netCents: v.number(),
  count: v.number(),
  matchedCount: v.number(),
  unmatchedCount: v.number(),
  matchedGrossCents: v.number(),
  unmatchedGrossCents: v.number(),
});

type ParsedGift = {
  friendId?: Id<"friendsOfTheMovement">;
  supporterId?: Id<"supporters">;
  parentGiftId?: Id<"gifts">;
  amountCents: number;
  currency: string;
  receivedOn: string;
  channel: Channel;
  fund: string;
  stage: Stage;
  type: GiftKind;
  feeCents?: number;
  mercuryMatched: boolean;
  mercuryTransactionId?: string;
  mercuryMatchedAt?: number;
  source: string;
  externalId: string;
  notes?: string;
  tags?: string[];
  recurring?: boolean;
  project?: string;
};

export type ZeffyNotice = {
  email?: string;
  name?: string;
  anonymous: boolean;
  amountCents: number;
  currency: string;
  receivedOn: string;
  paymentId?: string;
  campaign?: string;
  fund: string;
};

function asRecord(value: unknown) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return null;
  return value as Record<string, unknown>;
}

function textOf(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const text = value
    .replace(/[\u0000\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g, "")
    .trim();
  if (!text || text.length > max) return null;
  return text;
}

function emailOf(value: unknown) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (!email || email.length > 254 || !emailPattern.test(email)) return null;
  return email;
}

function isChannel(value: string): value is Channel {
  return CHANNELS.has(value);
}

function isStage(value: string): value is Stage {
  return STAGES.has(value);
}

function isType(value: string): value is GiftKind {
  return TYPES.has(value);
}

function parseTags(value: unknown) {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value)) return null;
  const tags: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") return null;
    const tag = item.trim();
    if (!tagPattern.test(tag)) return null;
    if (!tags.includes(tag)) tags.push(tag);
  }
  return tags.sort();
}

function parseOffset(cursor: string | null) {
  if (cursor === null || cursor === "") return 0;
  if (!/^\d+$/.test(cursor)) throw new ConvexError({ code: "INVALID_CURSOR" });
  return Number(cursor);
}

export function feeFor(amountCents: number, rule: FundRule) {
  if (amountCents <= 0) return 0;
  if (rule.feeBps <= 0 && rule.minFeeCents <= 0) return 0;
  const percent = Math.round((amountCents * rule.feeBps) / 10000);
  return Math.min(amountCents, Math.max(percent, rule.minFeeCents));
}

function fundFromCampaign(campaign: string | undefined) {
  const value = campaign?.toLowerCase() ?? "";
  if (value.includes("inside view")) return "the_inside_view";
  return "sapiens_first_general";
}

function dollarsToCents(value: string) {
  const normalized = value.replace(/,/g, "");
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const cents = Math.round(Number(normalized) * 100);
  if (!Number.isInteger(cents) || cents <= 0) return null;
  return cents;
}

function dateFromText(value: string) {
  const iso = value.trim();
  if (datePattern.test(iso)) return iso;
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return null;
  return new Date(parsed).toISOString().slice(0, 10);
}

function field(text: string, labels: string[]) {
  for (const label of labels) {
    const match = text.match(new RegExp(`${label}\\s*[:\\-]\\s*(.+)`, "i"));
    if (match?.[1]) return match[1].trim();
  }
  return undefined;
}

export function parseZeffyNotification(
  input: string,
  messageId?: string,
): ZeffyNotice | null {
  const raw = input.trim();
  if (!raw) return null;
  let email: string | undefined;
  let name: string | undefined;
  let anonymous = false;
  let amountCents: number | null = null;
  let currency = "USD";
  let receivedOn: string | null = null;
  let paymentId: string | undefined;
  let campaign: string | undefined;

  if (raw.startsWith("{")) {
    try {
      const row = asRecord(JSON.parse(raw) as unknown);
      if (!row) return null;
      email = emailOf(row.email) ?? undefined;
      name = textOf(row.name, 120) ?? undefined;
      anonymous = row.anonymous === true;
      if (
        typeof row.amountCents === "number" &&
        Number.isInteger(row.amountCents)
      )
        amountCents = row.amountCents;
      else if (typeof row.amount === "number")
        amountCents = Math.round(row.amount * 100);
      else if (typeof row.amount === "string")
        amountCents = dollarsToCents(row.amount.replace(/^\$/, ""));
      if (typeof row.currency === "string")
        currency = row.currency.trim().toUpperCase();
      if (typeof row.date === "string") receivedOn = dateFromText(row.date);
      if (typeof row.receivedOn === "string")
        receivedOn = dateFromText(row.receivedOn);
      paymentId =
        textOf(row.paymentId, 120) ??
        textOf(row.transactionId, 120) ??
        undefined;
      campaign = textOf(row.campaign, 200) ?? undefined;
      if (typeof row.fund === "string" && fundPattern.test(row.fund))
        campaign = row.fund;
    } catch {
      return null;
    }
  } else {
    const emailMatch = raw.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    email = emailMatch ? (emailOf(emailMatch[0]) ?? undefined) : undefined;
    const donor = field(raw, ["donor", "name", "from"]);
    if (donor) {
      if (/^anonymous$/i.test(donor)) anonymous = true;
      else name = textOf(donor, 120) ?? undefined;
    }
    if (/\banonymous\b/i.test(raw) && !email) anonymous = true;
    const amountText =
      field(raw, ["amount", "donation", "total"]) ??
      raw.match(/\$\s*([\d,]+(?:\.\d{2})?)/)?.[1];
    if (amountText) {
      const cleaned = amountText.replace(/[^0-9.,]/g, "");
      amountCents = dollarsToCents(cleaned);
    }
    const currencyText = field(raw, ["currency"]);
    if (currencyText) currency = currencyText.slice(0, 3).toUpperCase();
    const dateText = field(raw, ["date", "received", "paid on"]);
    if (dateText) receivedOn = dateFromText(dateText);
    paymentId =
      textOf(field(raw, ["payment id", "transaction id", "payment"]), 120) ??
      undefined;
    campaign =
      textOf(field(raw, ["campaign", "form", "fund"]), 200) ?? undefined;
  }

  if (amountCents === null || amountCents <= 0) return null;
  if (!currencyPattern.test(currency)) return null;
  if (!receivedOn) receivedOn = new Date().toISOString().slice(0, 10);
  const external = paymentId ?? textOf(messageId, 120) ?? undefined;
  if (!external) return null;
  const fund =
    campaign && fundPattern.test(campaign)
      ? campaign
      : fundFromCampaign(campaign);
  return {
    ...(email && !anonymous ? { email } : {}),
    ...(name && !anonymous ? { name } : {}),
    anonymous,
    amountCents,
    currency,
    receivedOn,
    ...(paymentId ? { paymentId } : {}),
    ...(campaign ? { campaign } : {}),
    fund,
  };
}

async function fundRule(ctx: Reader, slug: string): Promise<FundRule | null> {
  const stored = await ctx.db
    .query("giftFunds")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  if (stored) return { feeBps: stored.feeBps, minFeeCents: stored.minFeeCents };
  return DEFAULT_FUNDS[slug] ?? null;
}

async function giftByExternalId(
  ctx: Reader,
  source: string,
  externalId: string,
) {
  return await ctx.db
    .query("gifts")
    .withIndex("by_source_externalId", (q) =>
      q.eq("source", source).eq("externalId", externalId),
    )
    .unique();
}

async function friendByEmail(ctx: Reader, email: string) {
  return await ctx.db
    .query("friendsOfTheMovement")
    .withIndex("by_email", (q) => q.eq("email", email))
    .unique();
}

async function friendByLegacyId(ctx: Reader, legacyId: string) {
  return await ctx.db
    .query("friendsOfTheMovement")
    .withIndex("by_legacyId", (q) => q.eq("legacyId", legacyId))
    .unique();
}

async function supporterByEmail(ctx: Reader, email: string) {
  return await ctx.db
    .query("supporters")
    .withIndex("by_email", (q) => q.eq("email", email))
    .unique();
}

function stored(fields: Gift): Gift {
  return {
    ...(fields.friendId ? { friendId: fields.friendId } : {}),
    ...(fields.supporterId ? { supporterId: fields.supporterId } : {}),
    ...(fields.parentGiftId ? { parentGiftId: fields.parentGiftId } : {}),
    amountCents: fields.amountCents,
    currency: fields.currency,
    receivedOn: fields.receivedOn,
    channel: fields.channel,
    fund: fields.fund,
    stage: fields.stage,
    type: fields.type,
    feeCents: fields.feeCents,
    netCents: fields.netCents,
    mercuryMatched: fields.mercuryMatched,
    ...(fields.mercuryTransactionId
      ? { mercuryTransactionId: fields.mercuryTransactionId }
      : {}),
    ...(fields.mercuryMatchedAt !== undefined
      ? { mercuryMatchedAt: fields.mercuryMatchedAt }
      : {}),
    source: fields.source,
    externalId: fields.externalId,
    ...(fields.notes ? { notes: fields.notes } : {}),
    ...(fields.importBatchId ? { importBatchId: fields.importBatchId } : {}),
    recordedAt: fields.recordedAt,
    ...(fields.tags && fields.tags.length > 0 ? { tags: fields.tags } : {}),
    ...(fields.recurring !== undefined ? { recurring: fields.recurring } : {}),
    ...(fields.project ? { project: fields.project } : {}),
  };
}

async function resolveLinks(
  ctx: Reader,
  row: Record<string, unknown>,
  anonymous: boolean,
) {
  if (anonymous) return {};
  let friendId: Id<"friendsOfTheMovement"> | undefined;
  let supporterId: Id<"supporters"> | undefined;
  const friendEmail = emailOf(row.friendEmail);
  const friendLegacyId = textOf(row.friendLegacyId, 120);
  const supporterEmail = emailOf(row.supporterEmail);
  if (friendEmail) friendId = (await friendByEmail(ctx, friendEmail))?._id;
  if (!friendId && friendLegacyId)
    friendId = (await friendByLegacyId(ctx, friendLegacyId))?._id;
  if (supporterEmail)
    supporterId = (await supporterByEmail(ctx, supporterEmail))?._id;
  return {
    ...(friendId ? { friendId } : {}),
    ...(supporterId ? { supporterId } : {}),
  };
}

async function parseGiftRow(
  ctx: Reader,
  value: unknown,
  pendingParents?: Set<string>,
): Promise<ParsedGift | null> {
  const row = asRecord(value);
  if (!row) return null;
  if (
    typeof row.amountCents !== "number" ||
    !Number.isInteger(row.amountCents) ||
    row.amountCents <= 0
  )
    return null;
  const currency =
    row.currency === undefined
      ? "USD"
      : typeof row.currency === "string"
        ? row.currency.trim().toUpperCase()
        : null;
  if (!currency || !currencyPattern.test(currency)) return null;
  if (typeof row.receivedOn !== "string" || !datePattern.test(row.receivedOn))
    return null;
  if (typeof row.channel !== "string" || !isChannel(row.channel)) return null;
  if (typeof row.fund !== "string" || !fundPattern.test(row.fund)) return null;
  if (!(await fundRule(ctx, row.fund))) return null;
  if (typeof row.stage !== "string" || !isStage(row.stage)) return null;
  if (typeof row.type !== "string" || !isType(row.type)) return null;
  const source = textOf(row.source, 64);
  const externalId = textOf(row.externalId, 120);
  if (!source || !sourcePattern.test(source) || !externalId) return null;
  const mercuryMatched = row.mercuryMatched === true;
  if (row.stage === "banked" && !mercuryMatched) return null;
  if (row.stage !== "banked" && mercuryMatched) return null;
  let parentGiftId: Id<"gifts"> | undefined;
  if (row.type === "fiscal_sponsorship_fee") {
    const parentSource = textOf(row.parentSource, 64);
    const parentExternalId = textOf(row.parentExternalId, 120);
    if (!parentSource || !parentExternalId) return null;
    const parent = await giftByExternalId(ctx, parentSource, parentExternalId);
    if (parent) {
      if (parent.type === "fiscal_sponsorship_fee") return null;
      parentGiftId = parent._id;
    } else if (!pendingParents?.has(`${parentSource}\t${parentExternalId}`))
      return null;
  } else if (
    row.parentSource !== undefined ||
    row.parentExternalId !== undefined
  )
    return null;
  if (
    row.feeCents !== undefined &&
    row.feeCents !== null &&
    (typeof row.feeCents !== "number" ||
      !Number.isInteger(row.feeCents) ||
      row.feeCents < 0 ||
      row.feeCents > row.amountCents)
  )
    return null;
  if (
    row.mercuryMatched !== undefined &&
    row.mercuryMatched !== null &&
    typeof row.mercuryMatched !== "boolean"
  )
    return null;
  const mercuryTransactionId =
    textOf(row.mercuryTransactionId, 120) ?? undefined;
  if (
    row.mercuryMatchedAt !== undefined &&
    row.mercuryMatchedAt !== null &&
    (typeof row.mercuryMatchedAt !== "number" ||
      !Number.isFinite(row.mercuryMatchedAt))
  )
    return null;
  const notes = textOf(row.notes, 500) ?? undefined;
  const tags = parseTags(row.tags);
  if (tags === null) return null;
  if (
    row.recurring !== undefined &&
    row.recurring !== null &&
    typeof row.recurring !== "boolean"
  )
    return null;
  const project = textOf(row.project, 120) ?? undefined;
  if (
    row.project !== undefined &&
    row.project !== null &&
    row.project !== "" &&
    !project
  )
    return null;
  const anonymous = row.anonymous === true;
  const links = await resolveLinks(ctx, row, anonymous);
  return {
    ...links,
    ...(parentGiftId ? { parentGiftId } : {}),
    amountCents: row.amountCents,
    currency,
    receivedOn: row.receivedOn,
    channel: row.channel,
    fund: row.fund,
    stage: row.stage,
    type: row.type,
    ...(typeof row.feeCents === "number" ? { feeCents: row.feeCents } : {}),
    mercuryMatched,
    ...(mercuryTransactionId ? { mercuryTransactionId } : {}),
    ...(typeof row.mercuryMatchedAt === "number"
      ? { mercuryMatchedAt: row.mercuryMatchedAt }
      : {}),
    source,
    externalId,
    ...(notes ? { notes } : {}),
    ...(tags && tags.length > 0 ? { tags } : {}),
    ...(typeof row.recurring === "boolean" ? { recurring: row.recurring } : {}),
    ...(project ? { project } : {}),
  };
}

export async function recordGift(
  ctx: MutationCtx,
  incoming: ParsedGift,
  write: boolean,
  importBatchId: string | undefined,
): Promise<Outcome> {
  const existing = await giftByExternalId(
    ctx,
    incoming.source,
    incoming.externalId,
  );
  if (existing) return "unchanged";
  const rule = await fundRule(ctx, incoming.fund);
  if (!rule) return "skipped";
  const feeRow = incoming.type === "fiscal_sponsorship_fee";
  const feeCents = feeRow
    ? 0
    : incoming.feeCents !== undefined
      ? incoming.feeCents
      : feeFor(incoming.amountCents, rule);
  const next = stored({
    ...(incoming.friendId ? { friendId: incoming.friendId } : {}),
    ...(incoming.supporterId ? { supporterId: incoming.supporterId } : {}),
    ...(incoming.parentGiftId ? { parentGiftId: incoming.parentGiftId } : {}),
    amountCents: incoming.amountCents,
    currency: incoming.currency,
    receivedOn: incoming.receivedOn,
    channel: incoming.channel,
    fund: incoming.fund,
    stage: incoming.stage,
    type: incoming.type,
    feeCents,
    netCents: incoming.amountCents - feeCents,
    mercuryMatched: incoming.mercuryMatched,
    mercuryTransactionId: incoming.mercuryTransactionId,
    mercuryMatchedAt: incoming.mercuryMatchedAt,
    source: incoming.source,
    externalId: incoming.externalId,
    notes: incoming.notes,
    importBatchId,
    recordedAt: Date.now(),
    tags: incoming.tags,
    recurring: incoming.recurring,
    project: incoming.project,
  });
  if (write) await ctx.db.insert("gifts", next);
  return "inserted";
}

async function ensureFriend(
  ctx: MutationCtx,
  email: string,
  name: string | undefined,
  anonymous: boolean,
) {
  const existing = await friendByEmail(ctx, email);
  if (existing) return existing._id;
  return await ctx.db.insert("friendsOfTheMovement", {
    email,
    ...(name ? { name } : {}),
    sources: ["zeffy"],
    anonymous,
    status: "active",
    addedAt: Date.now(),
  });
}

export async function recordZeffyGift(
  ctx: MutationCtx,
  notice: ZeffyNotice,
  messageId: string | undefined,
  friendId: Id<"friendsOfTheMovement"> | undefined,
) {
  const externalId = notice.paymentId ?? messageId;
  if (!externalId) return "skipped" as const;
  return await recordGift(
    ctx,
    {
      ...(friendId && !notice.anonymous ? { friendId } : {}),
      amountCents: notice.amountCents,
      currency: notice.currency,
      receivedOn: notice.receivedOn,
      channel: "zeffy",
      fund: notice.fund,
      stage: "received",
      type: "individual_donation",
      mercuryMatched: false,
      source: "zeffy",
      externalId,
    },
    true,
    undefined,
  );
}

function emptyBucket() {
  return {
    grossCents: 0,
    feeCents: 0,
    netCents: 0,
    count: 0,
    matchedCount: 0,
    unmatchedCount: 0,
    matchedGrossCents: 0,
    unmatchedGrossCents: 0,
  };
}

function addGift(target: ReturnType<typeof emptyBucket>, gift: Doc<"gifts">) {
  if (gift.type === "fiscal_sponsorship_fee") return;
  target.grossCents += gift.amountCents;
  target.feeCents += gift.feeCents;
  target.netCents += gift.netCents;
  target.count += 1;
  if (gift.mercuryMatched) {
    target.matchedCount += 1;
    target.matchedGrossCents += gift.amountCents;
  } else {
    target.unmatchedCount += 1;
    target.unmatchedGrossCents += gift.amountCents;
  }
}

async function loadGifts(ctx: Reader) {
  const rows: Doc<"gifts">[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 50; page += 1) {
    const result = await ctx.db
      .query("gifts")
      .paginate({ cursor, numItems: 200 });
    rows.push(...result.page);
    if (result.isDone) return rows;
    cursor = result.continueCursor;
  }
  throw new ConvexError({ code: "LIST_TOO_LARGE" });
}

async function sameSecret(given: string | null, expected: string) {
  if (!given) return false;
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(given)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const a = new Uint8Array(left);
  const b = new Uint8Array(right);
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

export const setFundRule = internalMutation({
  args: {
    slug: v.string(),
    feeBps: v.number(),
    minFeeCents: v.number(),
    displayName: v.optional(v.string()),
  },
  returns: v.union(
    v.literal("inserted"),
    v.literal("updated"),
    v.literal("invalid"),
  ),
  handler: async (ctx, args) => {
    const slug = args.slug.trim();
    if (!fundPattern.test(slug)) return "invalid";
    const displayName = textOf(args.displayName, 120) ?? undefined;
    if (
      args.displayName !== undefined &&
      args.displayName !== "" &&
      !displayName
    )
      return "invalid";
    if (
      !Number.isInteger(args.feeBps) ||
      args.feeBps < 0 ||
      args.feeBps > 10000 ||
      !Number.isInteger(args.minFeeCents) ||
      args.minFeeCents < 0
    )
      return "invalid";
    const existing = await ctx.db
      .query("giftFunds")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!existing) {
      await ctx.db.insert("giftFunds", {
        slug,
        feeBps: args.feeBps,
        minFeeCents: args.minFeeCents,
        ...(displayName ? { displayName } : {}),
      });
      return "inserted";
    }
    if (
      existing.feeBps === args.feeBps &&
      existing.minFeeCents === args.minFeeCents &&
      existing.displayName === displayName
    )
      return "updated";
    await ctx.db.patch("giftFunds", existing._id, {
      feeBps: args.feeBps,
      minFeeCents: args.minFeeCents,
      ...(displayName ? { displayName } : {}),
    });
    return "updated";
  },
});

export const record = internalMutation({
  args: { row: looseRow },
  returns: recordStatus,
  handler: async (ctx, args) => {
    const parsed = await parseGiftRow(ctx, args.row);
    if (!parsed) return "skipped";
    return await recordGift(ctx, parsed, true, undefined);
  },
});

export const recordZeffyNotification = internalMutation({
  args: {
    notification: v.string(),
    messageId: v.optional(v.string()),
    fund: v.optional(v.string()),
  },
  returns: v.object({
    friend: v.union(
      v.literal("inserted"),
      v.literal("unchanged"),
      v.literal("skipped"),
      v.literal("anonymous"),
    ),
    gift: recordStatus,
  }),
  handler: async (ctx, args) => {
    const notice = parseZeffyNotification(args.notification, args.messageId);
    if (!notice)
      return { friend: "skipped" as const, gift: "skipped" as const };
    if (
      args.fund &&
      fundPattern.test(args.fund) &&
      (await fundRule(ctx, args.fund))
    )
      notice.fund = args.fund;
    let friend: "inserted" | "unchanged" | "skipped" | "anonymous" =
      "anonymous";
    let friendId: Id<"friendsOfTheMovement"> | undefined;
    if (!notice.anonymous && notice.email) {
      const existing = await friendByEmail(ctx, notice.email);
      friendId = await ensureFriend(ctx, notice.email, notice.name, false);
      friend = existing ? "unchanged" : "inserted";
    }
    const gift = await recordZeffyGift(ctx, notice, args.messageId, friendId);
    return { friend, gift };
  },
});

export const importGifts = internalMutation({
  args: {
    rows: v.array(looseRow),
    batchId: v.string(),
    dryRun: v.boolean(),
    cursor: v.union(v.string(), v.null()),
  },
  returns: v.object({
    inserted: v.number(),
    unchanged: v.number(),
    skipped: v.number(),
    continueCursor: v.string(),
    isDone: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const batchId = args.batchId.trim();
    if (!batchId || batchId.length > 120)
      throw new ConvexError({ code: "INVALID_BATCH" });
    const offset = parseOffset(args.cursor);
    if (offset > args.rows.length)
      throw new ConvexError({ code: "INVALID_CURSOR" });
    const slice = args.rows.slice(offset, offset + BATCH);
    const pendingParents = new Set<string>();
    let inserted = 0;
    let unchanged = 0;
    let skipped = 0;
    const ordered = [
      ...slice.filter(
        (row) => asRecord(row)?.type !== "fiscal_sponsorship_fee",
      ),
      ...slice.filter(
        (row) => asRecord(row)?.type === "fiscal_sponsorship_fee",
      ),
    ];
    for (const row of ordered) {
      const parsed = await parseGiftRow(ctx, row, pendingParents);
      if (!parsed) {
        skipped += 1;
        continue;
      }
      const outcome = await recordGift(ctx, parsed, !args.dryRun, batchId);
      if (outcome === "inserted") {
        inserted += 1;
        if (parsed.type !== "fiscal_sponsorship_fee")
          pendingParents.add(`${parsed.source}\t${parsed.externalId}`);
      } else if (outcome === "unchanged") {
        unchanged += 1;
        if (parsed.type !== "fiscal_sponsorship_fee")
          pendingParents.add(`${parsed.source}\t${parsed.externalId}`);
      } else skipped += 1;
    }
    const nextOffset = offset + slice.length;
    return {
      inserted,
      unchanged,
      skipped,
      continueCursor: String(nextOffset),
      isDone: nextOffset >= args.rows.length,
    };
  },
});

export const undoImport = internalMutation({
  args: { batchId: v.string(), dryRun: v.boolean() },
  returns: v.object({ deleted: v.number() }),
  handler: async (ctx, args) => {
    const batchId = args.batchId.trim();
    if (!batchId || batchId.length > 120)
      throw new ConvexError({ code: "INVALID_BATCH" });
    const rows = await ctx.db
      .query("gifts")
      .withIndex("by_importBatchId", (q) => q.eq("importBatchId", batchId))
      .take(LIMIT + 1);
    if (rows.length > LIMIT) throw new ConvexError({ code: "UNDO_TOO_LARGE" });
    if (!args.dryRun)
      for (const row of rows) await ctx.db.delete("gifts", row._id);
    return { deleted: rows.length };
  },
});

export const matchMercury = internalMutation({
  args: {
    source: v.string(),
    externalId: v.string(),
    mercuryTransactionId: v.string(),
  },
  returns: v.union(
    v.literal("updated"),
    v.literal("unchanged"),
    v.literal("missing"),
    v.literal("invalid"),
  ),
  handler: async (ctx, args) => {
    const source = textOf(args.source, 64);
    const externalId = textOf(args.externalId, 120);
    const mercuryTransactionId = textOf(args.mercuryTransactionId, 120);
    if (!source || !externalId || !mercuryTransactionId) return "invalid";
    const existing = await giftByExternalId(ctx, source, externalId);
    if (!existing) return "missing";
    if (
      existing.mercuryMatched &&
      existing.mercuryTransactionId === mercuryTransactionId &&
      existing.stage === "banked"
    )
      return "unchanged";
    await ctx.db.patch("gifts", existing._id, {
      mercuryMatched: true,
      mercuryTransactionId,
      mercuryMatchedAt: Date.now(),
      stage: "banked",
    });
    return "updated";
  },
});

export const totals = internalQuery({
  args: {},
  returns: v.object({
    byStage: v.array(v.object({ stage: giftStage, ...bucket.fields })),
    byType: v.array(v.object({ type: giftType, ...bucket.fields })),
    byFund: v.array(v.object({ fund: v.string(), ...bucket.fields })),
    byMonth: v.array(v.object({ month: v.string(), ...bucket.fields })),
    groups: v.array(
      v.object({
        stage: giftStage,
        type: giftType,
        fund: v.string(),
        month: v.string(),
        ...bucket.fields,
      }),
    ),
  }),
  handler: async (ctx) => {
    const gifts = await loadGifts(ctx);
    const stages = new Map<string, ReturnType<typeof emptyBucket>>();
    const types = new Map<string, ReturnType<typeof emptyBucket>>();
    const funds = new Map<string, ReturnType<typeof emptyBucket>>();
    const months = new Map<string, ReturnType<typeof emptyBucket>>();
    const groups = new Map<string, ReturnType<typeof emptyBucket>>();
    for (const gift of gifts) {
      if (gift.type === "fiscal_sponsorship_fee") continue;
      const month = gift.receivedOn.slice(0, 7);
      const stageBucket = stages.get(gift.stage) ?? emptyBucket();
      addGift(stageBucket, gift);
      stages.set(gift.stage, stageBucket);
      const typeBucket = types.get(gift.type) ?? emptyBucket();
      addGift(typeBucket, gift);
      types.set(gift.type, typeBucket);
      const fundBucket = funds.get(gift.fund) ?? emptyBucket();
      addGift(fundBucket, gift);
      funds.set(gift.fund, fundBucket);
      const monthBucket = months.get(month) ?? emptyBucket();
      addGift(monthBucket, gift);
      months.set(month, monthBucket);
      const key = `${gift.stage}\t${gift.type}\t${gift.fund}\t${month}`;
      const groupBucket = groups.get(key) ?? emptyBucket();
      addGift(groupBucket, gift);
      groups.set(key, groupBucket);
    }
    const sorted = <T extends Record<string, unknown>>(
      rows: T[],
      keys: (keyof T)[],
    ) =>
      rows.sort((left, right) => {
        for (const key of keys) {
          const a = String(left[key]);
          const b = String(right[key]);
          if (a < b) return -1;
          if (a > b) return 1;
        }
        return 0;
      });
    return {
      byStage: sorted(
        [...stages.entries()].map(([stage, values]) => ({
          stage: stage as Stage,
          ...values,
        })),
        ["stage"],
      ),
      byType: sorted(
        [...types.entries()].map(([type, values]) => ({
          type: type as GiftKind,
          ...values,
        })),
        ["type"],
      ),
      byFund: sorted(
        [...funds.entries()].map(([fund, values]) => ({ fund, ...values })),
        ["fund"],
      ),
      byMonth: sorted(
        [...months.entries()].map(([month, values]) => ({ month, ...values })),
        ["month"],
      ),
      groups: sorted(
        [...groups.entries()].map(([key, values]) => {
          const [stage, type, fund, month] = key.split("\t");
          return {
            stage: (stage ?? "received") as Stage,
            type: (type ?? "individual_donation") as GiftKind,
            fund: fund ?? "",
            month: month ?? "",
            ...values,
          };
        }),
        ["stage", "type", "fund", "month"],
      ),
    };
  },
});

const FUND_DISPLAY: Record<string, string> = {
  sapiens_first_general: "Sapiens First",
  the_inside_view: "The Inside View",
};

const TYPE_DISPLAY: Record<GiftKind, string> = {
  grant: "grant",
  individual_donation: "individual donation",
  fiscal_sponsorship_fee: "fiscal sponsorship fee",
};

const STAGE_DISPLAY: Record<Stage, string> = {
  pipeline: "Pipeline",
  committed: "Committed",
  received: "Received",
  banked: "Banked",
};

async function shortRef(prefix: string, value: string) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  const hex = [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return `${prefix}${hex.slice(0, 12)}`;
}

function dollars(cents: number) {
  return cents / 100;
}

export async function fundDisplay(ctx: Reader, slug: string) {
  const stored = await ctx.db
    .query("giftFunds")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  return stored?.displayName || FUND_DISPLAY[slug] || slug;
}

const sheetRow = v.object({
  gift_id: v.string(),
  date: v.string(),
  month: v.string(),
  donor_ref: v.string(),
  amount: v.number(),
  type: v.string(),
  channel: giftChannel,
  fund: v.string(),
  fee: v.number(),
  net: v.number(),
  recurring: v.union(v.literal("Yes"), v.literal("No")),
  stage: v.string(),
  mercury_match: v.union(v.literal("Yes"), v.literal("No")),
  project: v.string(),
  notes: v.string(),
  tags: v.string(),
  donor_name: v.optional(v.string()),
});

async function donorRef(ctx: Reader, gift: Doc<"gifts">, giftId: string) {
  const salt = env.GIFT_DONOR_REF_SALT ?? "";
  if (gift.friendId) {
    const friend = await ctx.db.get("friendsOfTheMovement", gift.friendId);
    if (friend?.legacyId)
      return await shortRef("d_", `${salt}:friend:legacy:${friend.legacyId}`);
    if (friend?.email)
      return await shortRef("d_", `${salt}:friend:email:${friend.email}`);
  }
  if (gift.supporterId) {
    const supporter = await ctx.db.get("supporters", gift.supporterId);
    if (supporter?.email)
      return await shortRef("d_", `${salt}:supporter:email:${supporter.email}`);
  }
  return await shortRef("d_", `${salt}:gift:${giftId}`);
}

export async function donorName(ctx: Reader, gift: Doc<"gifts">) {
  if (gift.friendId) {
    const friend = await ctx.db.get("friendsOfTheMovement", gift.friendId);
    if (friend?.anonymous) return "Anonymous";
    const name = friend?.name?.trim();
    if (name) return name;
  }
  if (gift.supporterId) {
    const supporter = await ctx.db.get("supporters", gift.supporterId);
    const name = supporter?.name?.trim();
    if (name) return name;
  }
  return "Anonymous";
}

export const sheetRows = internalQuery({
  args: {
    excludeSources: v.optional(v.array(v.string())),
    includeNames: v.optional(v.boolean()),
  },
  returns: v.array(sheetRow),
  handler: async (ctx, args) => {
    const includeNames = args.includeNames === true;
    const excluded = new Set(
      (args.excludeSources ?? [])
        .map((source) => source.trim().toLowerCase())
        .filter(Boolean),
    );
    const gifts = (await loadGifts(ctx))
      .filter(
        (gift) =>
          gift.type !== "fiscal_sponsorship_fee" && !excluded.has(gift.source),
      )
      .sort((left, right) => {
        if (left.receivedOn !== right.receivedOn)
          return left.receivedOn < right.receivedOn ? -1 : 1;
        const leftId = `${left.source}:${left.externalId}`;
        const rightId = `${right.source}:${right.externalId}`;
        return leftId < rightId ? -1 : 1;
      });
    const rows = [];
    for (const gift of gifts) {
      const giftId = `${gift.source}:${gift.externalId}`;
      const amount = dollars(gift.amountCents);
      rows.push({
        gift_id: giftId,
        date: gift.receivedOn,
        month: gift.receivedOn.slice(0, 7),
        donor_ref: await donorRef(ctx, gift, giftId),
        amount,
        type: TYPE_DISPLAY[gift.type],
        channel: gift.channel,
        fund: await fundDisplay(ctx, gift.fund),
        fee: dollars(gift.feeCents),
        net: dollars(gift.netCents),
        recurring: gift.recurring === true ? ("Yes" as const) : ("No" as const),
        stage: STAGE_DISPLAY[gift.stage],
        mercury_match: gift.mercuryMatched ? ("Yes" as const) : ("No" as const),
        project: gift.project ?? "",
        notes: gift.notes ?? "",
        tags: (gift.tags ?? []).join(";"),
        ...(includeNames ? { donor_name: await donorName(ctx, gift) } : {}),
      });
    }
    return rows;
  },
});

const SHEET_COLUMNS = [
  "gift_id",
  "date",
  "month",
  "donor_ref",
  "amount",
  "type",
  "channel",
  "fund",
  "fee",
  "net",
  "recurring",
  "stage",
  "mercury_match",
  "project",
  "notes",
  "tags",
] as const;

function orderedSheetRow(
  row: {
    gift_id: string;
    date: string;
    month: string;
    donor_ref: string;
    amount: number;
    type: string;
    channel: Channel;
    fund: string;
    fee: number;
    net: number;
    recurring: "Yes" | "No";
    stage: string;
    mercury_match: "Yes" | "No";
    project: string;
    notes: string;
    tags: string;
    donor_name?: string;
  },
  includeNames: boolean,
) {
  const ordered: Record<string, string | number> = {};
  for (const column of SHEET_COLUMNS) ordered[column] = row[column];
  if (includeNames) ordered.donor_name = row.donor_name ?? "Anonymous";
  return ordered;
}

export const giftTotalsHttp = httpAction(async (ctx, request) => {
  const secret = env.GIFT_TOTALS_SECRET;
  if (!secret) return new Response(null, { status: 404 });
  const header = request.headers.get("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!(await sameSecret(token, secret)))
    return new Response(null, { status: 401 });
  const url = new URL(request.url);
  if (url.searchParams.get("view") === "rows") {
    const raw = url.searchParams.get("excludeSources");
    const excludeSources = raw
      ? raw
          .split(",")
          .map((source) => source.trim())
          .filter(Boolean)
      : undefined;
    const includeNames = url.searchParams.get("includeNames") === "1";
    const rows = await ctx.runQuery(internal.gifts.sheetRows, {
      ...(excludeSources ? { excludeSources } : {}),
      ...(includeNames ? { includeNames: true } : {}),
    });
    return Response.json(
      rows.map((row) => orderedSheetRow(row, includeNames)),
      {
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  }
  const totalsResult = await ctx.runQuery(internal.gifts.totals, {});
  return Response.json(totalsResult, {
    headers: { "Cache-Control": "private, no-store" },
  });
});

const INGEST_LIMIT = 16384;
const INGEST_FIELDS = new Set([
  "gmailMessageId",
  "donationDate",
  "amountCents",
  "email",
  "name",
  "anonymous",
  "recurring",
  "fund",
  "notes",
]);
const FRIEND_SOURCES = ["legacy-list", "manual", "zeffy"] as const;

type FriendOutcome =
  "inserted" | "updated" | "unchanged" | "skipped" | "anonymous";

type IngestBody = {
  gmailMessageId: string;
  donationDate: string;
  amountCents: number;
  anonymous: boolean;
  recurring: boolean;
  email?: string;
  name?: string;
  fund: string;
  notes?: string;
};

function ingestError(field: string) {
  return Response.json(
    { error: "invalid", field },
    { status: 400, headers: { "Cache-Control": "private, no-store" } },
  );
}

function calendarDate(value: string) {
  if (!datePattern.test(value)) return false;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function supporterBlocks(row: Doc<"supporters"> | null) {
  if (!row) return false;
  return (
    row.consent === "unsubscribed" ||
    row.suppressed ||
    row.unsubscribedAt !== undefined ||
    row.suppressionReason !== undefined
  );
}

function sortedFriendSources(values: Iterable<string>) {
  const unique = new Set<string>();
  for (const value of values)
    if ((FRIEND_SOURCES as readonly string[]).includes(value))
      unique.add(value);
  return FRIEND_SOURCES.filter((source) => unique.has(source));
}

function parseIngestBody(
  value: unknown,
): { ok: true; body: IngestBody } | { ok: false; field: string } {
  const row = asRecord(value);
  if (!row) return { ok: false, field: "body" };
  for (const key of Object.keys(row))
    if (!INGEST_FIELDS.has(key)) return { ok: false, field: key };
  const gmailMessageId = textOf(row.gmailMessageId, 120);
  if (!gmailMessageId) return { ok: false, field: "gmailMessageId" };
  if (typeof row.donationDate !== "string" || !calendarDate(row.donationDate))
    return { ok: false, field: "donationDate" };
  if (
    typeof row.amountCents !== "number" ||
    !Number.isInteger(row.amountCents) ||
    row.amountCents <= 0
  )
    return { ok: false, field: "amountCents" };
  if (typeof row.anonymous !== "boolean")
    return { ok: false, field: "anonymous" };
  if (typeof row.recurring !== "boolean")
    return { ok: false, field: "recurring" };
  let email: string | undefined;
  if (row.email !== undefined && row.email !== null) {
    email = emailOf(row.email) ?? undefined;
    if (!email) return { ok: false, field: "email" };
  }
  let name: string | undefined;
  if (row.name !== undefined && row.name !== null) {
    name = textOf(row.name, 120) ?? undefined;
    if (!name) return { ok: false, field: "name" };
  }
  const fund =
    row.fund === undefined || row.fund === null
      ? "sapiens_first_general"
      : typeof row.fund === "string"
        ? row.fund
        : null;
  if (!fund || !fundPattern.test(fund)) return { ok: false, field: "fund" };
  let notes: string | undefined;
  if (row.notes !== undefined && row.notes !== null) {
    notes = textOf(row.notes, 500) ?? undefined;
    if (!notes) return { ok: false, field: "notes" };
  }
  return {
    ok: true,
    body: {
      gmailMessageId,
      donationDate: row.donationDate,
      amountCents: row.amountCents,
      anonymous: row.anonymous,
      recurring: row.recurring,
      fund,
      ...(email && !row.anonymous ? { email } : {}),
      ...(name && !row.anonymous ? { name } : {}),
      ...(notes ? { notes } : {}),
    },
  };
}

async function upsertZeffyFriend(
  ctx: MutationCtx,
  email: string,
  name: string | undefined,
) {
  const existing = await friendByEmail(ctx, email);
  const blocked = supporterBlocks(await supporterByEmail(ctx, email));
  const now = Date.now();
  if (!existing) {
    const friendId = await ctx.db.insert("friendsOfTheMovement", {
      email,
      ...(name ? { name } : {}),
      sources: ["zeffy"],
      anonymous: false,
      status: blocked ? "unsubscribed" : "active",
      addedAt: now,
      ...(blocked ? { unsubscribedAt: now } : {}),
    });
    return { outcome: "inserted" as const, friendId };
  }
  const sources = sortedFriendSources([...existing.sources, "zeffy"]);
  const nextName = existing.name || name;
  const stayUnsubscribed = existing.status === "unsubscribed" || blocked;
  const next = {
    ...(existing.email ? { email: existing.email } : { email }),
    ...(existing.legacyId ? { legacyId: existing.legacyId } : {}),
    ...(nextName ? { name: nextName } : {}),
    sources,
    anonymous: existing.anonymous,
    status: stayUnsubscribed ? ("unsubscribed" as const) : ("active" as const),
    addedAt: existing.addedAt,
    ...(stayUnsubscribed
      ? { unsubscribedAt: existing.unsubscribedAt ?? now }
      : {}),
    ...(existing.importBatchId
      ? { importBatchId: existing.importBatchId }
      : {}),
    ...(existing.tags && existing.tags.length > 0
      ? { tags: existing.tags }
      : {}),
  };
  const unchanged =
    existing.email === next.email &&
    existing.legacyId === next.legacyId &&
    existing.name === next.name &&
    existing.sources.length === next.sources.length &&
    existing.sources.every((source, index) => source === next.sources[index]) &&
    existing.anonymous === next.anonymous &&
    existing.status === next.status &&
    existing.addedAt === next.addedAt &&
    existing.unsubscribedAt === next.unsubscribedAt &&
    existing.importBatchId === next.importBatchId &&
    (existing.tags ?? []).join("\t") === (next.tags ?? []).join("\t");
  if (unchanged)
    return { outcome: "unchanged" as const, friendId: existing._id };
  await ctx.db.replace("friendsOfTheMovement", existing._id, next);
  return { outcome: "updated" as const, friendId: existing._id };
}

export const ingestZeffyGift = internalMutation({
  args: {
    gmailMessageId: v.string(),
    donationDate: v.string(),
    amountCents: v.number(),
    anonymous: v.boolean(),
    recurring: v.boolean(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    fund: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  returns: v.object({
    gift: recordStatus,
    friend: v.union(
      v.literal("inserted"),
      v.literal("updated"),
      v.literal("unchanged"),
      v.literal("skipped"),
      v.literal("anonymous"),
    ),
  }),
  handler: async (ctx, args) => {
    const parsed = parseIngestBody(args);
    if (!parsed.ok)
      return { gift: "skipped" as const, friend: "skipped" as const };
    const existing = await giftByExternalId(
      ctx,
      "zeffy",
      parsed.body.gmailMessageId,
    );
    if (existing)
      return { gift: "unchanged" as const, friend: "unchanged" as const };
    if (!(await fundRule(ctx, parsed.body.fund)))
      return { gift: "skipped" as const, friend: "skipped" as const };
    let friend: FriendOutcome = parsed.body.anonymous ? "anonymous" : "skipped";
    let friendId: Id<"friendsOfTheMovement"> | undefined;
    if (!parsed.body.anonymous && parsed.body.email) {
      const upserted = await upsertZeffyFriend(
        ctx,
        parsed.body.email,
        parsed.body.name,
      );
      friend = upserted.outcome;
      friendId = upserted.friendId;
    }
    const gift = await recordGift(
      ctx,
      {
        ...(friendId ? { friendId } : {}),
        amountCents: parsed.body.amountCents,
        currency: "USD",
        receivedOn: parsed.body.donationDate,
        channel: "zeffy",
        fund: parsed.body.fund,
        stage: "received",
        type: "individual_donation",
        mercuryMatched: false,
        source: "zeffy",
        externalId: parsed.body.gmailMessageId,
        recurring: parsed.body.recurring,
        ...(parsed.body.notes ? { notes: parsed.body.notes } : {}),
      },
      true,
      undefined,
    );
    return { gift, friend };
  },
});

export const zeffyGiftHttp = httpAction(async (ctx, request) => {
  const secret = env.ZEFFY_INGEST_SECRET;
  if (!secret) return new Response(null, { status: 404 });
  const header = request.headers.get("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!(await sameSecret(token, secret)))
    return new Response(null, { status: 401 });
  const declared = request.headers.get("Content-Length");
  if (
    declared !== null &&
    (!/^\d+$/.test(declared) || Number(declared) > INGEST_LIMIT)
  )
    return ingestError("body");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > INGEST_LIMIT)
    return ingestError("body");
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw) as unknown;
  } catch {
    return ingestError("body");
  }
  const parsed = parseIngestBody(parsedJson);
  if (!parsed.ok) return ingestError(parsed.field);
  const result = await ctx.runMutation(internal.gifts.ingestZeffyGift, {
    gmailMessageId: parsed.body.gmailMessageId,
    donationDate: parsed.body.donationDate,
    amountCents: parsed.body.amountCents,
    anonymous: parsed.body.anonymous,
    recurring: parsed.body.recurring,
    fund: parsed.body.fund,
    ...(parsed.body.email ? { email: parsed.body.email } : {}),
    ...(parsed.body.name ? { name: parsed.body.name } : {}),
    ...(parsed.body.notes ? { notes: parsed.body.notes } : {}),
  });
  if (result.gift === "skipped") return ingestError("fund");
  console.log(result.gift, result.friend);
  return Response.json(result, {
    headers: { "Cache-Control": "private, no-store" },
  });
});
