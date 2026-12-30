import { ConvexError, v } from "convex/values";
import type { WithoutSystemFields } from "convex/server";
import { internalMutation, internalQuery } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { friendSource, friendStatus } from "./schema";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BATCH = 50;
const SOURCE_ORDER = ["legacy-list", "manual", "zeffy"] as const;

type Reader = QueryCtx | MutationCtx;
type Friend = WithoutSystemFields<Doc<"friendsOfTheMovement">>;
type Source = Friend["sources"][number];
type Status = Friend["status"];
type Outcome = "inserted" | "updated" | "unchanged" | "skipped";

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
  email: string;
  name?: string;
  sources: Source[];
  anonymous: boolean;
  status: Status;
};

function emailOf(value: string) {
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !emailPattern.test(email)) return null;
  return email;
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
    email: fields.email,
    ...(fields.name ? { name: fields.name } : {}),
    sources: fields.sources,
    anonymous: fields.anonymous,
    status: fields.status,
    addedAt: fields.addedAt,
    ...(fields.unsubscribedAt !== undefined
      ? { unsubscribedAt: fields.unsubscribedAt }
      : {}),
    ...(fields.importBatchId ? { importBatchId: fields.importBatchId } : {}),
  };
}

function sameFields(existing: Friend, next: Friend) {
  const keys: (keyof Friend)[] = [
    "email",
    "name",
    "sources",
    "anonymous",
    "status",
    "addedAt",
    "unsubscribedAt",
    "importBatchId",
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

async function friendByEmail(ctx: Reader, email: string) {
  return await ctx.db
    .query("friendsOfTheMovement")
    .withIndex("by_email", (q) => q.eq("email", email))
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

async function blockedBySupporters(ctx: Reader, email: string) {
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
  if (!row || typeof row.email !== "string") return null;
  const email = emailOf(row.email);
  if (!email) return null;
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
  return {
    email,
    ...(name ? { name } : {}),
    sources,
    anonymous: row.anonymous === true,
    status: row.status === "unsubscribed" ? "unsubscribed" : "active",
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
  return stored({
    email: incoming.email,
    ...(name ? { name } : {}),
    sources,
    anonymous,
    status,
    addedAt: existing?.addedAt ?? now,
    unsubscribedAt,
    importBatchId: existing ? existing.importBatchId : importBatchId,
  });
}

async function upsertFriend(
  ctx: MutationCtx,
  incoming: Parsed,
  write: boolean,
  importBatchId: string | undefined,
  pending: Map<string, Friend>,
): Promise<Outcome> {
  const fromDb = await friendByEmail(ctx, incoming.email);
  const existing = pending.get(incoming.email) ?? fromDb;
  const blocked = await blockedBySupporters(ctx, incoming.email);
  const next = nextFriend(
    existing,
    incoming,
    blocked,
    Date.now(),
    existing ? undefined : importBatchId,
  );
  if (!existing) {
    pending.set(incoming.email, next);
    if (write) await ctx.db.insert("friendsOfTheMovement", next);
    return "inserted";
  }
  if (sameFields(existing, next)) {
    pending.set(incoming.email, stored(existing));
    return "unchanged";
  }
  pending.set(incoming.email, next);
  if (write) {
    const current = fromDb ?? (await friendByEmail(ctx, incoming.email));
    if (current)
      await ctx.db.replace("friendsOfTheMovement", current._id, next);
    else await ctx.db.insert("friendsOfTheMovement", next);
  }
  return "updated";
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
    const pending = new Map<string, Friend>();
    let inserted = 0;
    let updated = 0;
    let unchanged = 0;
    let skipped = 0;
    for (const row of slice) {
      const parsed = parseRow(row, "legacy-list");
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
      else unchanged += 1;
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
    let cursor: string | null = null;
    for (let page = 0; page < 1000; page += 1) {
      const result = await ctx.db
        .query("friendsOfTheMovement")
        .withIndex("by_importBatchId", (q) => q.eq("importBatchId", batchId))
        .paginate({ cursor, numItems: BATCH });
      for (const row of result.page) {
        const blocked = await blockedBySupporters(ctx, row.email);
        if (row.status === "unsubscribed" || blocked) {
          kept += 1;
          continue;
        }
        deleted += 1;
        if (!args.dryRun) await ctx.db.delete("friendsOfTheMovement", row._id);
      }
      if (result.isDone) return { deleted, kept };
      cursor = result.continueCursor;
    }
    throw new ConvexError({ code: "UNDO_TOO_LARGE" });
  },
});

export const add = internalMutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
    source: v.optional(friendSource),
    sources: v.optional(v.array(friendSource)),
    anonymous: v.optional(v.boolean()),
    status: v.optional(friendStatus),
  },
  returns: addStatus,
  handler: async (ctx, args) => {
    const parsed = parseRow(
      {
        email: args.email,
        ...(args.name !== undefined ? { name: args.name } : {}),
        ...(args.source !== undefined ? { source: args.source } : {}),
        ...(args.sources !== undefined ? { sources: args.sources } : {}),
        ...(args.anonymous !== undefined ? { anonymous: args.anonymous } : {}),
        ...(args.status !== undefined ? { status: args.status } : {}),
      },
      "zeffy",
    );
    if (!parsed) return "invalid";
    const pending = new Map<string, Friend>();
    const outcome = await upsertFriend(ctx, parsed, true, undefined, pending);
    if (outcome === "skipped") return "invalid";
    return outcome;
  },
});

export const unsubscribe = internalMutation({
  args: { email: v.string() },
  returns: changeStatus,
  handler: async (ctx, args) => {
    const email = emailOf(args.email);
    if (!email) return "invalid";
    const existing = await friendByEmail(ctx, email);
    if (!existing) return "missing";
    if (existing.status === "unsubscribed") return "unchanged";
    await ctx.db.patch("friendsOfTheMovement", existing._id, {
      status: "unsubscribed",
      unsubscribedAt: Date.now(),
    });
    return "updated";
  },
});

export const resubscribe = internalMutation({
  args: { email: v.string() },
  returns: changeStatus,
  handler: async (ctx, args) => {
    const email = emailOf(args.email);
    if (!email) return "invalid";
    const existing = await friendByEmail(ctx, email);
    if (!existing) return "missing";
    if (await blockedBySupporters(ctx, email)) return "blocked";
    if (existing.status === "active") return "unchanged";
    const next = stored({
      email: existing.email,
      ...(existing.name ? { name: existing.name } : {}),
      sources: existing.sources,
      anonymous: existing.anonymous,
      status: "active",
      addedAt: existing.addedAt,
      importBatchId: existing.importBatchId,
    });
    await ctx.db.replace("friendsOfTheMovement", existing._id, next);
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
    const emails: string[] = [];
    let cursor: string | null = null;
    for (let page = 0; page < 1000; page += 1) {
      const result = await ctx.db
        .query("friendsOfTheMovement")
        .withIndex("by_status", (q) => q.eq("status", "active"))
        .paginate({ cursor, numItems: BATCH });
      for (const row of result.page) {
        if (await blockedBySupporters(ctx, row.email)) continue;
        emails.push(row.email);
      }
      if (result.isDone) {
        emails.sort();
        return { bcc: emails.join(","), count: emails.length };
      }
      cursor = result.continueCursor;
    }
    throw new ConvexError({ code: "LIST_TOO_LARGE" });
  },
});

export const reconcile = internalQuery({
  args: { emails: v.array(v.string()) },
  returns: v.object({
    total: v.number(),
    present: v.number(),
    missing: v.number(),
  }),
  handler: async (ctx, args) => {
    const total = args.emails.length;
    let present = 0;
    for (const value of args.emails) {
      const email = emailOf(value);
      if (!email) continue;
      if (await friendByEmail(ctx, email)) present += 1;
    }
    return { total, present, missing: total - present };
  },
});
