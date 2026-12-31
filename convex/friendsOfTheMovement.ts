import { ConvexError, v } from "convex/values";
import type { WithoutSystemFields } from "convex/server";
import { internalMutation, internalQuery } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { friendSource, friendStatus } from "./schema";
import { parseZeffyNotification, recordZeffyGift } from "./gifts";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const forbiddenEmail = /[,;<>"']/;
const BATCH = 50;
const LIMIT = 1000;
const SOURCE_ORDER = ["legacy-list", "manual", "zeffy"] as const;

type Reader = QueryCtx | MutationCtx;
type Friend = WithoutSystemFields<Doc<"friendsOfTheMovement">>;
type Source = Friend["sources"][number];
type Status = Friend["status"];
type Outcome = "inserted" | "updated" | "unchanged" | "skipped";
type Pending = {
  byEmail: Map<string, Friend>;
  byLegacyId: Map<string, Friend>;
};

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

const addStatus = v.union(
  v.literal("inserted"),
  v.literal("updated"),
  v.literal("unchanged"),
  v.literal("invalid"),
);

const changeStatus = v.union(
  v.literal("updated"),
  v.literal("unchanged"),
  v.literal("missing"),
  v.literal("invalid"),
  v.literal("blocked"),
);

type Parsed = {
  email?: string;
  legacyId?: string;
  name?: string;
  sources: Source[];
  anonymous: boolean;
  status: Status;
  tags: string[];
};

const tagPattern = /^[a-z][a-z0-9_]{0,62}$/;

function parseTags(value: unknown) {
  if (value === undefined || value === null) return [];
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

function mergedTags(existing: string[] | undefined, incoming: string[]) {
  return [...new Set([...(existing ?? []), ...incoming])].sort();
}

function emailOf(value: string) {
  const email = value.trim().toLowerCase();
  if (
    email.length > 254 ||
    !emailPattern.test(email) ||
    forbiddenEmail.test(email)
  )
    return null;
  return email;
}

function legacyIdOf(value: string) {
  const legacyId = value.trim();
  if (!legacyId || legacyId.length > 120) return null;
  return legacyId;
}

function textOf(value: string | undefined, max: number) {
  if (value === undefined) return "";
  const text = value
    .replace(/[\u0000\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g, "")
    .trim();
  if (text.length > max) return null;
  return text;
}

function isSource(value: string): value is Source {
  return SOURCE_ORDER.includes(value as Source);
}

function sortedSources(values: Iterable<string>) {
  const unique = new Set<Source>();
  for (const value of values) if (isSource(value)) unique.add(value);
  return SOURCE_ORDER.filter((source) => unique.has(source));
}

function stored(fields: Friend): Friend {
  return {
    ...(fields.email ? { email: fields.email } : {}),
    ...(fields.legacyId ? { legacyId: fields.legacyId } : {}),
    ...(fields.name ? { name: fields.name } : {}),
    sources: fields.sources,
    anonymous: fields.anonymous,
    status: fields.status,
    addedAt: fields.addedAt,
    ...(fields.unsubscribedAt !== undefined
      ? { unsubscribedAt: fields.unsubscribedAt }
      : {}),
    ...(fields.importBatchId ? { importBatchId: fields.importBatchId } : {}),
    ...(fields.tags && fields.tags.length > 0 ? { tags: fields.tags } : {}),
  };
}

function sameFields(existing: Friend, next: Friend) {
  const keys: (keyof Friend)[] = [
    "email",
    "legacyId",
    "name",
    "sources",
    "anonymous",
    "status",
    "addedAt",
    "unsubscribedAt",
    "importBatchId",
    "tags",
  ];
  for (const key of keys) {
    const before = existing[key];
    const after = next[key];
    if (Array.isArray(before) && Array.isArray(after)) {
      if (
        before.length !== after.length ||
        before.some((item, index) => item !== after[index])
      )
        return false;
      continue;
    }
    if (before !== after) return false;
  }
  return true;
}

function sameRow(left: Friend, right: Friend) {
  if (left.email && right.email) return left.email === right.email;
  if (left.legacyId && right.legacyId) return left.legacyId === right.legacyId;
  return false;
}

function remember(pending: Pending, row: Friend) {
  if (row.email) pending.byEmail.set(row.email, row);
  if (row.legacyId) pending.byLegacyId.set(row.legacyId, row);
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

function supporterBlocks(row: Doc<"supporters"> | null) {
  if (!row) return false;
  return (
    row.consent === "unsubscribed" ||
    row.suppressed ||
    row.unsubscribedAt !== undefined ||
    row.suppressionReason !== undefined
  );
}

export async function blockedBySupporters(
  ctx: Reader,
  email: string | undefined,
) {
  if (!email) return false;
  return supporterBlocks(await supporterByEmail(ctx, email));
}

function parseOffset(cursor: string | null) {
  if (cursor === null || cursor === "") return 0;
  if (!/^\d+$/.test(cursor)) throw new ConvexError({ code: "INVALID_CURSOR" });
  return Number(cursor);
}

function asRecord(value: unknown) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    return null;
  return value as Record<string, unknown>;
}

function parseEmailField(row: Record<string, unknown>) {
  if (row.email === undefined || row.email === null) return undefined;
  if (typeof row.email !== "string") return null;
  return emailOf(row.email);
}

function parseLegacyIdField(row: Record<string, unknown>) {
  if (row.legacyId === undefined || row.legacyId === null) return undefined;
  if (typeof row.legacyId !== "string") return null;
  return legacyIdOf(row.legacyId);
}

function parseSources(row: Record<string, unknown>, fallback: Source) {
  const collected: string[] = [];
  if (row.sources !== undefined) {
    if (!Array.isArray(row.sources)) return null;
    for (const item of row.sources) {
      if (typeof item !== "string" || !isSource(item)) return null;
      collected.push(item);
    }
  }
  if (row.source !== undefined) {
    if (typeof row.source !== "string" || !isSource(row.source)) return null;
    collected.push(row.source);
  }
  const sources = sortedSources(collected);
  return sources.length > 0 ? sources : [fallback];
}

function parseRow(value: unknown, fallback: Source): Parsed | null {
  const row = asRecord(value);
  if (!row) return null;
  const email = parseEmailField(row);
  if (email === null) return null;
  const legacyId = parseLegacyIdField(row);
  if (legacyId === null) return null;
  if (!email && !legacyId) return null;
  if (
    row.name !== undefined &&
    row.name !== null &&
    typeof row.name !== "string"
  )
    return null;
  const name = textOf(typeof row.name === "string" ? row.name : undefined, 120);
  if (name === null) return null;
  if (
    row.anonymous !== undefined &&
    row.anonymous !== null &&
    typeof row.anonymous !== "boolean"
  )
    return null;
  if (
    row.status !== undefined &&
    row.status !== null &&
    row.status !== "active" &&
    row.status !== "unsubscribed"
  )
    return null;
  if (
    (row.sources !== undefined && !Array.isArray(row.sources)) ||
    (row.source !== undefined && typeof row.source !== "string")
  )
    return null;
  const sources = parseSources(row, fallback);
  if (!sources) return null;
  const tags = parseTags(row.tags);
  if (!tags) return null;
  return {
    ...(email ? { email } : {}),
    ...(legacyId ? { legacyId } : {}),
    ...(name ? { name } : {}),
    sources,
    anonymous: row.anonymous === true,
    status: row.status === "unsubscribed" ? "unsubscribed" : "active",
    tags,
  };
}

function salvageUnsubscribe(value: unknown, fallback: Source): Parsed | null {
  const row = asRecord(value);
  if (!row || row.status !== "unsubscribed") return null;
  const email = parseEmailField(row);
  if (email === null) return null;
  const legacyId = parseLegacyIdField(row);
  if (legacyId === null) return null;
  if (!email && !legacyId) return null;
  return {
    ...(email ? { email } : {}),
    ...(legacyId ? { legacyId } : {}),
    sources: [fallback],
    anonymous: false,
    status: "unsubscribed",
    tags: [],
  };
}

function nextFriend(
  existing: Friend | null,
  incoming: Parsed,
  blocked: boolean,
  now: number,
  importBatchId: string | undefined,
): Friend {
  const sources = sortedSources([
    ...(existing?.sources ?? []),
    ...incoming.sources,
  ]);
  const name = existing?.name || incoming.name;
  const anonymous = existing?.anonymous === true || incoming.anonymous;
  const stayUnsubscribed =
    existing?.status === "unsubscribed" ||
    incoming.status === "unsubscribed" ||
    blocked;
  const status: Status = stayUnsubscribed ? "unsubscribed" : "active";
  const unsubscribedAt = stayUnsubscribed
    ? (existing?.unsubscribedAt ?? now)
    : undefined;
  const email = existing?.email || incoming.email;
  const legacyId = existing?.legacyId || incoming.legacyId;
  const tags = mergedTags(existing?.tags, incoming.tags);
  return stored({
    ...(email ? { email } : {}),
    ...(legacyId ? { legacyId } : {}),
    ...(name ? { name } : {}),
    sources,
    anonymous,
    status,
    addedAt: existing?.addedAt ?? now,
    unsubscribedAt,
    importBatchId: existing ? existing.importBatchId : importBatchId,
    tags,
  });
}

async function lookup(
  ctx: Reader,
  pending: Pending,
  incoming: Parsed,
): Promise<Friend | null | "conflict"> {
  const emailHit = incoming.email
    ? (pending.byEmail.get(incoming.email) ??
      (await friendByEmail(ctx, incoming.email)))
    : null;
  const legacyHit = incoming.legacyId
    ? (pending.byLegacyId.get(incoming.legacyId) ??
      (await friendByLegacyId(ctx, incoming.legacyId)))
    : null;
  if (emailHit && legacyHit && !sameRow(emailHit, legacyHit)) return "conflict";
  const existing = emailHit ?? legacyHit;
  if (!existing) return null;
  if (existing.email && incoming.email && existing.email !== incoming.email)
    return "conflict";
  if (
    existing.legacyId &&
    incoming.legacyId &&
    existing.legacyId !== incoming.legacyId
  )
    return "conflict";
  return existing;
}

async function persist(
  ctx: MutationCtx,
  incoming: Parsed,
  existing: Friend | null,
  next: Friend,
) {
  const current =
    (existing?.email ? await friendByEmail(ctx, existing.email) : null) ??
    (existing?.legacyId
      ? await friendByLegacyId(ctx, existing.legacyId)
      : null) ??
    (incoming.email ? await friendByEmail(ctx, incoming.email) : null) ??
    (incoming.legacyId ? await friendByLegacyId(ctx, incoming.legacyId) : null);
  if (current) await ctx.db.replace("friendsOfTheMovement", current._id, next);
  else await ctx.db.insert("friendsOfTheMovement", next);
}

async function upsertFriend(
  ctx: MutationCtx,
  incoming: Parsed,
  write: boolean,
  importBatchId: string | undefined,
  pending: Pending,
): Promise<Outcome> {
  const found = await lookup(ctx, pending, incoming);
  if (found === "conflict") return "skipped";
  const existing = found;
  const email = existing?.email || incoming.email;
  const blocked = await blockedBySupporters(ctx, email);
  const next = nextFriend(
    existing,
    incoming,
    blocked,
    Date.now(),
    existing ? undefined : importBatchId,
  );
  if (!existing) {
    remember(pending, next);
    if (write) await ctx.db.insert("friendsOfTheMovement", next);
    return "inserted";
  }
  if (sameFields(existing, next)) {
    remember(pending, stored(existing));
    return "unchanged";
  }
  remember(pending, next);
  if (write) await persist(ctx, incoming, existing, next);
  return "updated";
}

function emptyPending(): Pending {
  return { byEmail: new Map(), byLegacyId: new Map() };
}

async function findForChange(
  ctx: Reader,
  emailValue: string | undefined,
  legacyValue: string | undefined,
) {
  const email =
    emailValue === undefined || emailValue === ""
      ? undefined
      : emailOf(emailValue);
  if (emailValue !== undefined && emailValue !== "" && !email) return "invalid";
  const legacyId =
    legacyValue === undefined || legacyValue === ""
      ? undefined
      : legacyIdOf(legacyValue);
  if (legacyValue !== undefined && legacyValue !== "" && !legacyId)
    return "invalid";
  if (!email && !legacyId) return "invalid";
  const found = await lookup(ctx, emptyPending(), {
    ...(email ? { email } : {}),
    ...(legacyId ? { legacyId } : {}),
    sources: ["manual"],
    anonymous: false,
    status: "active",
    tags: [],
  });
  if (found === "conflict") return "invalid";
  return found;
}

export const importBatch = internalMutation({
  args: {
    rows: v.array(looseRow),
    batchId: v.string(),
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
  handler: async (ctx, args) => {
    const batchId = args.batchId.trim();
    if (!batchId || batchId.length > 120)
      throw new ConvexError({ code: "INVALID_BATCH" });
    const offset = parseOffset(args.cursor);
    if (offset > args.rows.length)
      throw new ConvexError({ code: "INVALID_CURSOR" });
    const slice = args.rows.slice(offset, offset + BATCH);
    const pending = emptyPending();
    let inserted = 0;
    let updated = 0;
    let unchanged = 0;
    let skipped = 0;
    for (const row of slice) {
      const parsed =
        parseRow(row, "legacy-list") ?? salvageUnsubscribe(row, "legacy-list");
      if (!parsed) {
        skipped += 1;
        continue;
      }
      const outcome = await upsertFriend(
        ctx,
        parsed,
        !args.dryRun,
        batchId,
        pending,
      );
      if (outcome === "inserted") inserted += 1;
      else if (outcome === "updated") updated += 1;
      else if (outcome === "unchanged") unchanged += 1;
      else skipped += 1;
    }
    const nextOffset = offset + slice.length;
    return {
      inserted,
      updated,
      unchanged,
      skipped,
      continueCursor: String(nextOffset),
      isDone: nextOffset >= args.rows.length,
    };
  },
});

export const undoImport = internalMutation({
  args: { batchId: v.string(), dryRun: v.boolean() },
  returns: v.object({
    deleted: v.number(),
    kept: v.number(),
  }),
  handler: async (ctx, args) => {
    const batchId = args.batchId.trim();
    if (!batchId || batchId.length > 120)
      throw new ConvexError({ code: "INVALID_BATCH" });
    let deleted = 0;
    let kept = 0;
    const rows = await ctx.db
      .query("friendsOfTheMovement")
      .withIndex("by_importBatchId", (q) => q.eq("importBatchId", batchId))
      .take(LIMIT + 1);
    if (rows.length > LIMIT) throw new ConvexError({ code: "UNDO_TOO_LARGE" });
    for (const row of rows) {
      const blocked = await blockedBySupporters(ctx, row.email);
      if (row.status === "unsubscribed" || blocked) {
        kept += 1;
        continue;
      }
      deleted += 1;
      if (!args.dryRun) await ctx.db.delete("friendsOfTheMovement", row._id);
    }
    return { deleted, kept };
  },
});

export const add = internalMutation({
  args: {
    email: v.optional(v.string()),
    legacyId: v.optional(v.string()),
    name: v.optional(v.string()),
    source: v.optional(friendSource),
    sources: v.optional(v.array(friendSource)),
    anonymous: v.optional(v.boolean()),
    status: v.optional(friendStatus),
    notification: v.optional(v.string()),
    messageId: v.optional(v.string()),
    fund: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  returns: addStatus,
  handler: async (ctx, args) => {
    const notice = args.notification
      ? parseZeffyNotification(args.notification, args.messageId)
      : null;
    if (args.notification && !notice) return "invalid";
    const input = {
      ...(args.email !== undefined
        ? { email: args.email }
        : notice?.email
          ? { email: notice.email }
          : {}),
      ...(args.legacyId !== undefined ? { legacyId: args.legacyId } : {}),
      ...(args.name !== undefined
        ? { name: args.name }
        : notice?.name
          ? { name: notice.name }
          : {}),
      ...(args.source !== undefined
        ? { source: args.source }
        : notice
          ? { source: "zeffy" }
          : {}),
      ...(args.sources !== undefined ? { sources: args.sources } : {}),
      ...(args.anonymous !== undefined
        ? { anonymous: args.anonymous }
        : notice?.anonymous
          ? { anonymous: true }
          : {}),
      ...(args.status !== undefined ? { status: args.status } : {}),
      ...(args.tags !== undefined ? { tags: args.tags } : {}),
    };
    const parsed =
      parseRow(input, "zeffy") ?? salvageUnsubscribe(input, "zeffy");
    if (!parsed) {
      if (notice?.anonymous) {
        if (args.fund) notice.fund = args.fund;
        await recordZeffyGift(ctx, notice, args.messageId, undefined);
        return "unchanged";
      }
      return "invalid";
    }
    const outcome = await upsertFriend(
      ctx,
      parsed,
      true,
      undefined,
      emptyPending(),
    );
    if (outcome === "skipped") return "invalid";
    if (notice) {
      if (args.fund) notice.fund = args.fund;
      let friendId: Id<"friendsOfTheMovement"> | undefined;
      if (!parsed.anonymous && parsed.email) {
        friendId = (
          await ctx.db
            .query("friendsOfTheMovement")
            .withIndex("by_email", (q) => q.eq("email", parsed.email ?? ""))
            .unique()
        )?._id;
      } else if (!parsed.anonymous && parsed.legacyId) {
        friendId = (
          await ctx.db
            .query("friendsOfTheMovement")
            .withIndex("by_legacyId", (q) =>
              q.eq("legacyId", parsed.legacyId ?? ""),
            )
            .unique()
        )?._id;
      }
      await recordZeffyGift(ctx, notice, args.messageId, friendId);
    }
    return outcome;
  },
});

export const unsubscribe = internalMutation({
  args: {
    email: v.optional(v.string()),
    legacyId: v.optional(v.string()),
  },
  returns: changeStatus,
  handler: async (ctx, args) => {
    const existing = await findForChange(ctx, args.email, args.legacyId);
    if (existing === "invalid") return "invalid";
    if (!existing) return "missing";
    if (existing.status === "unsubscribed") return "unchanged";
    const current =
      (existing.email ? await friendByEmail(ctx, existing.email) : null) ??
      (existing.legacyId
        ? await friendByLegacyId(ctx, existing.legacyId)
        : null);
    if (!current) return "missing";
    await ctx.db.patch("friendsOfTheMovement", current._id, {
      status: "unsubscribed",
      unsubscribedAt: Date.now(),
    });
    return "updated";
  },
});

export const resubscribe = internalMutation({
  args: {
    email: v.optional(v.string()),
    legacyId: v.optional(v.string()),
  },
  returns: changeStatus,
  handler: async (ctx, args) => {
    const existing = await findForChange(ctx, args.email, args.legacyId);
    if (existing === "invalid") return "invalid";
    if (!existing) return "missing";
    if (await blockedBySupporters(ctx, existing.email)) return "blocked";
    if (existing.status === "active") return "unchanged";
    const current =
      (existing.email ? await friendByEmail(ctx, existing.email) : null) ??
      (existing.legacyId
        ? await friendByLegacyId(ctx, existing.legacyId)
        : null);
    if (!current) return "missing";
    const next = stored({
      ...(existing.email ? { email: existing.email } : {}),
      ...(existing.legacyId ? { legacyId: existing.legacyId } : {}),
      ...(existing.name ? { name: existing.name } : {}),
      sources: existing.sources,
      anonymous: existing.anonymous,
      status: "active",
      addedAt: existing.addedAt,
      importBatchId: existing.importBatchId,
      tags: existing.tags,
    });
    await ctx.db.replace("friendsOfTheMovement", current._id, next);
    return "updated";
  },
});

export const recipients = internalQuery({
  args: {},
  returns: v.object({
    bcc: v.string(),
    count: v.number(),
  }),
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("friendsOfTheMovement")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .take(LIMIT + 1);
    if (rows.length > LIMIT) throw new ConvexError({ code: "LIST_TOO_LARGE" });
    const emails: string[] = [];
    for (const row of rows) {
      if (!row.email) continue;
      if (await blockedBySupporters(ctx, row.email)) continue;
      emails.push(row.email);
    }
    emails.sort();
    return { bcc: emails.join(","), count: emails.length };
  },
});

export const reconcile = internalQuery({
  args: {
    emails: v.array(v.string()),
    legacyIds: v.optional(v.array(v.string())),
  },
  returns: v.object({
    total: v.number(),
    present: v.number(),
    missing: v.number(),
  }),
  handler: async (ctx, args) => {
    const legacyIds = args.legacyIds ?? [];
    const total = args.emails.length + legacyIds.length;
    let present = 0;
    for (const value of args.emails) {
      const email = emailOf(value);
      if (!email) continue;
      if (await friendByEmail(ctx, email)) present += 1;
    }
    for (const value of legacyIds) {
      const legacyId = legacyIdOf(value);
      if (!legacyId) continue;
      if (await friendByLegacyId(ctx, legacyId)) present += 1;
    }
    return { total, present, missing: total - present };
  },
});
