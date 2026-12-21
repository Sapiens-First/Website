import { ConvexError, v } from "convex/values";
import type { WithoutSystemFields } from "convex/server";
import { internalMutation, internalQuery, mutation } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { campaignId, interestTopic } from "./schema";
import { profileByUser } from "./model";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const interestTopics = interestTopic.members.map((member) => member.value);
const campaignIds = campaignId.members.map((member) => member.value);

const SOURCE_TOKENS = new Set<string>([
  ...interestTopics.map((topic) => `interest:${topic}`),
  ...campaignIds.map((id) => `campaign:${id}`),
  "signup:action",
  "member:profile",
  "member:account",
  "sheet:supporter-list",
  "import:manual",
]);

type Reader = QueryCtx | MutationCtx;
type Supporter = WithoutSystemFields<Doc<"supporters">>;
type Status = "inserted" | "updated" | "unchanged" | "invalid";
type Reason = Doc<"supporters">["suppressionReason"];
type Kind = "interest" | "signature" | "signup" | "profile" | "user" | "sheet";

type Event = {
  token: string;
  at: number;
  affirmative: boolean;
  kind: Kind;
  name?: string;
  zip?: string;
  phone?: string;
  userId?: Id<"users">;
  profileId?: Id<"profiles">;
};

type Extra = { token: string; at: number; affirmative: boolean };

type SyncInput = {
  email: string;
  live: boolean;
  extra?: Extra[];
  updatedAt?: number;
  write?: boolean;
};

const KIND_RANK: Record<Kind, number> = {
  signature: 0,
  signup: 1,
  user: 2,
  interest: 3,
  profile: 4,
  sheet: 5,
};

const COMPARED = [
  "email",
  "sources",
  "consent",
  "emailUpdates",
  "optedInAt",
  "optedInVia",
  "unsubscribedAt",
  "suppressed",
  "suppressionReason",
  "emailable",
  "unsubscribeToken",
  "name",
  "zip",
  "phone",
  "userId",
  "profileId",
  "firstSeenAt",
  "lastSeenAt",
] as const satisfies readonly (keyof Supporter)[];

const tally = v.object({
  rows: v.number(),
  distinctEmails: v.number(),
  invalid: v.number(),
});

const pageResult = v.object({
  scanned: v.number(),
  toInsert: v.number(),
  toUpdate: v.number(),
  unchanged: v.number(),
  skippedInvalid: v.number(),
  emailableCount: v.number(),
  notOptedInCount: v.number(),
  suppressedCount: v.number(),
  cursor: v.string(),
  isDone: v.boolean(),
});

function normalizeEmail(value: string | null | undefined) {
  if (value === undefined || value === null) return null;
  const email = value.trim().toLowerCase();
  if (!email || email.length > 254 || !emailPattern.test(email)) return null;
  return email;
}

function clean(value: string | undefined) {
  const text = value?.trim() ?? "";
  return text ? text : undefined;
}

function newToken() {
  return (
    crypto.randomUUID().replace(/-/g, "") +
    crypto.randomUUID().replace(/-/g, "")
  );
}

function sheetTime(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const zoned = /(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(trimmed);
  const iso = zoned ? trimmed : `${trimmed.replace(" ", "T")}Z`;
  const time = Date.parse(iso);
  return Number.isNaN(time) ? null : time;
}

function sheetTokens(interest: string) {
  const value = interest.trim();
  if (value.startsWith("campaign:")) {
    const id = value.slice("campaign:".length);
    if (!campaignIds.includes(id as (typeof campaignIds)[number])) return null;
    return [`campaign:${id}`, "sheet:supporter-list"];
  }
  if (!interestTopics.includes(value as (typeof interestTopics)[number]))
    return null;
  return [`interest:${value}`, "sheet:supporter-list"];
}

function specificToken(token: string) {
  return (
    token.startsWith("interest:") ||
    token.startsWith("campaign:") ||
    token === "signup:action"
  );
}

function stored(fields: Supporter): Supporter {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined),
  ) as Supporter;
}

function sameFields(existing: Doc<"supporters">, next: Supporter) {
  for (const key of COMPARED) {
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

async function supporterByEmail(ctx: Reader, email: string) {
  return await ctx.db
    .query("supporters")
    .withIndex("by_email", (q) => q.eq("email", email))
    .unique();
}

async function loadEvents(ctx: Reader, email: string) {
  const events: Event[] = [];
  for (const topic of interestTopics) {
    const row = await ctx.db
      .query("interests")
      .withIndex("by_interest_email", (q) =>
        q.eq("interest", topic).eq("email", email),
      )
      .unique();
    if (!row) continue;
    events.push({
      kind: "interest",
      token: `interest:${topic}`,
      at: row.createdAt,
      affirmative: true,
    });
  }
  for (const id of campaignIds) {
    const row = await ctx.db
      .query("signatures")
      .withIndex("by_campaign_email", (q) =>
        q.eq("campaignId", id).eq("email", email),
      )
      .unique();
    if (!row) continue;
    events.push({
      kind: "signature",
      token: `campaign:${id}`,
      at: row.signedAt,
      affirmative: row.emailUpdates,
      name: clean(row.name),
      zip: clean(row.zip),
      phone: clean(row.phone),
    });
  }
  const signups = await ctx.db
    .query("signups")
    .withIndex("by_email", (q) => q.eq("email", email))
    .collect();
  for (const signup of signups) {
    const name = [signup.first, signup.last]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(" ");
    events.push({
      kind: "signup",
      token: "signup:action",
      at: signup._creationTime,
      affirmative: true,
      name: name || undefined,
      zip: clean(signup.zip),
    });
  }
  const profiles = await ctx.db
    .query("profiles")
    .withIndex("by_email", (q) => q.eq("primaryEmail", email))
    .collect();
  const seenProfiles = new Set(profiles.map((profile) => profile._id));
  const users = await ctx.db
    .query("users")
    .withIndex("by_email", (q) => q.eq("email", email))
    .collect();
  for (const user of users) {
    const profile = await profileByUser(ctx, user._id);
    if (!profile || seenProfiles.has(profile._id)) continue;
    const primary = normalizeEmail(profile.primaryEmail);
    if (primary !== null && primary !== email) continue;
    profiles.push(profile);
    seenProfiles.add(profile._id);
  }
  for (const profile of profiles) {
    events.push({
      kind: "profile",
      token: "member:profile",
      at: profile.createdAt,
      affirmative: false,
      name: clean(profile.fullName),
      zip: clean(profile.postalCode),
      phone: clean(profile.phone),
      userId: profile.userId,
      profileId: profile._id,
    });
  }
  for (const user of users) {
    events.push({
      kind: "user",
      token: profiles.length > 0 ? "member:profile" : "member:account",
      at: user._creationTime,
      affirmative: false,
      name: clean(user.name),
      userId: user._id,
    });
  }
  return events;
}

function preserveSources(existing: Doc<"supporters"> | null, events: Event[]) {
  if (!existing) return;
  const present = new Set(events.map((event) => event.token));
  const sheet =
    existing.sources.includes("sheet:supporter-list") ||
    present.has("sheet:supporter-list");
  for (const token of existing.sources) {
    if (present.has(token) || !SOURCE_TOKENS.has(token)) continue;
    const keep =
      token === "sheet:supporter-list" ||
      token === "import:manual" ||
      (sheet &&
        (token.startsWith("interest:") || token.startsWith("campaign:")));
    if (!keep) continue;
    events.push({
      kind: "sheet",
      token,
      at: existing.firstSeenAt,
      affirmative:
        token === "sheet:supporter-list" ||
        token.startsWith("interest:") ||
        token.startsWith("campaign:"),
    });
    present.add(token);
  }
}

function pickField(
  field: "name" | "zip" | "phone",
  events: Event[],
  profile: Event | undefined,
  existing: string | undefined,
) {
  const fromProfile = clean(profile?.[field]);
  if (fromProfile) return fromProfile;
  const allowed: Record<"name" | "zip" | "phone", Kind[]> = {
    name: ["signature", "signup", "user"],
    zip: ["signature", "signup"],
    phone: ["signature"],
  };
  const candidates = events.filter(
    (event) => allowed[field].includes(event.kind) && clean(event[field]),
  );
  candidates.sort((a, b) => {
    if (a.at !== b.at) return b.at - a.at;
    const rank = KIND_RANK[a.kind] - KIND_RANK[b.kind];
    if (rank !== 0) return rank;
    return a.token < b.token ? -1 : a.token > b.token ? 1 : 0;
  });
  return clean(candidates[0]?.[field]) ?? clean(existing);
}

function latestOptIn(
  events: Event[],
  existing: Doc<"supporters"> | null,
  live: boolean,
  now: number,
) {
  const affirmative = events.some((event) => event.affirmative);
  if (!affirmative) return undefined;
  const candidates: { at: number; via: string }[] = [];
  for (const event of events) {
    if (!event.affirmative || !SOURCE_TOKENS.has(event.token)) continue;
    candidates.push({ at: event.at, via: event.token });
  }
  if (
    existing?.optedInAt !== undefined &&
    existing.optedInVia &&
    SOURCE_TOKENS.has(existing.optedInVia)
  ) {
    candidates.push({ at: existing.optedInAt, via: existing.optedInVia });
  }
  const ranked = (items: { at: number; via: string }[]) =>
    items.reduce<(typeof items)[number] | undefined>((best, item) => {
      if (
        !best ||
        item.at > best.at ||
        (item.at === best.at && item.via > best.via)
      )
        return item;
      return best;
    }, undefined);
  if (live) {
    const via = (
      ranked(candidates.filter((item) => specificToken(item.via))) ??
      ranked(candidates)
    )?.via;
    if (via) candidates.push({ at: now, via });
  }
  const specific = candidates.filter((item) => specificToken(item.via));
  return ranked(specific.length > 0 ? specific : candidates);
}

function derive(
  email: string,
  events: Event[],
  existing: Doc<"supporters"> | null,
  live: boolean,
  now: number,
  stamp: number,
): Supporter {
  const sources = [...new Set(events.map((event) => event.token))]
    .filter((token) => SOURCE_TOKENS.has(token))
    .sort();
  const affirmative = events.some((event) => event.affirmative);
  let suppressed =
    !!existing &&
    (existing.suppressed ||
      existing.unsubscribedAt !== undefined ||
      existing.suppressionReason !== undefined);
  let reason: Reason = suppressed ? existing?.suppressionReason : undefined;
  let unsubscribedAt = suppressed ? existing?.unsubscribedAt : undefined;
  const blocked = reason === "bounce" || reason === "complaint";
  const later = unsubscribedAt === undefined || now > unsubscribedAt;
  if (live && affirmative && suppressed && !blocked && later) {
    suppressed = false;
    reason = undefined;
    unsubscribedAt = undefined;
  }
  const consent = suppressed
    ? "unsubscribed"
    : affirmative
      ? "opted-in"
      : "not-opted-in";
  const optIn = latestOptIn(events, existing, live && !suppressed, now);
  const profiles = events.filter(
    (event) => event.kind === "profile" && event.profileId,
  );
  const profile =
    new Set(profiles.map((event) => event.profileId)).size === 1
      ? profiles[0]
      : undefined;
  const userIds = [
    ...new Set(events.flatMap((event) => (event.userId ? [event.userId] : []))),
  ];
  const profileIds = [
    ...new Set(
      events.flatMap((event) => (event.profileId ? [event.profileId] : [])),
    ),
  ];
  const times = events.map((event) => event.at);
  if (live) times.push(now);
  if (existing) times.push(existing.firstSeenAt, existing.lastSeenAt);
  const firstSeenAt = Math.min(...times);
  const lastSeenAt = Math.max(...times);
  return {
    email,
    sources,
    consent,
    emailUpdates: consent === "opted-in",
    optedInAt: optIn?.at,
    optedInVia: optIn?.via,
    unsubscribedAt,
    suppressed,
    suppressionReason: reason,
    emailable: consent === "opted-in" && !suppressed,
    unsubscribeToken: existing?.unsubscribeToken ?? newToken(),
    name: pickField("name", events, profile, existing?.name),
    zip: pickField("zip", events, profile, existing?.zip),
    phone: pickField("phone", events, profile, existing?.phone),
    userId: userIds.length === 1 ? userIds[0] : undefined,
    profileId: profileIds.length === 1 ? profileIds[0] : undefined,
    firstSeenAt,
    lastSeenAt,
    updatedAt: stamp,
  };
}

async function syncSupporter(ctx: MutationCtx, input: SyncInput) {
  const email = normalizeEmail(input.email);
  if (!email) return { status: "invalid" as const, next: null };
  const now = Date.now();
  const existing = await supporterByEmail(ctx, email);
  const events = await loadEvents(ctx, email);
  for (const extra of input.extra ?? []) {
    if (!SOURCE_TOKENS.has(extra.token) || !Number.isFinite(extra.at)) continue;
    events.push({
      kind: "sheet",
      token: extra.token,
      at: extra.at,
      affirmative: extra.affirmative,
    });
  }
  preserveSources(existing, events);
  if (!existing && events.length === 0)
    return { status: "unchanged" as const, next: null };
  const next = derive(
    email,
    events,
    existing,
    input.live,
    now,
    input.updatedAt ?? now,
  );
  if (!existing) {
    if (input.write !== false) await ctx.db.insert("supporters", stored(next));
    return { status: "inserted" as const, next };
  }
  if (sameFields(existing, next)) return { status: "unchanged" as const, next };
  if (input.write !== false)
    await ctx.db.replace("supporters", existing._id, stored(next));
  return { status: "updated" as const, next };
}

export async function upsertSupporter(
  ctx: MutationCtx,
  input: { email: string; live: boolean },
): Promise<Status> {
  const result = await syncSupporter(ctx, input);
  return result.status;
}

const SOURCE_TABLES = [
  "interests",
  "signatures",
  "signups",
  "profiles",
  "users",
] as const;

type SourceTable = (typeof SOURCE_TABLES)[number];

function parseTableCursor(cursor: string | null, tables: number) {
  if (cursor === null) return { table: 0, cursor: null as string | null };
  const split = cursor.indexOf(":");
  if (split < 1) throw new ConvexError({ code: "INVALID_CURSOR" });
  const table = Number(cursor.slice(0, split));
  if (!Number.isInteger(table) || table < 0 || table > tables)
    throw new ConvexError({ code: "INVALID_CURSOR" });
  const page = cursor.slice(split + 1);
  return { table, cursor: page.length === 0 ? null : page };
}

async function readAddressPage(
  ctx: Reader,
  table: SourceTable,
  cursor: string | null,
  numItems: number,
) {
  if (table === "interests") {
    const page = await ctx.db.query("interests").paginate({ cursor, numItems });
    return {
      entries: page.page.map((row) => ({
        email: row.email,
        at: row._creationTime,
      })),
      continueCursor: page.continueCursor,
      isDone: page.isDone,
    };
  }
  if (table === "signatures") {
    const page = await ctx.db
      .query("signatures")
      .paginate({ cursor, numItems });
    return {
      entries: page.page.map((row) => ({
        email: row.email,
        at: row._creationTime,
      })),
      continueCursor: page.continueCursor,
      isDone: page.isDone,
    };
  }
  if (table === "signups") {
    const page = await ctx.db.query("signups").paginate({ cursor, numItems });
    return {
      entries: page.page.map((row) => ({
        email: row.email,
        at: row._creationTime,
      })),
      continueCursor: page.continueCursor,
      isDone: page.isDone,
    };
  }
  if (table === "profiles") {
    const page = await ctx.db.query("profiles").paginate({ cursor, numItems });
    return {
      entries: page.page.map((row) => ({
        email: row.primaryEmail,
        at: row._creationTime,
      })),
      continueCursor: page.continueCursor,
      isDone: page.isDone,
    };
  }
  const page = await ctx.db.query("users").paginate({ cursor, numItems });
  return {
    entries: page.page.map((row) => ({
      email: row.email,
      at: row._creationTime,
    })),
    continueCursor: page.continueCursor,
    isDone: page.isDone,
  };
}

async function seenEarlier(
  ctx: Reader,
  table: SourceTable,
  email: string,
  at: number,
) {
  if (table === "interests") {
    for (const topic of interestTopics) {
      const row = await ctx.db
        .query("interests")
        .withIndex("by_interest_email", (q) =>
          q.eq("interest", topic).eq("email", email),
        )
        .unique();
      if (row && row._creationTime < at) return true;
    }
    return false;
  }
  if (table === "signatures") {
    for (const id of campaignIds) {
      const row = await ctx.db
        .query("signatures")
        .withIndex("by_campaign_email", (q) =>
          q.eq("campaignId", id).eq("email", email),
        )
        .unique();
      if (row && row._creationTime < at) return true;
    }
    return false;
  }
  if (table === "signups") {
    const rows = await ctx.db
      .query("signups")
      .withIndex("by_email", (q) => q.eq("email", email))
      .collect();
    return rows.some((row) => row._creationTime < at);
  }
  if (table === "profiles") {
    const rows = await ctx.db
      .query("profiles")
      .withIndex("by_email", (q) => q.eq("primaryEmail", email))
      .collect();
    return rows.some((row) => row._creationTime < at);
  }
  const rows = await ctx.db
    .query("users")
    .withIndex("by_email", (q) => q.eq("email", email))
    .collect();
  return rows.some((row) => row._creationTime < at);
}

async function tableHasEmail(ctx: Reader, table: SourceTable, email: string) {
  if (table === "interests") {
    for (const topic of interestTopics) {
      const row = await ctx.db
        .query("interests")
        .withIndex("by_interest_email", (q) =>
          q.eq("interest", topic).eq("email", email),
        )
        .unique();
      if (row) return true;
    }
    return false;
  }
  if (table === "signatures") {
    for (const id of campaignIds) {
      const row = await ctx.db
        .query("signatures")
        .withIndex("by_campaign_email", (q) =>
          q.eq("campaignId", id).eq("email", email),
        )
        .unique();
      if (row) return true;
    }
    return false;
  }
  if (table === "signups")
    return (
      (await ctx.db
        .query("signups")
        .withIndex("by_email", (q) => q.eq("email", email))
        .first()) !== null
    );
  if (table === "profiles")
    return (
      (await ctx.db
        .query("profiles")
        .withIndex("by_email", (q) => q.eq("primaryEmail", email))
        .first()) !== null
    );
  return (
    (await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .first()) !== null
  );
}

function listed(row: Doc<"supporters">, includeNotOptedIn: boolean) {
  if (row.suppressed || row.consent === "unsubscribed") return false;
  if (row.emailable) return true;
  return includeNotOptedIn && row.consent === "not-opted-in";
}

function recipient(row: Doc<"supporters">) {
  return {
    email: row.email,
    ...(row.name ? { name: row.name } : {}),
    unsubscribeToken: row.unsubscribeToken,
  };
}

const SNAPSHOT_TABLES = SOURCE_TABLES.length + 1;

function emptyCount() {
  return { rows: 0, distinctEmails: 0, invalid: 0 };
}

export const snapshot = internalQuery({
  args: { cursor: v.optional(v.union(v.string(), v.null())) },
  returns: v.object({
    interests: tally,
    signatures: tally,
    signups: tally,
    profiles: tally,
    users: tally,
    distinctEmails: v.number(),
    invalid: v.number(),
    supporters: v.object({
      total: v.number(),
      emailable: v.number(),
      notOptedIn: v.number(),
      suppressed: v.number(),
    }),
    missingFromSupporters: v.number(),
    cursor: v.string(),
    isDone: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const pageSize = 100;
    let { table, cursor } = parseTableCursor(
      args.cursor ?? null,
      SNAPSHOT_TABLES,
    );
    const counts = {
      interests: emptyCount(),
      signatures: emptyCount(),
      signups: emptyCount(),
      profiles: emptyCount(),
      users: emptyCount(),
      distinctEmails: 0,
      invalid: 0,
      supporters: { total: 0, emailable: 0, notOptedIn: 0, suppressed: 0 },
      missingFromSupporters: 0,
      cursor: "",
      isDone: false,
    };
    if (table < SNAPSHOT_TABLES && table === SOURCE_TABLES.length) {
      const page = await ctx.db
        .query("supporters")
        .paginate({ cursor, numItems: pageSize });
      if (page.page.length === 0 && !page.isDone)
        throw new ConvexError({ code: "INVALID_CURSOR" });
      for (const row of page.page) {
        counts.supporters.total += 1;
        if (row.emailable) counts.supporters.emailable += 1;
        if (row.consent === "not-opted-in") counts.supporters.notOptedIn += 1;
        if (row.suppressed) counts.supporters.suppressed += 1;
      }
      if (page.isDone) {
        table += 1;
        cursor = null;
      } else cursor = page.continueCursor;
    } else if (table < SOURCE_TABLES.length) {
      const source = SOURCE_TABLES[table];
      const bucket = counts[source];
      const page = await readAddressPage(ctx, source, cursor, pageSize);
      if (page.entries.length === 0 && !page.isDone)
        throw new ConvexError({ code: "INVALID_CURSOR" });
      for (const entry of page.entries) {
        bucket.rows += 1;
        if (!entry.email?.trim()) continue;
        if (await seenEarlier(ctx, source, entry.email, entry.at)) continue;
        const email = normalizeEmail(entry.email);
        if (!email) {
          bucket.invalid += 1;
          let earlierInvalid = false;
          for (let index = 0; index < table; index += 1) {
            if (await tableHasEmail(ctx, SOURCE_TABLES[index], entry.email)) {
              earlierInvalid = true;
              break;
            }
          }
          if (!earlierInvalid) counts.invalid += 1;
          continue;
        }
        bucket.distinctEmails += 1;
        let earlier = false;
        for (let index = 0; index < table; index += 1) {
          if (await tableHasEmail(ctx, SOURCE_TABLES[index], email)) {
            earlier = true;
            break;
          }
        }
        if (earlier) continue;
        counts.distinctEmails += 1;
        if (!(await supporterByEmail(ctx, email)))
          counts.missingFromSupporters += 1;
      }
      if (page.isDone) {
        table += 1;
        cursor = null;
      } else cursor = page.continueCursor;
    }
    counts.cursor = `${table}:${cursor ?? ""}`;
    counts.isDone = table >= SNAPSHOT_TABLES;
    return counts;
  },
});

export const backfill = internalMutation({
  args: {
    cursor: v.union(v.string(), v.null()),
    batchSize: v.optional(v.number()),
    dryRun: v.boolean(),
    runStartedAt: v.number(),
  },
  returns: pageResult,
  handler: async (ctx, args) => {
    const batchSize = args.batchSize ?? 100;
    if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 100)
      throw new ConvexError({ code: "INVALID_BATCH" });
    let { table, cursor } = parseTableCursor(args.cursor, SOURCE_TABLES.length);
    const seen = new Set<string>();
    const totals = {
      scanned: 0,
      toInsert: 0,
      toUpdate: 0,
      unchanged: 0,
      skippedInvalid: 0,
      emailableCount: 0,
      notOptedInCount: 0,
      suppressedCount: 0,
      cursor: "",
      isDone: false,
    };
    if (table < SOURCE_TABLES.length) {
      const page = await readAddressPage(
        ctx,
        SOURCE_TABLES[table],
        cursor,
        batchSize,
      );
      if (page.entries.length === 0 && !page.isDone)
        throw new ConvexError({ code: "INVALID_CURSOR" });
      for (const entry of page.entries) {
        const value = entry.email;
        const key = value?.trim().toLowerCase() ?? "";
        if (!key || seen.has(key)) continue;
        seen.add(key);
        totals.scanned += 1;
        const email = normalizeEmail(value);
        if (!email) {
          totals.skippedInvalid += 1;
          continue;
        }
        const result = await syncSupporter(ctx, {
          email,
          live: false,
          updatedAt: args.runStartedAt,
          write: !args.dryRun,
        });
        if (result.status === "inserted") totals.toInsert += 1;
        else if (result.status === "updated") totals.toUpdate += 1;
        else if (result.status === "unchanged") totals.unchanged += 1;
        else totals.skippedInvalid += 1;
        if (!result.next) continue;
        if (result.next.emailable) totals.emailableCount += 1;
        if (result.next.consent === "not-opted-in") totals.notOptedInCount += 1;
        if (result.next.suppressed) totals.suppressedCount += 1;
      }
      if (page.isDone) {
        table += 1;
        cursor = null;
      } else cursor = page.continueCursor;
    }
    totals.cursor = `${table}:${cursor ?? ""}`;
    totals.isDone = table >= SOURCE_TABLES.length;
    return totals;
  },
});

export const verifySheet = internalQuery({
  args: { emails: v.array(v.string()) },
  returns: v.object({
    sheetDistinct: v.number(),
    presentInSupporters: v.number(),
    missing: v.number(),
    presentButNotEmailable: v.number(),
  }),
  handler: async (ctx, args) => {
    const distinct = new Set<string>();
    for (const value of args.emails) {
      const email = normalizeEmail(value);
      if (email) distinct.add(email);
    }
    let presentInSupporters = 0;
    let missing = 0;
    let presentButNotEmailable = 0;
    for (const email of distinct) {
      const row = await supporterByEmail(ctx, email);
      if (!row) {
        missing += 1;
        continue;
      }
      presentInSupporters += 1;
      if (!row.emailable) presentButNotEmailable += 1;
    }
    return {
      sheetDistinct: distinct.size,
      presentInSupporters,
      missing,
      presentButNotEmailable,
    };
  },
});

export const emailableRecipients = internalQuery({
  args: {
    cursor: v.union(v.string(), v.null()),
    includeNotOptedIn: v.optional(v.boolean()),
  },
  returns: v.object({
    recipients: v.array(
      v.object({
        email: v.string(),
        name: v.optional(v.string()),
        unsubscribeToken: v.string(),
      }),
    ),
    cursor: v.string(),
    isDone: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const includeNotOptedIn = args.includeNotOptedIn === true;
    if (!includeNotOptedIn) {
      const page = await ctx.db
        .query("supporters")
        .withIndex("by_emailable", (q) => q.eq("emailable", true))
        .paginate({ cursor: args.cursor, numItems: 100 });
      return {
        recipients: page.page
          .filter((row) => listed(row, false))
          .map(recipient),
        cursor: page.continueCursor,
        isDone: page.isDone,
      };
    }
    const page = await ctx.db
      .query("supporters")
      .paginate({ cursor: args.cursor, numItems: 100 });
    return {
      recipients: page.page.filter((row) => listed(row, true)).map(recipient),
      cursor: page.continueCursor,
      isDone: page.isDone,
    };
  },
});

export const unsubscribeByToken = mutation({
  args: { token: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("supporters")
      .withIndex("by_unsubscribeToken", (q) =>
        q.eq("unsubscribeToken", args.token),
      )
      .unique();
    if (!row) return null;
    const now = Date.now();
    await ctx.db.patch("supporters", row._id, {
      suppressed: true,
      suppressionReason: "unsubscribe",
      unsubscribedAt: now,
      consent: "unsubscribed",
      emailUpdates: false,
      emailable: false,
      updatedAt: now,
    });
    return null;
  },
});

const consentStatus = v.union(
  v.literal("inserted"),
  v.literal("updated"),
  v.literal("missing"),
  v.literal("invalid"),
);

export const setConsent = internalMutation({
  args: {
    email: v.string(),
    action: v.union(
      v.literal("unsubscribe"),
      v.literal("resubscribe"),
      v.literal("suppress-bounce"),
      v.literal("suppress-complaint"),
    ),
  },
  returns: v.object({ status: consentStatus }),
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email);
    if (!email) return { status: "invalid" as const };
    const existing = await supporterByEmail(ctx, email);
    const now = Date.now();
    if (args.action === "resubscribe") {
      if (!existing) return { status: "missing" as const };
      await ctx.db.replace(
        "supporters",
        existing._id,
        stored({
          email: existing.email,
          sources: existing.sources,
          consent: existing.consent,
          emailUpdates: existing.emailUpdates,
          optedInAt: existing.optedInAt,
          optedInVia: existing.optedInVia,
          suppressed: false,
          emailable: existing.emailable,
          unsubscribeToken: existing.unsubscribeToken,
          name: existing.name,
          zip: existing.zip,
          phone: existing.phone,
          userId: existing.userId,
          profileId: existing.profileId,
          firstSeenAt: existing.firstSeenAt,
          lastSeenAt: existing.lastSeenAt,
          updatedAt: now,
        }),
      );
      await syncSupporter(ctx, { email, live: false });
      return { status: "updated" as const };
    }
    const reason =
      args.action === "unsubscribe"
        ? "unsubscribe"
        : args.action === "suppress-bounce"
          ? "bounce"
          : "complaint";
    const unsubscribedAt =
      args.action === "unsubscribe" ? now : (existing?.unsubscribedAt ?? now);
    if (!existing) {
      await ctx.db.insert("supporters", {
        email,
        sources: [],
        consent: "unsubscribed",
        emailUpdates: false,
        suppressed: true,
        suppressionReason: reason,
        unsubscribedAt,
        emailable: false,
        unsubscribeToken: newToken(),
        firstSeenAt: now,
        lastSeenAt: now,
        updatedAt: now,
      });
      return { status: "inserted" as const };
    }
    await ctx.db.patch("supporters", existing._id, {
      suppressed: true,
      suppressionReason: reason,
      unsubscribedAt,
      consent: "unsubscribed",
      emailUpdates: false,
      emailable: false,
      updatedAt: now,
    });
    return { status: "updated" as const };
  },
});

export const importSheetRows = internalMutation({
  args: {
    rows: v.array(
      v.object({
        email: v.string(),
        interest: v.string(),
        timestamp: v.string(),
      }),
    ),
    dryRun: v.boolean(),
  },
  returns: v.object({
    rows: v.number(),
    skippedInvalid: v.number(),
    toInsert: v.number(),
    toUpdate: v.number(),
    unchanged: v.number(),
  }),
  handler: async (ctx, args) => {
    const grouped = new Map<string, Extra[]>();
    let skippedInvalid = 0;
    for (const row of args.rows) {
      const email = normalizeEmail(row.email);
      const at = sheetTime(row.timestamp);
      const tokens = email && at !== null ? sheetTokens(row.interest) : null;
      if (!email || at === null || !tokens) {
        skippedInvalid += 1;
        continue;
      }
      const extras = grouped.get(email) ?? [];
      for (const token of tokens) {
        extras.push({
          token,
          at,
          affirmative: token !== "sheet:supporter-list",
        });
      }
      grouped.set(email, extras);
    }
    let toInsert = 0;
    let toUpdate = 0;
    let unchanged = 0;
    for (const [email, extra] of grouped) {
      const result = await syncSupporter(ctx, {
        email,
        live: false,
        extra,
        write: !args.dryRun,
      });
      if (result.status === "inserted") toInsert += 1;
      else if (result.status === "updated") toUpdate += 1;
      else if (result.status === "unchanged") unchanged += 1;
      else skippedInvalid += 1;
    }
    return {
      rows: args.rows.length,
      skippedInvalid,
      toInsert,
      toUpdate,
      unchanged,
    };
  },
});

function ownedByRun(row: Doc<"supporters">, runStartedAt: number) {
  return (
    row.updatedAt === runStartedAt &&
    !row.suppressed &&
    row.unsubscribedAt === undefined &&
    row.suppressionReason === undefined &&
    row.consent !== "unsubscribed"
  );
}

export const undoBackfill = internalMutation({
  args: {
    runStartedAt: v.number(),
    cursor: v.optional(v.union(v.string(), v.null())),
    apply: v.optional(v.boolean()),
  },
  returns: v.object({
    deleted: v.number(),
    cursor: v.string(),
    isDone: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const seal = `sealed:${args.runStartedAt}`;
    if (args.apply === true) {
      if (args.cursor !== seal)
        throw new ConvexError({ code: "SCAN_REQUIRED" });
      let cursor: string | null = null;
      const ids: Array<Id<"supporters">> = [];
      for (let guard = 0; guard < 1000; guard += 1) {
        const page = await ctx.db.query("supporters").paginate({
          cursor,
          numItems: 100,
        });
        if (page.page.some((row) => !ownedByRun(row, args.runStartedAt)))
          throw new ConvexError({ code: "LIVE_WRITES" });
        for (const row of page.page) ids.push(row._id);
        if (!page.isDone) {
          cursor = page.continueCursor;
          continue;
        }
        for (const id of ids) await ctx.db.delete("supporters", id);
        return { deleted: ids.length, cursor: seal, isDone: true };
      }
      throw new ConvexError({ code: "UNDO_TOO_LARGE" });
    }
    const page = await ctx.db.query("supporters").paginate({
      cursor: args.cursor ?? null,
      numItems: 100,
    });
    if (page.page.some((row) => !ownedByRun(row, args.runStartedAt)))
      throw new ConvexError({ code: "LIVE_WRITES" });
    if (!page.isDone)
      return { deleted: 0, cursor: page.continueCursor, isDone: false };
    return { deleted: 0, cursor: seal, isDone: true };
  },
});
