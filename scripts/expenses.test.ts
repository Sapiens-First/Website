import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { internal } from "@/convex/_generated/api";
import {
  categorize,
  mercurySignature,
  normalizeTransaction,
  syncWindowStart,
  verifyMercurySignature,
  type MercuryTransaction,
} from "@/convex/expenses";
import { backend } from "./fakes";

vi.mock("@convex-dev/auth/server", async (importOriginal) =>
  (await import("./fakes")).convexAuthServer(importOriginal),
);

type Backend = ReturnType<typeof backend>;

const CHECKING = "acct-checking-fake";
const SAVINGS = "acct-savings-fake";

function txn(
  fields: Partial<MercuryTransaction> & { id: string },
): MercuryTransaction {
  return {
    amount: -10,
    status: "sent",
    kind: "other",
    createdAt: "2026-02-01T10:00:00Z",
    postedAt: "2026-02-01T12:00:00Z",
    counterpartyName: "Fake Vendor LLC",
    ...fields,
  };
}

let t: Backend;
let ledger: Record<string, MercuryTransaction[]>;
let requests: string[];

function useLedger() {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      requests.push((init.method ?? "GET") + " " + url);
      expect(init.method ?? "GET").toBe("GET");
      const path = url.replace("https://api.mercury.com/api/v1", "");
      if (path === "/accounts")
        return Response.json({ accounts: [{ id: CHECKING }, { id: SAVINGS }] });
      const one = /^\/transaction\/(.+)$/.exec(path);
      if (one) {
        const found = Object.values(ledger)
          .flat()
          .find((item) => item.id === decodeURIComponent(one[1]));
        return found
          ? Response.json(found)
          : new Response(null, { status: 404 });
      }
      const list = /^\/account\/([^/]+)\/transactions\?(.*)$/.exec(path);
      if (list) {
        const params = new URLSearchParams(list[2]);
        const offset = Number(params.get("offset") ?? 0);
        const rows = (ledger[decodeURIComponent(list[1])] ?? []).slice(offset);
        return Response.json({ total: rows.length, transactions: rows });
      }
      return new Response(null, { status: 500 });
    }),
  );
}

function expenses() {
  return t.run((ctx) => ctx.db.query("expenses").collect());
}

async function byId(id: string) {
  const row = (await expenses()).find(
    (item) => item.mercuryTransactionId === id,
  );
  expect(row).toBeDefined();
  return row!;
}

beforeEach(() => {
  requests = [];
  ledger = {
    [CHECKING]: [
      txn({ id: "t-xai", counterpartyName: "xAI", amount: -30 }),
      txn({
        id: "t-pending",
        counterpartyName: "Print Shop",
        amount: -45.5,
        status: "pending",
        postedAt: null,
        mercuryCategory: "Advertising",
      }),
      txn({
        id: "t-move",
        kind: "internalTransfer",
        counterpartyId: SAVINGS,
        amount: -500,
      }),
      txn({ id: "t-gift", amount: 100, counterpartyName: "Zeffy" }),
      txn({
        id: "t-refund",
        amount: 12,
        bankDescription: "REFUND Fake Vendor",
        counterpartyName: "Fake Vendor LLC",
      }),
      txn({ id: "t-old", amount: -9, postedAt: "2025-12-20T00:00:00Z" }),
    ],
    [SAVINGS]: [
      txn({
        id: "t-move-in",
        kind: "internalTransfer",
        counterpartyId: CHECKING,
        amount: 500,
      }),
    ],
  };
  useLedger();
  t = backend();
  process.env.MERCURY_API_KEY = "fake-key";
  process.env.EXPENSES_SYNC_START = "2026-01-01";
});

afterEach(() => {
  delete process.env.MERCURY_API_KEY;
  delete process.env.EXPENSES_SYNC_START;
  delete process.env.MERCURY_WEBHOOK_SECRET;
  delete process.env.GIFT_TOTALS_SECRET;
  vi.unstubAllGlobals();
});

describe("expenses from Mercury", () => {
  it("categorizes with rules, then Mercury's category, else Uncategorized", () => {
    expect(categorize("The Inside View, Inc.", undefined, "spend")).toEqual({
      category: "P4 Fiscal sponsorship – TIV",
      categorySource: "rule",
    });
    expect(categorize("Someone", "Software", "spend")).toEqual({
      category: "P0 General operations",
      categorySource: "mercury",
    });
    expect(categorize("Someone", "Restaurants", "spend")).toEqual({
      category: "Uncategorized",
      categorySource: "unset",
    });
    expect(categorize("Anyone", undefined, "internal_transfer").category).toBe(
      "Internal transfer",
    );
    expect(
      normalizeTransaction(txn({ id: "x", amount: 5 }), CHECKING, new Set()),
    ).toBeNull();
    expect(syncWindowStart("2026-01-01", undefined)).toBe("2026-01-01");
    expect(syncWindowStart("2026-01-01", "2026-03-10")).toBe("2026-03-03");
    expect(syncWindowStart("2026-01-01", "2026-01-03")).toBe("2026-01-01");
  });

  it("does nothing while the start date is unset", async () => {
    delete process.env.EXPENSES_SYNC_START;
    const result = await t.action(internal.expenses.syncFromMercury, {});
    expect(result.status).toBe("start date not set");
    expect(requests).toEqual([]);
    expect(await expenses()).toEqual([]);
  });

  it("syncs debits once, then updates pending, reversals and keeps human categories", async () => {
    const first = await t.action(internal.expenses.syncFromMercury, {});
    expect(first).toMatchObject({ status: "ok", inserted: 4, updated: 0 });
    expect(requests.every((line) => line.startsWith("GET "))).toBe(true);
    expect(requests.some((line) => line.includes("start=2026-01-01"))).toBe(
      true,
    );
    const rows = await expenses();
    expect(rows.map((row) => row.mercuryTransactionId).sort()).toEqual([
      "t-move",
      "t-pending",
      "t-refund",
      "t-xai",
    ]);
    expect(await byId("t-move")).toMatchObject({
      kind: "internal_transfer",
      category: "Internal transfer",
    });
    expect(await byId("t-refund")).toMatchObject({
      kind: "refund",
      amountCents: 1200,
    });
    expect(await byId("t-pending")).toMatchObject({
      status: "pending",
      amountCents: 4550,
      category: "P3 Campaigns & public education",
      categorySource: "mercury",
    });
    expect(await byId("t-xai")).toMatchObject({
      category: "P0 General operations",
      categorySource: "rule",
    });

    const rerun = await t.action(internal.expenses.syncFromMercury, {});
    expect(rerun).toMatchObject({ inserted: 0, updated: 0, unchanged: 4 });

    const xai = await byId("t-xai");
    await t.run((ctx) =>
      ctx.db.patch(xai._id, {
        category: "P2 Members & volunteers",
        categorySource: "human",
      }),
    );
    ledger[CHECKING] = ledger[CHECKING].map((item) => {
      if (item.id === "t-pending")
        return { ...item, status: "sent", postedAt: "2026-02-03T09:00:00Z" };
      if (item.id === "t-xai")
        return { ...item, status: "cancelled", mercuryCategory: "Software" };
      return item;
    });
    const third = await t.action(internal.expenses.syncFromMercury, {});
    expect(third).toMatchObject({ inserted: 0, updated: 2 });
    expect(await byId("t-pending")).toMatchObject({
      status: "posted",
      postedOn: "2026-02-03",
    });
    expect(await byId("t-xai")).toMatchObject({
      status: "reversed",
      category: "P2 Members & volunteers",
      categorySource: "human",
    });
    expect(await expenses()).toHaveLength(4);
  });

  it("serves totals, rows and the notifs feed behind the totals secret", async () => {
    await t.action(internal.expenses.syncFromMercury, {});
    const closed = await t.fetch("/expense-totals");
    expect(closed.status).toBe(404);
    process.env.GIFT_TOTALS_SECRET = "test-secret";
    expect((await t.fetch("/expense-totals")).status).toBe(401);
    expect((await t.fetch("/notifs-feed?since=0")).status).toBe(401);
    const auth = { headers: { Authorization: "Bearer test-secret" } };
    const totals = await (await t.fetch("/expense-totals", auth)).json();
    expect(totals.burn).toBeCloseTo(30 + 45.5 - 12);
    expect(totals.count).toBe(4);
    const rows = await (
      await t.fetch("/expense-totals?view=rows", auth)
    ).json();
    expect(rows).toHaveLength(4);
    expect(Object.keys(rows[0])[0]).toBe("expense_id");

    await t.run((ctx) =>
      ctx.db.insert("gifts", {
        amountCents: 2500,
        currency: "USD",
        receivedOn: "2026-02-02",
        channel: "zeffy",
        fund: "general",
        stage: "banked",
        type: "individual_donation",
        feeCents: 0,
        netCents: 2500,
        mercuryMatched: false,
        source: "zeffy",
        externalId: "fake-gift",
        recordedAt: Date.now(),
      }),
    );
    expect((await t.fetch("/notifs-feed", auth)).status).toBe(400);
    const feed = await (await t.fetch("/notifs-feed?since=0", auth)).json();
    const lines = feed.items.map((item: { line: string }) => item.line);
    expect(lines).toContain("💸 Expense: xAI $30.00");
    expect(lines).toContain("💸 Expense: Print Shop $45.50 (pending)");
    expect(lines.some((line: string) => line.includes("from Anonymous"))).toBe(
      true,
    );
    expect(lines.some((line: string) => line.includes("$500.00"))).toBe(false);
    const later = await (
      await t.fetch("/notifs-feed?since=" + feed.now, auth)
    ).json();
    expect(later.items).toEqual([]);
  });
});

describe("human categories", () => {
  it("sets human categories, keeps them on sync, and leaves pass-through out of burn", async () => {
    await t.action(internal.expenses.syncFromMercury, {});
    const result = await t.mutation(internal.expenses.setCategories, {
      items: [
        {
          mercuryTransactionId: "t-xai",
          category: "P4 Fiscal sponsorship – TIV",
        },
        { mercuryTransactionId: "t-none", category: "P0 General operations" },
      ],
    });
    expect(result).toEqual({ updated: 1, missing: ["t-none"] });
    await expect(
      t.mutation(internal.expenses.setCategories, {
        items: [{ mercuryTransactionId: "t-xai", category: "Made up" }],
      }),
    ).rejects.toThrow();
    const rerun = await t.action(internal.expenses.syncFromMercury, {});
    expect(rerun).toMatchObject({ inserted: 0, updated: 0 });
    expect(await byId("t-xai")).toMatchObject({
      category: "P4 Fiscal sponsorship – TIV",
      categorySource: "human",
    });
    const totals = await t.query(internal.expenses.totals, {});
    expect(totals.burn).toBeCloseTo(45.5 - 12);
  });
});

describe("Mercury webhook", () => {
  const secret = "whsec-fake";

  async function signed(body: string, at = Math.floor(Date.now() / 1000)) {
    return (
      "t=" + at + ",v1=" + (await mercurySignature(secret, String(at), body))
    );
  }

  it("verifies Mercury's signature format", async () => {
    const body = '{"resourceType":"transaction","resourceId":"t-xai"}';
    const now = 1767225600;
    const header = await signed(body, now);
    expect(await verifyMercurySignature(header, body, secret, now)).toBe(true);
    expect(await verifyMercurySignature(header, body + " ", secret, now)).toBe(
      false,
    );
    expect(await verifyMercurySignature(header, body, "other", now)).toBe(
      false,
    );
    expect(await verifyMercurySignature(header, body, secret, now + 301)).toBe(
      false,
    );
    expect(await verifyMercurySignature(null, body, secret, now)).toBe(false);
    expect(await verifyMercurySignature("v1=abc", body, secret, now)).toBe(
      false,
    );
  });

  it("stays off without a secret, rejects bad signatures, and upserts the transaction", async () => {
    vi.useFakeTimers();
    try {
      const body = JSON.stringify({
        id: "evt-1",
        resourceType: "transaction",
        resourceId: "t-xai",
        operationType: "create",
      });
      const off = await t.fetch("/mercury-webhook", { method: "POST", body });
      // No secret yet: 200 for Mercury's endpoint check, payload ignored.
      expect(off.status).toBe(200);
      expect(await off.json()).toEqual({ ok: true, configured: false });
      const probe = await t.fetch("/mercury-webhook", { method: "GET" });
      expect(probe.status).toBe(200);
      process.env.MERCURY_WEBHOOK_SECRET = secret;
      const unsigned = await t.fetch("/mercury-webhook", {
        method: "POST",
        body,
      });
      expect(unsigned.status).toBe(401);
      const forged = await t.fetch("/mercury-webhook", {
        method: "POST",
        body,
        headers: { "Mercury-Signature": "t=1,v1=00" },
      });
      expect(forged.status).toBe(401);
      const ok = await t.fetch("/mercury-webhook", {
        method: "POST",
        body,
        headers: { "Mercury-Signature": await signed(body) },
      });
      expect(ok.status).toBe(200);
      expect(await ok.json()).toEqual({ queued: true });
      await t.finishAllScheduledFunctions(vi.runAllTimers);
      expect(await byId("t-xai")).toMatchObject({
        amountCents: 3000,
        status: "posted",
      });
      const other = JSON.stringify({
        resourceType: "checkingAccount",
        resourceId: "x",
      });
      const ignored = await t.fetch("/mercury-webhook", {
        method: "POST",
        body: other,
        headers: { "Mercury-Signature": await signed(other) },
      });
      expect(await ignored.json()).toEqual({ ignored: true });
    } finally {
      vi.useRealTimers();
    }
  });
});
