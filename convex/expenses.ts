import { ConvexError, v } from "convex/values";
import type { WithoutSystemFields } from "convex/server";
import {
  env,
  httpAction,
  internalAction,
  internalMutation,
  internalQuery,
} from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { expenseCategorySource, expenseKind, expenseStatus } from "./schema";

const MERCURY_API = "https://api.mercury.com/api/v1";
const SYNC_KEY = "mercury-expenses";
const LOOKBACK_DAYS = 7;
const PAGE = 500;
const UPSERT_BATCH = 100;
const LIMIT = 5000;
const WEBHOOK_TOLERANCE_SECONDS = 300;
const WEBHOOK_BODY_LIMIT = 65536;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

type Reader = QueryCtx | MutationCtx;
type Expense = WithoutSystemFields<Doc<"expenses">>;
type Category = (typeof EXPENSE_CATEGORIES)[number];

// Program list from the Finance Tracker "Program categories" tab (BO, Dec 2026).
// "Internal transfer" is for moves between our own Mercury accounts and never counts as spend.
export const EXPENSE_CATEGORIES = [
  "P0 General operations",
  "P1 Organizing & chapters",
  "P2 Members & volunteers",
  "P3 Campaigns & public education",
  "P4 Fiscal sponsorship – TIV",
  "P5 Fundraising",
  "Internal transfer",
  "Uncategorized",
] as const;

// Vendor rules, checked in order against the counterparty name. Company vendors only.
export const VENDOR_RULES: { pattern: RegExp; category: Category }[] = [
  { pattern: /inside view/i, category: "P4 Fiscal sponsorship – TIV" },
  { pattern: /\bmercury\b|wire fee/i, category: "P0 General operations" },
  {
    pattern: /\bxai\b|\bgrok\b|x subscription|\bx corp/i,
    category: "P0 General operations",
  },
  {
    pattern:
      /\b(google|vercel|github|openai|anthropic|openrouter|cloudflare|convex|clickup|zoom|notion|slack)\b/i,
    category: "P0 General operations",
  },
  { pattern: /\b(zeffy|givebutter|donorbox)\b/i, category: "P5 Fundraising" },
];

// Mercury's own category names mapped onto the program list.
export const MERCURY_CATEGORY_MAP: Record<string, Category> = {
  "Bank Fees": "P0 General operations",
  Fees: "P0 General operations",
  "Payment Processing Fees": "P0 General operations",
  Software: "P0 General operations",
  Legal: "P0 General operations",
  Insurance: "P0 General operations",
  "Professional Services": "P0 General operations",
  "Office Supplies": "P0 General operations",
  "Internet and Telephone": "P0 General operations",
  Taxes: "P0 General operations",
  "Government Services": "P0 General operations",
  Utilities: "P0 General operations",
  Memberships: "P0 General operations",
  Advertising: "P3 Campaigns & public education",
  "Advertising & Marketing": "P3 Campaigns & public education",
};

export type MercuryTransaction = {
  id: string;
  accountId?: string;
  amount: number;
  status: string;
  kind?: string;
  postedAt?: string | null;
  createdAt: string;
  counterpartyId?: string | null;
  counterpartyName?: string | null;
  counterpartyNickname?: string | null;
  bankDescription?: string | null;
  note?: string | null;
  externalMemo?: string | null;
  mercuryCategory?: string | null;
};

export type MercuryAccount = { id: string; name?: string };

const expenseRecord = v.object({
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
});

type ExpenseRecord = typeof expenseRecord.type;
type UpsertCounts = { inserted: number; updated: number; unchanged: number };
type SyncResult = {
  status: string;
  from?: string;
  accounts?: number;
  seen?: number;
  inserted?: number;
  updated?: number;
  unchanged?: number;
};
type SheetRow = typeof sheetRow.type;

export function categorize(
  counterparty: string,
  mercuryCategory: string | undefined,
  kind: Expense["kind"],
): { category: string; categorySource: Expense["categorySource"] } {
  if (kind === "internal_transfer")
    return { category: "Internal transfer", categorySource: "rule" };
  const rule = VENDOR_RULES.find((item) => item.pattern.test(counterparty));
  if (rule) return { category: rule.category, categorySource: "rule" };
  const mapped = mercuryCategory
    ? MERCURY_CATEGORY_MAP[mercuryCategory]
    : undefined;
  if (mapped) return { category: mapped, categorySource: "mercury" };
  return { category: "Uncategorized", categorySource: "unset" };
}

function mapStatus(txn: MercuryTransaction): Expense["status"] {
  const status = txn.status.toLowerCase();
  if (
    ["cancelled", "canceled", "failed", "reversed", "returned"].includes(status)
  )
    return "reversed";
  if (status === "pending") return "pending";
  return "posted";
}

function text(value: string | null | undefined, max = 200) {
  const trimmed = value?.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

// Turns one Mercury transaction into an expense record, or null when it is not an expense.
export function normalizeTransaction(
  txn: MercuryTransaction,
  accountId: string,
  ownAccountIds: Set<string>,
): ExpenseRecord | null {
  if (typeof txn.amount !== "number" || !Number.isFinite(txn.amount))
    return null;
  const internalTransfer =
    txn.kind === "internalTransfer" ||
    (txn.counterpartyId ? ownAccountIds.has(txn.counterpartyId) : false);
  const description = txn.bankDescription ?? "";
  let kind: Expense["kind"];
  if (txn.amount < 0) kind = internalTransfer ? "internal_transfer" : "spend";
  else if (
    txn.amount > 0 &&
    !internalTransfer &&
    (/refund/i.test(txn.kind ?? "") || /\brefund\b/i.test(description))
  )
    kind = "refund";
  else return null;
  const counterparty =
    text(txn.counterpartyNickname) ??
    text(txn.counterpartyName) ??
    text(txn.bankDescription) ??
    "Unknown";
  const mercuryCategory = text(txn.mercuryCategory, 100);
  const memo = text(txn.note, 500) ?? text(txn.externalMemo, 500);
  return {
    mercuryTransactionId: txn.id,
    mercuryAccountId: txn.accountId ?? accountId,
    postedOn: (txn.postedAt ?? txn.createdAt).slice(0, 10),
    amountCents: Math.round(Math.abs(txn.amount) * 100),
    currency: "USD",
    counterparty,
    ...(mercuryCategory ? { mercuryCategory } : {}),
    ...categorize(counterparty, mercuryCategory, kind),
    ...(memo ? { memo } : {}),
    status: mapStatus(txn),
    kind,
  };
}

function shiftDate(date: string, days: number) {
  const value = new Date(date + "T00:00:00Z");
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function syncWindowStart(start: string, cursor: string | undefined) {
  if (!cursor || !datePattern.test(cursor)) return start;
  const back = shiftDate(cursor, -LOOKBACK_DAYS);
  return back > start ? back : start;
}

async function mercuryGet<T>(path: string, key: string): Promise<T> {
  const response = await fetch(MERCURY_API + path, {
    method: "GET",
    headers: { Authorization: "Bearer " + key, Accept: "application/json" },
  });
  if (!response.ok)
    throw new ConvexError({ code: "MERCURY_HTTP", status: response.status });
  return (await response.json()) as T;
}

function sameRecord(existing: Doc<"expenses">, next: ExpenseRecord) {
  return (
    existing.mercuryAccountId === next.mercuryAccountId &&
    existing.postedOn === next.postedOn &&
    existing.amountCents === next.amountCents &&
    existing.counterparty === next.counterparty &&
    existing.mercuryCategory === next.mercuryCategory &&
    existing.memo === next.memo &&
    existing.status === next.status &&
    existing.kind === next.kind &&
    (existing.categorySource === "human" ||
      (existing.category === next.category &&
        existing.categorySource === next.categorySource))
  );
}

async function upsertOne(ctx: MutationCtx, record: ExpenseRecord, now: number) {
  const existing = await ctx.db
    .query("expenses")
    .withIndex("by_mercuryTransactionId", (q) =>
      q.eq("mercuryTransactionId", record.mercuryTransactionId),
    )
    .unique();
  if (!existing) {
    await ctx.db.insert("expenses", {
      ...record,
      recordedAt: now,
      updatedAt: now,
    });
    return "inserted" as const;
  }
  if (sameRecord(existing, record)) return "unchanged" as const;
  const keepHuman = existing.categorySource === "human";
  await ctx.db.patch(existing._id, {
    mercuryAccountId: record.mercuryAccountId,
    postedOn: record.postedOn,
    amountCents: record.amountCents,
    counterparty: record.counterparty,
    mercuryCategory: record.mercuryCategory,
    memo: record.memo,
    status: record.status,
    kind: record.kind,
    ...(keepHuman
      ? {}
      : { category: record.category, categorySource: record.categorySource }),
    updatedAt: now,
  });
  return "updated" as const;
}

const upsertResult = v.object({
  inserted: v.number(),
  updated: v.number(),
  unchanged: v.number(),
});

export const upsertExpenses = internalMutation({
  args: { records: v.array(expenseRecord) },
  returns: upsertResult,
  handler: async (ctx, args) => {
    const now = Date.now();
    const result = { inserted: 0, updated: 0, unchanged: 0 };
    for (const record of args.records)
      result[await upsertOne(ctx, record, now)] += 1;
    return result;
  },
});

// Human category overrides (e.g. copied from the Finance Tracker Transactions
// tab). The sync never overwrites categorySource "human".
export const setCategories = internalMutation({
  args: {
    items: v.array(
      v.object({ mercuryTransactionId: v.string(), category: v.string() }),
    ),
  },
  returns: v.object({ updated: v.number(), missing: v.array(v.string()) }),
  handler: async (ctx, args) => {
    const allowed = new Set<string>(EXPENSE_CATEGORIES);
    const missing: string[] = [];
    let updated = 0;
    for (const item of args.items) {
      if (!allowed.has(item.category))
        throw new ConvexError({
          code: "UNKNOWN_CATEGORY",
          category: item.category,
        });
      const row = await ctx.db
        .query("expenses")
        .withIndex("by_mercuryTransactionId", (q) =>
          q.eq("mercuryTransactionId", item.mercuryTransactionId),
        )
        .unique();
      if (!row) {
        missing.push(item.mercuryTransactionId);
        continue;
      }
      if (row.category === item.category && row.categorySource === "human")
        continue;
      await ctx.db.patch(row._id, {
        category: item.category,
        categorySource: "human",
        updatedAt: Date.now(),
      });
      updated += 1;
    }
    return { updated, missing };
  },
});

export const syncCursor = internalQuery({
  args: {},
  returns: v.union(v.string(), v.null()),
  handler: async (ctx) => {
    const state = await ctx.db
      .query("syncState")
      .withIndex("by_key", (q) => q.eq("key", SYNC_KEY))
      .unique();
    return state?.cursor ?? null;
  },
});

export const finishSync = internalMutation({
  args: { cursor: v.optional(v.string()), result: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const state = await ctx.db
      .query("syncState")
      .withIndex("by_key", (q) => q.eq("key", SYNC_KEY))
      .unique();
    const cursor =
      args.cursor && (!state?.cursor || args.cursor > state.cursor)
        ? args.cursor
        : state?.cursor;
    const fields = {
      ...(cursor ? { cursor } : {}),
      lastRunAt: Date.now(),
      lastResult: args.result,
    };
    if (state) await ctx.db.patch(state._id, fields);
    else await ctx.db.insert("syncState", { key: SYNC_KEY, ...fields });
    return null;
  },
});

const syncResult = v.object({
  status: v.string(),
  from: v.optional(v.string()),
  accounts: v.optional(v.number()),
  seen: v.optional(v.number()),
  inserted: v.optional(v.number()),
  updated: v.optional(v.number()),
  unchanged: v.optional(v.number()),
});

// Backfill and once-daily reconcile. Read-only against Mercury (GET only).
export const syncFromMercury = internalAction({
  args: {},
  returns: syncResult,
  handler: async (ctx): Promise<SyncResult> => {
    const start = env.EXPENSES_SYNC_START;
    if (!start || !datePattern.test(start)) {
      console.log("expenses sync: start date not set");
      return { status: "start date not set" };
    }
    const key = env.MERCURY_API_KEY;
    if (!key) {
      console.log("expenses sync: MERCURY_API_KEY not set");
      return { status: "mercury key not set" };
    }
    const cursor =
      (await ctx.runQuery(internal.expenses.syncCursor, {})) ?? undefined;
    const from = syncWindowStart(start, cursor);
    const { accounts } = await mercuryGet<{ accounts: MercuryAccount[] }>(
      "/accounts",
      key,
    );
    const ownIds = new Set(accounts.map((account) => account.id));
    const records: ExpenseRecord[] = [];
    let seen = 0;
    for (const account of accounts) {
      for (let offset = 0; ; offset += PAGE) {
        const page = await mercuryGet<{ transactions: MercuryTransaction[] }>(
          "/account/" +
            encodeURIComponent(account.id) +
            "/transactions?start=" +
            from +
            "&limit=" +
            PAGE +
            "&offset=" +
            offset,
          key,
        );
        const rows = page.transactions ?? [];
        seen += rows.length;
        for (const txn of rows) {
          const record = normalizeTransaction(txn, account.id, ownIds);
          if (record && record.postedOn >= start) records.push(record);
        }
        if (rows.length < PAGE) break;
        if (offset > LIMIT * 10)
          throw new ConvexError({ code: "TOO_MANY_PAGES" });
      }
    }
    const totals = { inserted: 0, updated: 0, unchanged: 0 };
    for (let i = 0; i < records.length; i += UPSERT_BATCH) {
      const part: UpsertCounts = await ctx.runMutation(
        internal.expenses.upsertExpenses,
        {
          records: records.slice(i, i + UPSERT_BATCH),
        },
      );
      totals.inserted += part.inserted;
      totals.updated += part.updated;
      totals.unchanged += part.unchanged;
    }
    const newest = records
      .filter((record) => record.status === "posted")
      .reduce<string | undefined>(
        (max, record) =>
          !max || record.postedOn > max ? record.postedOn : max,
        undefined,
      );
    const result = {
      status: "ok",
      from,
      accounts: accounts.length,
      seen,
      ...totals,
    };
    await ctx.runMutation(internal.expenses.finishSync, {
      ...(newest ? { cursor: newest } : {}),
      result: JSON.stringify(result),
    });
    console.log("expenses sync", JSON.stringify(result));
    return result;
  },
});

// Webhook path: fetch one transaction by id (GET only) and upsert it.
export const syncOneTransaction = internalAction({
  args: { transactionId: v.string() },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    const key = env.MERCURY_API_KEY;
    if (!key) return "mercury key not set";
    const txn = await mercuryGet<MercuryTransaction>(
      "/transaction/" + encodeURIComponent(args.transactionId),
      key,
    );
    const { accounts } = await mercuryGet<{ accounts: MercuryAccount[] }>(
      "/accounts",
      key,
    );
    const ownIds = new Set(accounts.map((account) => account.id));
    const record = normalizeTransaction(
      txn,
      txn.accountId ?? "unknown",
      ownIds,
    );
    if (!record) return "not an expense";
    const start = env.EXPENSES_SYNC_START;
    if (start && datePattern.test(start) && record.postedOn < start)
      return "before start";
    const result: UpsertCounts = await ctx.runMutation(
      internal.expenses.upsertExpenses,
      {
        records: [record],
      },
    );
    return result.inserted
      ? "inserted"
      : result.updated
        ? "updated"
        : "unchanged";
  },
});

function toHex(bytes: ArrayBuffer) {
  return [...new Uint8Array(bytes)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function constantEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i += 1)
    diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

export async function mercurySignature(
  secret: string,
  timestamp: string,
  body: string,
) {
  const encoder = new TextEncoder();
  const keyData = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(
    await crypto.subtle.sign(
      "HMAC",
      keyData,
      encoder.encode(timestamp + "." + body),
    ),
  );
}

// Mercury-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of "t.body">.
export async function verifyMercurySignature(
  header: string | null,
  body: string,
  secret: string,
  nowSeconds: number,
) {
  if (!header) return false;
  let timestamp: string | undefined;
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const [name, ...rest] = part.trim().split("=");
    const value = rest.join("=");
    if (name === "t") timestamp = value;
    else if (name === "v1" && value) signatures.push(value.toLowerCase());
  }
  if (!timestamp || !/^\d+$/.test(timestamp) || signatures.length === 0)
    return false;
  if (Math.abs(nowSeconds - Number(timestamp)) > WEBHOOK_TOLERANCE_SECONDS)
    return false;
  const expected = await mercurySignature(secret, timestamp, body);
  return signatures.some((signature) => constantEqual(signature, expected));
}

export const mercuryWebhookHttp = httpAction(async (ctx, request) => {
  const secret = env.MERCURY_WEBHOOK_SECRET;
  // Before registration there is no secret yet: answer Mercury's endpoint
  // check with 200 but never read or act on the payload.
  if (!secret) return Response.json({ ok: true, configured: false });
  const body = await request.text();
  if (body.length > WEBHOOK_BODY_LIMIT)
    return new Response(null, { status: 413 });
  const ok = await verifyMercurySignature(
    request.headers.get("Mercury-Signature"),
    body,
    secret,
    Math.floor(Date.now() / 1000),
  );
  if (!ok) return new Response(null, { status: 401 });
  let event: { resourceType?: unknown; resourceId?: unknown };
  try {
    event = JSON.parse(body) as typeof event;
  } catch {
    return new Response(null, { status: 400 });
  }
  if (
    event.resourceType !== "transaction" ||
    typeof event.resourceId !== "string"
  )
    return Response.json({ ignored: true });
  await ctx.scheduler.runAfter(0, internal.expenses.syncOneTransaction, {
    transactionId: event.resourceId.slice(0, 100),
  });
  return Response.json({ queued: true });
});

// Mercury's "Verify endpoint" may probe with GET; nothing is read or written.
export const mercuryWebhookProbeHttp = httpAction(async () =>
  Response.json({ ok: true }),
);

async function loadExpenses(ctx: Reader) {
  const rows = await ctx.db
    .query("expenses")
    .withIndex("by_postedOn")
    .take(LIMIT + 1);
  if (rows.length > LIMIT) throw new ConvexError({ code: "LIST_TOO_LARGE" });
  return rows;
}

// Money passed on to The Inside View is not burn (Finance Tracker "Burn & runway" rule).
export const PASS_THROUGH_CATEGORY: Category = "P4 Fiscal sponsorship – TIV";

// Spend counts toward burn; refunds reduce it; internal transfers, pass-through
// and reversed items never count.
export function burnCents(expense: Doc<"expenses">) {
  if (
    expense.status === "reversed" ||
    expense.kind === "internal_transfer" ||
    expense.category === PASS_THROUGH_CATEGORY
  )
    return 0;
  return expense.kind === "refund" ? -expense.amountCents : expense.amountCents;
}

const bucket = v.object({
  key: v.string(),
  count: v.number(),
  burn: v.number(),
});

export const totals = internalQuery({
  args: {},
  returns: v.object({
    burn: v.number(),
    count: v.number(),
    byMonth: v.array(bucket),
    byCategory: v.array(bucket),
    byKind: v.array(bucket),
  }),
  handler: async (ctx) => {
    const rows = await loadExpenses(ctx);
    const group = (keyOf: (row: Doc<"expenses">) => string, all = false) => {
      const map = new Map<string, { count: number; cents: number }>();
      for (const row of rows) {
        if (!all && burnCents(row) === 0 && row.kind !== "refund") continue;
        const key = keyOf(row);
        const item = map.get(key) ?? { count: 0, cents: 0 };
        item.count += 1;
        item.cents += burnCents(row);
        map.set(key, item);
      }
      return [...map.entries()]
        .sort(([left], [right]) => (left < right ? -1 : 1))
        .map(([key, item]) => ({
          key,
          count: item.count,
          burn: item.cents / 100,
        }));
    };
    return {
      burn: rows.reduce((sum, row) => sum + burnCents(row), 0) / 100,
      count: rows.length,
      byMonth: group((row) => row.postedOn.slice(0, 7)),
      byCategory: group((row) => row.category),
      byKind: group((row) => row.kind + ":" + row.status, true),
    };
  },
});

const sheetRow = v.object({
  expense_id: v.string(),
  date: v.string(),
  month: v.string(),
  account: v.string(),
  counterparty: v.string(),
  amount: v.number(),
  burn: v.number(),
  currency: v.string(),
  category: v.string(),
  category_source: v.string(),
  mercury_category: v.string(),
  kind: v.string(),
  status: v.string(),
  recurring: v.union(v.literal("Yes"), v.literal("No")),
  project: v.string(),
  memo: v.string(),
});

export const sheetRows = internalQuery({
  args: {},
  returns: v.array(sheetRow),
  handler: async (ctx) => {
    const rows = await loadExpenses(ctx);
    return rows.map((row) => ({
      expense_id: row.mercuryTransactionId,
      date: row.postedOn,
      month: row.postedOn.slice(0, 7),
      account: "••" + row.mercuryAccountId.slice(-4),
      counterparty: row.counterparty,
      amount: row.amountCents / 100,
      burn: burnCents(row) / 100,
      currency: row.currency,
      category: row.category,
      category_source: row.categorySource,
      mercury_category: row.mercuryCategory ?? "",
      kind: row.kind,
      status: row.status,
      recurring: row.recurring === true ? ("Yes" as const) : ("No" as const),
      project: row.project ?? "",
      memo: row.memo ?? "",
    }));
  },
});

export const SHEET_COLUMNS = [
  "expense_id",
  "date",
  "month",
  "account",
  "counterparty",
  "amount",
  "burn",
  "currency",
  "category",
  "category_source",
  "mercury_category",
  "kind",
  "status",
  "recurring",
  "project",
  "memo",
] as const;

async function sameSecret(given: string | null, expected: string) {
  if (!given) return false;
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(given)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  return constantEqual(toHex(left), toHex(right));
}

export async function authorized(request: Request) {
  const secret = env.GIFT_TOTALS_SECRET;
  if (!secret) return 404;
  const header = request.headers.get("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  return (await sameSecret(token, secret)) ? 200 : 401;
}

const noStore = { headers: { "Cache-Control": "private, no-store" } };

export const expenseTotalsHttp = httpAction(async (ctx, request) => {
  const status = await authorized(request);
  if (status !== 200) return new Response(null, { status });
  const url = new URL(request.url);
  if (url.searchParams.get("view") === "rows") {
    const rows: SheetRow[] = await ctx.runQuery(
      internal.expenses.sheetRows,
      {},
    );
    return Response.json(
      rows.map((row) => {
        const ordered: Record<string, string | number> = {};
        for (const column of SHEET_COLUMNS) ordered[column] = row[column];
        return ordered;
      }),
      noStore,
    );
  }
  return Response.json(
    await ctx.runQuery(internal.expenses.totals, {}),
    noStore,
  );
});
