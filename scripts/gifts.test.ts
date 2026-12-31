import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FunctionArgs } from "convex/server";
import { internal } from "@/convex/_generated/api";
import { feeFor, parseZeffyNotification } from "@/convex/gifts";
import { backend } from "./fakes";

type ImportRows = FunctionArgs<typeof internal.gifts.importGifts>["rows"];

vi.mock("@convex-dev/auth/server", async (importOriginal) =>
  (await import("./fakes")).convexAuthServer(importOriginal),
);

type Backend = ReturnType<typeof backend>;

let t: Backend;

beforeEach(() => {
  t = backend();
});

afterEach(() => {
  delete process.env.GIFT_TOTALS_SECRET;
  delete process.env.GIFT_DONOR_REF_SALT;
  delete process.env.ZEFFY_INGEST_SECRET;
});

function gifts() {
  return t.run((ctx) => ctx.db.query("gifts").collect());
}

function friends() {
  return t.run((ctx) => ctx.db.query("friendsOfTheMovement").collect());
}

async function scheduled() {
  return t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect());
}

function giftRow(
  fields: Record<string, unknown> & {
    channel: string;
    mercuryMatched?: boolean;
    stage?: string;
    type?: string;
  },
) {
  return {
    stage: fields.mercuryMatched ? "banked" : "committed",
    type: fields.channel === "grant" ? "grant" : "individual_donation",
    ...fields,
  };
}

async function importAll(rows: ImportRows, batchId: string, dryRun: boolean) {
  const totals = { inserted: 0, unchanged: 0, skipped: 0 };
  let cursor: string | null = null;
  for (let page = 0; page < 20; page += 1) {
    const result: {
      inserted: number;
      unchanged: number;
      skipped: number;
      continueCursor: string;
      isDone: boolean;
    } = await t.mutation(internal.gifts.importGifts, {
      rows,
      batchId,
      dryRun,
      cursor,
    });
    totals.inserted += result.inserted;
    totals.unchanged += result.unchanged;
    totals.skipped += result.skipped;
    cursor = result.continueCursor;
    if (result.isDone) return totals;
  }
  throw new Error("import did not finish");
}

const zeffyGeneral = `You received a new donation
Donor: Ada Example
Email: ada@example.org
Amount: $100.00 USD
Campaign: Support Sapiens First
Payment ID: pay_fake_100
Date: 2026-12-15`;

const zeffyInsideView = `You received a new donation
Donor: Bea Example
Email: bea@example.org
Amount: $100.00
Campaign: The Inside View
Payment ID: pay_fake_tiv
Date: 2026-12-16`;

const zeffyAnonymous = `You received a new donation
Donor: Anonymous
Amount: $25.00
Campaign: Support Sapiens First
Payment ID: pay_fake_anon
Date: 2026-12-17`;

describe("gifts ledger", () => {
  it("keeps functions internal and computes the fee rule", () => {
    const source = readFileSync("convex/gifts.ts", "utf8");
    expect(source).toContain('withIndex("by_source_externalId"');
    expect(source).toContain('withIndex("by_importBatchId"');
    expect(source).not.toContain("scheduler");
    const found = [
      ...source.matchAll(
        /export const (\w+) = (internalQuery|internalMutation|query|mutation|httpAction)\(/g,
      ),
    ].map((match) => [match[1], match[2]]);
    expect(
      found
        .filter(
          ([name]) => name !== "giftTotalsHttp" && name !== "zeffyGiftHttp",
        )
        .every(([, kind]) => kind?.startsWith("internal")),
    ).toBe(true);
    expect(feeFor(10000, { feeBps: 0, minFeeCents: 0 })).toBe(0);
    expect(feeFor(10000, { feeBps: 500, minFeeCents: 5000 })).toBe(5000);
    expect(feeFor(200000, { feeBps: 500, minFeeCents: 5000 })).toBe(10000);
    expect(feeFor(3000, { feeBps: 500, minFeeCents: 5000 })).toBe(3000);
    expect(feeFor(100000, { feeBps: 500, minFeeCents: 5000 })).toBe(5000);
  });

  it("parses fake Zeffy notices and records gifts once", async () => {
    expect(parseZeffyNotification(zeffyGeneral, "msg-fake-1")).toMatchObject({
      email: "ada@example.org",
      amountCents: 10000,
      fund: "sapiens_first_general",
      paymentId: "pay_fake_100",
    });
    expect(
      parseZeffyNotification(
        JSON.stringify({
          email: "cam@example.org",
          amount: "50.00",
          paymentId: "pay_fake_json",
          date: "2026-12-18",
          campaign: "The Inside View",
        }),
      ),
    ).toMatchObject({
      amountCents: 5000,
      fund: "the_inside_view",
    });
    expect(
      await t.mutation(internal.gifts.recordZeffyNotification, {
        notification: zeffyGeneral,
        messageId: "msg-fake-1",
      }),
    ).toEqual({ friend: "inserted", gift: "inserted" });
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        notification: zeffyGeneral,
        messageId: "msg-fake-1",
      }),
    ).toBe("unchanged");
    expect(await gifts()).toHaveLength(1);
    expect((await gifts())[0]).toMatchObject({
      amountCents: 10000,
      feeCents: 0,
      netCents: 10000,
      channel: "zeffy",
      fund: "sapiens_first_general",
      source: "zeffy",
      externalId: "pay_fake_100",
      stage: "received",
      type: "individual_donation",
    });
    expect(
      await t.mutation(internal.gifts.recordZeffyNotification, {
        notification: zeffyInsideView,
        messageId: "msg-fake-2",
      }),
    ).toEqual({ friend: "inserted", gift: "inserted" });
    expect(
      (await gifts()).find((row) => row.externalId === "pay_fake_tiv"),
    ).toMatchObject({
      feeCents: 5000,
      netCents: 5000,
      fund: "the_inside_view",
    });
    expect(await friends()).toHaveLength(2);
    expect(await scheduled()).toHaveLength(0);
  });

  it("records anonymous gifts with no identity stored", async () => {
    expect(
      await t.mutation(internal.gifts.recordZeffyNotification, {
        notification: zeffyAnonymous,
        messageId: "msg-fake-anon",
      }),
    ).toEqual({ friend: "anonymous", gift: "inserted" });
    const row = (await gifts())[0];
    expect(row).toMatchObject({
      amountCents: 2500,
      feeCents: 0,
      externalId: "pay_fake_anon",
    });
    expect(row?.friendId).toBeUndefined();
    expect(row?.supporterId).toBeUndefined();
    expect(await friends()).toHaveLength(0);
    expect(
      await importAll(
        [
          giftRow({
            amountCents: 4000,
            receivedOn: "2026-12-19",
            channel: "check",
            fund: "sapiens_first_general",
            source: "manual",
            externalId: "check-fake-1",
            anonymous: true,
            friendEmail: "dee@example.org",
          }),
        ],
        "batch-anon",
        false,
      ),
    ).toEqual({ inserted: 1, unchanged: 0, skipped: 0 });
    const imported = (await gifts()).find(
      (item) => item.externalId === "check-fake-1",
    );
    expect(imported?.friendId).toBeUndefined();
    expect(imported?.supporterId).toBeUndefined();
  });

  it("imports Lightcone grants to The Inside View and honors a fee override", async () => {
    const rows: ImportRows = [
      giftRow({
        amountCents: 100000,
        currency: "USD",
        receivedOn: "2026-11-02",
        channel: "grant",
        fund: "the_inside_view",
        source: "lightcone",
        externalId: "lc-fake-1",
        notes: "Lightcone grant passed through to The Inside View",
      }),
      giftRow({
        amountCents: 100000,
        receivedOn: "2026-11-03",
        channel: "grant",
        fund: "the_inside_view",
        source: "lightcone",
        externalId: "lc-fake-2",
        feeCents: 2500,
      }),
      giftRow({
        amountCents: 5000,
        receivedOn: "2026-11-04",
        channel: "zeffy",
        fund: "sapiens_first_general",
        source: "zeffy",
        externalId: "pay_fake_general",
      }),
    ];
    expect(await importAll(rows, "batch-dry", true)).toEqual({
      inserted: 3,
      unchanged: 0,
      skipped: 0,
    });
    expect(await gifts()).toHaveLength(0);
    expect(await importAll(rows, "batch-grants", false)).toEqual({
      inserted: 3,
      unchanged: 0,
      skipped: 0,
    });
    expect(await importAll(rows, "batch-grants", false)).toEqual({
      inserted: 0,
      unchanged: 3,
      skipped: 0,
    });
    expect(
      (await gifts()).find((row) => row.externalId === "lc-fake-1"),
    ).toMatchObject({
      channel: "grant",
      fund: "the_inside_view",
      feeCents: 5000,
      netCents: 95000,
      importBatchId: "batch-grants",
    });
    expect(
      (await gifts()).find((row) => row.externalId === "lc-fake-2"),
    ).toMatchObject({
      feeCents: 2500,
      netCents: 97500,
    });
    expect(
      (await gifts()).find((row) => row.externalId === "pay_fake_general"),
    ).toMatchObject({
      feeCents: 0,
      netCents: 5000,
      fund: "sapiens_first_general",
    });
  });

  it("undoes only gifts from that batch", async () => {
    await importAll(
      [
        giftRow({
          amountCents: 2000,
          receivedOn: "2026-10-01",
          channel: "other",
          fund: "sapiens_first_general",
          source: "manual",
          externalId: "keep-fake-1",
        }),
      ],
      "batch-keep",
      false,
    );
    await importAll(
      [
        giftRow({
          amountCents: 3000,
          receivedOn: "2026-10-02",
          channel: "wire_ach",
          fund: "sapiens_first_general",
          source: "manual",
          externalId: "undo-fake-1",
        }),
      ],
      "batch-undo",
      false,
    );
    expect(
      await t.mutation(internal.gifts.undoImport, {
        batchId: "batch-undo",
        dryRun: true,
      }),
    ).toEqual({ deleted: 1 });
    expect(await gifts()).toHaveLength(2);
    expect(
      await t.mutation(internal.gifts.undoImport, {
        batchId: "batch-undo",
        dryRun: false,
      }),
    ).toEqual({ deleted: 1 });
    expect((await gifts()).map((row) => row.externalId)).toEqual([
      "keep-fake-1",
    ]);
  });

  it("returns totals by fund and month with no donor identities", async () => {
    await t.mutation(internal.friendsOfTheMovement.add, {
      email: "ada@example.org",
      source: "zeffy",
    });
    await importAll(
      [
        giftRow({
          amountCents: 10000,
          receivedOn: "2026-12-15",
          channel: "zeffy",
          fund: "sapiens_first_general",
          source: "zeffy",
          externalId: "pay_fake_tot_1",
          friendEmail: "ada@example.org",
          mercuryMatched: true,
        }),
        giftRow({
          amountCents: 100000,
          receivedOn: "2026-12-20",
          channel: "grant",
          fund: "the_inside_view",
          source: "lightcone",
          externalId: "lc-fake-tot",
        }),
        giftRow({
          amountCents: 5000,
          receivedOn: "2026-12-20",
          channel: "grant",
          fund: "sapiens_first_general",
          source: "lightcone",
          externalId: "lc-fake-tot-fee",
          type: "fiscal_sponsorship_fee",
          parentSource: "lightcone",
          parentExternalId: "lc-fake-tot",
        }),
        giftRow({
          amountCents: 4000,
          receivedOn: "2026-11-01",
          channel: "daf",
          fund: "sapiens_first_general",
          source: "manual",
          externalId: "daf-fake-1",
        }),
      ],
      "batch-tot",
      false,
    );
    const fee = (await gifts()).find(
      (row) => row.externalId === "lc-fake-tot-fee",
    );
    const parent = (await gifts()).find(
      (row) => row.externalId === "lc-fake-tot",
    );
    expect(fee?.parentGiftId).toBe(parent?._id);
    expect(parent).toMatchObject({ feeCents: 5000, netCents: 95000 });
    const result = await t.query(internal.gifts.totals, {});
    expect(result.byFund).toEqual([
      {
        fund: "sapiens_first_general",
        grossCents: 14000,
        feeCents: 0,
        netCents: 14000,
        count: 2,
        matchedCount: 1,
        unmatchedCount: 1,
        matchedGrossCents: 10000,
        unmatchedGrossCents: 4000,
      },
      {
        fund: "the_inside_view",
        grossCents: 100000,
        feeCents: 5000,
        netCents: 95000,
        count: 1,
        matchedCount: 0,
        unmatchedCount: 1,
        matchedGrossCents: 0,
        unmatchedGrossCents: 100000,
      },
    ]);
    expect(result.byMonth).toEqual([
      {
        month: "2026-11",
        grossCents: 4000,
        feeCents: 0,
        netCents: 4000,
        count: 1,
        matchedCount: 0,
        unmatchedCount: 1,
        matchedGrossCents: 0,
        unmatchedGrossCents: 4000,
      },
      {
        month: "2026-12",
        grossCents: 110000,
        feeCents: 5000,
        netCents: 105000,
        count: 2,
        matchedCount: 1,
        unmatchedCount: 1,
        matchedGrossCents: 10000,
        unmatchedGrossCents: 100000,
      },
    ]);
    expect(result.byStage.map((row) => row.stage)).toEqual([
      "banked",
      "committed",
    ]);
    expect(result.byType.map((row) => row.type)).toEqual([
      "grant",
      "individual_donation",
    ]);
    expect(result.groups).toHaveLength(3);
    expect(JSON.stringify(result)).not.toContain("ada@example.org");
    expect(JSON.stringify(result)).not.toContain("friendId");
    expect(JSON.stringify(result)).not.toContain("fiscal_sponsorship_fee");
  });

  it("logs a Zeffy gift as received and banks it after a Mercury match", async () => {
    await t.mutation(internal.gifts.recordZeffyNotification, {
      notification: zeffyGeneral,
      messageId: "msg-fake-stage",
    });
    expect((await gifts())[0]).toMatchObject({
      stage: "received",
      mercuryMatched: false,
    });
    expect(
      await t.mutation(internal.gifts.matchMercury, {
        source: "zeffy",
        externalId: "pay_fake_100",
        mercuryTransactionId: "merc-fake-1",
      }),
    ).toBe("updated");
    expect((await gifts())[0]).toMatchObject({
      stage: "banked",
      mercuryMatched: true,
      mercuryTransactionId: "merc-fake-1",
    });
  });

  it("keeps the sheet totals endpoint off until the secret is set", async () => {
    const closed = await t.fetch("/gift-totals");
    expect(closed.status).toBe(404);
    process.env.GIFT_TOTALS_SECRET = "test-gift-totals-secret";
    const denied = await t.fetch("/gift-totals");
    expect(denied.status).toBe(401);
    const allowed = await t.fetch("/gift-totals", {
      headers: { Authorization: "Bearer test-gift-totals-secret" },
    });
    expect(allowed.status).toBe(200);
    expect(await allowed.json()).toEqual({
      byStage: [],
      byType: [],
      byFund: [],
      byMonth: [],
      groups: [],
    });
    const rows = await t.fetch(
      "/gift-totals?view=rows&excludeSources=lightcone",
      {
        headers: { Authorization: "Bearer test-gift-totals-secret" },
      },
    );
    expect(rows.status).toBe(200);
    expect(await rows.json()).toEqual([]);
    const named = await t.fetch("/gift-totals?view=rows&includeNames=1", {
      headers: { Authorization: "Bearer test-gift-totals-secret" },
    });
    expect(named.status).toBe(200);
    expect(await named.json()).toEqual([]);
  });

  it("returns anonymous sheet rows and can exclude sources", async () => {
    await t.mutation(internal.friendsOfTheMovement.add, {
      email: "ada@example.org",
      name: "Ada Example",
      source: "zeffy",
    });
    await importAll(
      [
        giftRow({
          amountCents: 10000,
          receivedOn: "2026-12-02",
          channel: "zeffy",
          fund: "sapiens_first_general",
          source: "zeffy",
          externalId: "pay_fake_sheet_1",
          friendEmail: "ada@example.org",
          recurring: true,
          project: "Year-end drive",
          notes: "December gift",
        }),
        giftRow({
          amountCents: 5000,
          receivedOn: "2026-12-03",
          channel: "zeffy",
          fund: "sapiens_first_general",
          source: "zeffy",
          externalId: "pay_fake_sheet_2",
          friendEmail: "ada@example.org",
        }),
        giftRow({
          amountCents: 2500,
          receivedOn: "2026-12-04",
          channel: "check",
          fund: "the_inside_view",
          source: "manual",
          externalId: "check-fake-anon",
          anonymous: true,
        }),
        giftRow({
          amountCents: 100000,
          receivedOn: "2026-12-05",
          channel: "grant",
          fund: "the_inside_view",
          source: "lightcone",
          externalId: "lc-fake-sheet",
        }),
        giftRow({
          amountCents: 5000,
          receivedOn: "2026-12-05",
          channel: "grant",
          fund: "sapiens_first_general",
          source: "lightcone",
          externalId: "lc-fake-sheet-fee",
          type: "fiscal_sponsorship_fee",
          parentSource: "lightcone",
          parentExternalId: "lc-fake-sheet",
        }),
      ],
      "batch-sheet",
      false,
    );
    const rows = await t.query(internal.gifts.sheetRows, {});
    expect(rows).toHaveLength(4);
    expect(rows.map((row) => row.date)).toEqual([
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
    ]);
    expect(rows[0]).toMatchObject({
      gift_id: "zeffy:pay_fake_sheet_1",
      amount: 100,
      type: "individual donation",
      channel: "zeffy",
      fund: "Sapiens First",
      fee: 0,
      net: 100,
      recurring: "Yes",
      stage: "Committed",
      mercury_match: "No",
      project: "Year-end drive",
      notes: "December gift",
      month: "2026-12",
      tags: "",
    });
    expect(rows[0]?.donor_name).toBeUndefined();
    expect(rows[0]?.donor_ref).toBe(rows[1]?.donor_ref);
    expect(rows[2]?.donor_ref).not.toBe(rows[0]?.donor_ref);
    expect(rows[3]).toMatchObject({
      type: "grant",
      fund: "The Inside View",
      fee: 50,
      net: 950,
    });
    expect(Object.keys(rows[0] ?? {}).sort()).toEqual(
      [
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
      ].sort(),
    );
    expect(
      readFileSync("scripts/apps-script/gifts-from-convex.gs", "utf8"),
    ).toContain(
      `"gift_id",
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
  "tags",`,
    );
    const dumped = JSON.stringify(rows);
    expect(dumped).not.toContain("ada@example.org");
    expect(dumped).not.toContain("Ada Example");
    expect(dumped).not.toContain("friendId");
    expect(dumped).not.toContain("@");
    expect(dumped).not.toContain("donor_name");
    const withoutLightcone = await t.query(internal.gifts.sheetRows, {
      excludeSources: ["lightcone"],
    });
    expect(withoutLightcone).toHaveLength(3);
    expect(withoutLightcone.every((row) => row.type !== "grant")).toBe(true);
    const named = await t.query(internal.gifts.sheetRows, {
      includeNames: true,
    });
    expect(named[0]?.donor_name).toBe("Ada Example");
    expect(named[1]?.donor_name).toBe("Ada Example");
    expect(named[2]?.donor_name).toBe("Anonymous");
    expect(named[3]?.donor_name).toBe("Anonymous");
    expect(Object.keys(named[0] ?? {}).sort()).toEqual(
      [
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
        "donor_name",
      ].sort(),
    );
    const namedDump = JSON.stringify(named);
    expect(namedDump).not.toContain("ada@example.org");
    expect(namedDump).not.toContain("@");
    process.env.GIFT_TOTALS_SECRET = "test-gift-totals-secret";
    const hidden = await t.fetch("/gift-totals?view=rows", {
      headers: { Authorization: "Bearer test-gift-totals-secret" },
    });
    const shown = await t.fetch("/gift-totals?view=rows&includeNames=1", {
      headers: { Authorization: "Bearer test-gift-totals-secret" },
    });
    const hiddenRows = (await hidden.json()) as Array<{ donor_name?: string }>;
    const shownRows = (await shown.json()) as Array<{ donor_name?: string }>;
    expect(hiddenRows.every((row) => row.donor_name === undefined)).toBe(true);
    expect(shownRows[0]?.donor_name).toBe("Ada Example");
    expect(Object.keys(hiddenRows[0] ?? {})).toEqual([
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
    ]);
    expect(Object.keys(shownRows[0] ?? {})).toEqual([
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
      "donor_name",
    ]);
    expect(JSON.stringify(hiddenRows)).not.toContain("@");
    expect(JSON.stringify(shownRows)).not.toContain("@");
  });

  it("records a Manifund Community Choice gift with tags", async () => {
    expect(
      await importAll(
        [
          giftRow({
            amountCents: 7500,
            receivedOn: "2026-12-21",
            channel: "manifund",
            fund: "sapiens_first_general",
            source: "manifund",
            externalId: "mf-fake-1",
            stage: "received",
            tags: ["community_choice", "year_end"],
          }),
        ],
        "batch-manifund",
        false,
      ),
    ).toEqual({ inserted: 1, unchanged: 0, skipped: 0 });
    expect((await gifts())[0]).toMatchObject({
      channel: "manifund",
      tags: ["community_choice", "year_end"],
      fund: "sapiens_first_general",
      feeCents: 0,
    });
    const rows = await t.query(internal.gifts.sheetRows, {});
    expect(rows[0]).toMatchObject({
      tags: "community_choice;year_end",
      amount: 75,
    });
    expect(rows[0]?.donor_name).toBeUndefined();
  });

  it("hides an anonymous friend's name even when includeNames is on", async () => {
    await t.mutation(internal.friendsOfTheMovement.add, {
      email: "bea@example.org",
      name: "Bea Example",
      source: "zeffy",
      anonymous: true,
    });
    await importAll(
      [
        giftRow({
          amountCents: 3000,
          receivedOn: "2026-12-22",
          channel: "zeffy",
          fund: "sapiens_first_general",
          source: "zeffy",
          externalId: "pay_fake_anon_friend",
          friendEmail: "bea@example.org",
        }),
      ],
      "batch-anon-friend",
      false,
    );
    const named = await t.query(internal.gifts.sheetRows, {
      includeNames: true,
    });
    expect(named[0]?.donor_name).toBe("Anonymous");
    expect(JSON.stringify(named)).not.toContain("Bea Example");
    expect(JSON.stringify(named)).not.toContain("bea@example.org");
  });

  it("pins sheet labels, column order, and stable gift and donor keys", async () => {
    process.env.GIFT_DONOR_REF_SALT = "test-donor-salt";
    await t.mutation(internal.friendsOfTheMovement.add, {
      email: "ada@example.org",
      name: "Ada Example",
      legacyId: "crm-ada",
      source: "zeffy",
    });
    const row = giftRow({
      amountCents: 10000,
      receivedOn: "2026-12-15",
      channel: "zeffy",
      fund: "sapiens_first_general",
      source: "zeffy",
      externalId: "pay_fake_stable",
      friendEmail: "ada@example.org",
    });
    await importAll([row], "batch-stable", false);
    const first = await t.query(internal.gifts.sheetRows, {});
    expect(first[0]).toMatchObject({
      gift_id: "zeffy:pay_fake_stable",
      fund: "Sapiens First",
      stage: "Committed",
      type: "individual donation",
      channel: "zeffy",
    });
    expect(first[0]?.gift_id).not.toMatch(/^[0-9a-z]{20,}$/);
    const donor = first[0]?.donor_ref;
    await t.mutation(internal.gifts.undoImport, {
      batchId: "batch-stable",
      dryRun: false,
    });
    await importAll([row], "batch-stable-2", false);
    const second = await t.query(internal.gifts.sheetRows, {});
    expect(second[0]?.gift_id).toBe("zeffy:pay_fake_stable");
    expect(second[0]?.donor_ref).toBe(donor);
    expect(JSON.stringify(second)).not.toContain("ada@example.org");
    expect(JSON.stringify(second)).not.toContain("crm-ada");

    await importAll(
      [
        giftRow({
          amountCents: 100000,
          receivedOn: "2026-12-16",
          channel: "grant",
          fund: "the_inside_view",
          source: "lightcone",
          externalId: "lc-fake-label",
          stage: "pipeline",
        }),
        giftRow({
          amountCents: 2000,
          receivedOn: "2026-12-17",
          channel: "check",
          fund: "sapiens_first_general",
          source: "manual",
          externalId: "check-fake-label",
          stage: "received",
        }),
        giftRow({
          amountCents: 3000,
          receivedOn: "2026-12-18",
          channel: "daf",
          fund: "sapiens_first_general",
          source: "manual",
          externalId: "daf-fake-label",
          stage: "banked",
          mercuryMatched: true,
        }),
      ],
      "batch-labels",
      false,
    );
    const labeled = await t.query(internal.gifts.sheetRows, {});
    expect(labeled.map((item) => item.fund)).toEqual([
      "Sapiens First",
      "The Inside View",
      "Sapiens First",
      "Sapiens First",
    ]);
    expect(labeled.map((item) => item.stage)).toEqual([
      "Committed",
      "Pipeline",
      "Received",
      "Banked",
    ]);
    expect(labeled.map((item) => item.type)).toEqual([
      "individual donation",
      "grant",
      "individual donation",
      "individual donation",
    ]);
    expect(labeled.map((item) => item.channel)).toEqual([
      "zeffy",
      "grant",
      "check",
      "daf",
    ]);
    delete process.env.GIFT_DONOR_REF_SALT;
  });

  it("keeps the Apps Script column order, names switch, and plain-text writes", () => {
    const source = readFileSync(
      "scripts/apps-script/gifts-from-convex.gs",
      "utf8",
    );
    expect(source).toContain("PropertiesService.getScriptProperties()");
    expect(source).toContain('getProperty("INCLUDE_NAMES") === "1"');
    expect(source).toContain('url += "&includeNames=1"');
    expect(source).toContain("cellValue_");
    expect(source).toContain('setNumberFormat("@")');
    expect(source).toContain("/^[=+\\-@]/");
    expect(source).toContain('TAB_NAME = "Gifts (from Convex)"');
    expect(source).toContain("SHEET_LABEL");
    expect(source).toContain("clearContent()");
    expect(source).not.toContain("sheet.clear()");
    expect(source).not.toContain("GIFT_TOTALS_SECRET=");
    expect(source).not.toMatch(/https:\/\/[a-z0-9-]+\.convex\.site/);
  });
});

const ingestSecret = "test-zeffy-ingest-secret";

function zeffyBody(
  fields: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    gmailMessageId: "msg-fake-ingest-1",
    donationDate: "2026-12-15",
    amountCents: 10000,
    email: "ada@example.org",
    name: "Ada Example",
    anonymous: false,
    recurring: false,
    ...fields,
  };
}

async function postZeffy(
  body: unknown,
  headers: Record<string, string> = {
    Authorization: `Bearer ${ingestSecret}`,
    "Content-Type": "application/json",
  },
) {
  return t.fetch("/zeffy-gift", {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("zeffy gift ingest", () => {
  it("returns 404 until ZEFFY_INGEST_SECRET is set", async () => {
    const closed = await postZeffy(zeffyBody());
    expect(closed.status).toBe(404);
    expect(await gifts()).toHaveLength(0);
  });

  it("returns 401 when Authorization is missing or wrong", async () => {
    process.env.ZEFFY_INGEST_SECRET = ingestSecret;
    const missing = await postZeffy(zeffyBody(), {
      "Content-Type": "application/json",
    });
    expect(missing.status).toBe(401);
    const wrong = await postZeffy(zeffyBody(), {
      Authorization: "Bearer wrong-secret",
      "Content-Type": "application/json",
    });
    expect(wrong.status).toBe(401);
    expect(await gifts()).toHaveLength(0);
    expect(await friends()).toHaveLength(0);
  });

  it("returns 400 with a field name and no PII for a bad body", async () => {
    process.env.ZEFFY_INGEST_SECRET = ingestSecret;
    const malformed = await postZeffy("{");
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({
      error: "invalid",
      field: "body",
    });
    const badAmount = await postZeffy(
      zeffyBody({ amountCents: 0, email: "secret-donor@example.org" }),
    );
    expect(badAmount.status).toBe(400);
    const amountError = await badAmount.json();
    expect(amountError).toEqual({ error: "invalid", field: "amountCents" });
    expect(JSON.stringify(amountError)).not.toContain(
      "secret-donor@example.org",
    );
    const badDate = await postZeffy(zeffyBody({ donationDate: "12/15/2026" }));
    expect(badDate.status).toBe(400);
    expect(await badDate.json()).toEqual({
      error: "invalid",
      field: "donationDate",
    });
    const oversized = await postZeffy(zeffyBody({ notes: "n".repeat(20000) }));
    expect(oversized.status).toBe(400);
    expect(await oversized.json()).toEqual({ error: "invalid", field: "body" });
    expect(await gifts()).toHaveLength(0);
  });

  it("inserts a gift and friend on the first call", async () => {
    process.env.ZEFFY_INGEST_SECRET = ingestSecret;
    const logs: string[] = [];
    const spy = vi.spyOn(console, "log").mockImplementation((...args) => {
      logs.push(args.map(String).join(" "));
    });
    const created = await postZeffy(zeffyBody({ fund: "the_inside_view" }));
    spy.mockRestore();
    expect(created.status).toBe(200);
    const payload = await created.json();
    expect(payload).toEqual({ gift: "inserted", friend: "inserted" });
    expect(JSON.stringify(payload)).not.toContain("ada@example.org");
    expect(JSON.stringify(payload)).not.toContain("Ada Example");
    expect(logs.join("\n")).not.toContain("ada@example.org");
    expect(logs.join("\n")).not.toContain("Ada Example");
    expect(await gifts()).toHaveLength(1);
    expect((await gifts())[0]).toMatchObject({
      amountCents: 10000,
      feeCents: 5000,
      netCents: 5000,
      channel: "zeffy",
      fund: "the_inside_view",
      source: "zeffy",
      externalId: "msg-fake-ingest-1",
      stage: "received",
      type: "individual_donation",
      recurring: false,
    });
    expect((await gifts())[0]?.friendId).toBeDefined();
    expect(await friends()).toHaveLength(1);
    expect((await friends())[0]).toMatchObject({
      email: "ada@example.org",
      name: "Ada Example",
      sources: ["zeffy"],
      status: "active",
    });
  });

  it("returns unchanged on a repeat gmailMessageId and writes nothing", async () => {
    process.env.ZEFFY_INGEST_SECRET = ingestSecret;
    expect((await postZeffy(zeffyBody())).status).toBe(200);
    const beforeGift = (await gifts())[0];
    const beforeFriend = (await friends())[0];
    const repeat = await postZeffy(
      zeffyBody({ amountCents: 25000, name: "Changed Name" }),
    );
    expect(repeat.status).toBe(200);
    expect(await repeat.json()).toEqual({
      gift: "unchanged",
      friend: "unchanged",
    });
    expect(await gifts()).toHaveLength(1);
    expect(await friends()).toHaveLength(1);
    expect((await gifts())[0]).toEqual(beforeGift);
    expect((await friends())[0]).toEqual(beforeFriend);
  });

  it("replays an imported Zeffy row keyed by Gmail message id as unchanged", async () => {
    process.env.ZEFFY_INGEST_SECRET = ingestSecret;
    await importAll(
      [
        giftRow({
          amountCents: 10000,
          receivedOn: "2026-12-15",
          channel: "zeffy",
          fund: "sapiens_first_general",
          source: "zeffy",
          externalId: "msg-fake-backfill-1",
        }),
      ],
      "batch-zeffy-backfill",
      false,
    );
    const replay = await postZeffy(
      zeffyBody({ gmailMessageId: "msg-fake-backfill-1" }),
    );
    expect(replay.status).toBe(200);
    expect(await replay.json()).toEqual({
      gift: "unchanged",
      friend: "unchanged",
    });
    expect(await gifts()).toHaveLength(1);
    expect(await friends()).toHaveLength(0);
  });

  it("stores no identity for an anonymous gift", async () => {
    process.env.ZEFFY_INGEST_SECRET = ingestSecret;
    const created = await postZeffy(
      zeffyBody({
        gmailMessageId: "msg-fake-anon-ingest",
        anonymous: true,
        email: "hidden@example.org",
        name: "Hidden Example",
      }),
    );
    expect(created.status).toBe(200);
    expect(await created.json()).toEqual({
      gift: "inserted",
      friend: "anonymous",
    });
    const row = (await gifts())[0];
    expect(row?.friendId).toBeUndefined();
    expect(row?.supporterId).toBeUndefined();
    expect(JSON.stringify(row)).not.toContain("hidden@example.org");
    expect(JSON.stringify(row)).not.toContain("Hidden Example");
    expect(await friends()).toHaveLength(0);
  });

  it("keeps an unsubscribed friend unsubscribed", async () => {
    process.env.ZEFFY_INGEST_SECRET = ingestSecret;
    await t.mutation(internal.friendsOfTheMovement.add, {
      email: "dee@example.org",
      name: "Dee Example",
      source: "manual",
    });
    expect(
      await t.mutation(internal.friendsOfTheMovement.unsubscribe, {
        email: "dee@example.org",
      }),
    ).toBe("updated");
    const created = await postZeffy(
      zeffyBody({
        gmailMessageId: "msg-fake-unsub",
        email: "dee@example.org",
        name: "Dee Example",
      }),
    );
    expect(created.status).toBe(200);
    expect(await created.json()).toMatchObject({ gift: "inserted" });
    expect(
      (await friends()).find((row) => row.email === "dee@example.org"),
    ).toMatchObject({
      status: "unsubscribed",
      sources: ["manual", "zeffy"],
    });
  });
});
