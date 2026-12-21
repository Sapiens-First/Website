import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "@/convex/_generated/api";
import { auth, backend, seedMember } from "./fakes";

vi.mock("@convex-dev/auth/server", async (importOriginal) =>
  (await import("./fakes")).convexAuthServer(importOriginal),
);

const RUN = 1_700_000_000_000;

type Backend = ReturnType<typeof backend>;

let t: Backend;

beforeEach(() => {
  t = backend();
  auth.userId = null;
});

function rows() {
  return t.run((ctx) => ctx.db.query("supporters").collect());
}

async function backfillAll(dryRun: boolean, batchSize = 50) {
  let cursor: string | null = null;
  const totals = {
    scanned: 0,
    toInsert: 0,
    toUpdate: 0,
    unchanged: 0,
    skippedInvalid: 0,
    emailableCount: 0,
    notOptedInCount: 0,
    suppressedCount: 0,
    pages: 0,
  };
  for (let page = 0; page < 20; page += 1) {
    const result: {
      scanned: number;
      toInsert: number;
      toUpdate: number;
      unchanged: number;
      skippedInvalid: number;
      emailableCount: number;
      notOptedInCount: number;
      suppressedCount: number;
      cursor: string;
      isDone: boolean;
    } = await t.mutation(internal.supporters.backfill, {
      cursor,
      dryRun,
      batchSize,
      runStartedAt: RUN,
    });
    totals.scanned += result.scanned;
    totals.toInsert += result.toInsert;
    totals.toUpdate += result.toUpdate;
    totals.unchanged += result.unchanged;
    totals.skippedInvalid += result.skippedInvalid;
    totals.emailableCount += result.emailableCount;
    totals.notOptedInCount += result.notOptedInCount;
    totals.suppressedCount += result.suppressedCount;
    totals.pages += 1;
    cursor = result.cursor;
    if (result.isDone) return totals;
  }
  throw new Error("backfill did not finish");
}

async function supporter(email: string) {
  const row = (await rows()).find((item) => item.email === email);
  expect(row).toBeDefined();
  return row!;
}

async function snapshotAll() {
  let cursor: string | null = null;
  const totals = {
    interests: { rows: 0, distinctEmails: 0, invalid: 0 },
    signatures: { rows: 0, distinctEmails: 0, invalid: 0 },
    signups: { rows: 0, distinctEmails: 0, invalid: 0 },
    profiles: { rows: 0, distinctEmails: 0, invalid: 0 },
    users: { rows: 0, distinctEmails: 0, invalid: 0 },
    distinctEmails: 0,
    invalid: 0,
    supporters: { total: 0, emailable: 0, notOptedIn: 0, suppressed: 0 },
    missingFromSupporters: 0,
  };
  for (let page = 0; page < 20; page += 1) {
    const result: {
      interests: { rows: number; distinctEmails: number; invalid: number };
      signatures: { rows: number; distinctEmails: number; invalid: number };
      signups: { rows: number; distinctEmails: number; invalid: number };
      profiles: { rows: number; distinctEmails: number; invalid: number };
      users: { rows: number; distinctEmails: number; invalid: number };
      distinctEmails: number;
      invalid: number;
      supporters: {
        total: number;
        emailable: number;
        notOptedIn: number;
        suppressed: number;
      };
      missingFromSupporters: number;
      cursor: string;
      isDone: boolean;
    } = await t.query(internal.supporters.snapshot, { cursor });
    expect(JSON.stringify({ ...result, cursor: "" })).not.toContain("@");
    for (const table of [
      "interests",
      "signatures",
      "signups",
      "profiles",
      "users",
    ] as const) {
      totals[table].rows += result[table].rows;
      totals[table].distinctEmails += result[table].distinctEmails;
      totals[table].invalid += result[table].invalid;
    }
    totals.distinctEmails += result.distinctEmails;
    totals.invalid += result.invalid;
    totals.supporters.total += result.supporters.total;
    totals.supporters.emailable += result.supporters.emailable;
    totals.supporters.notOptedIn += result.supporters.notOptedIn;
    totals.supporters.suppressed += result.supporters.suppressed;
    totals.missingFromSupporters += result.missingFromSupporters;
    if (result.isDone) return totals;
    cursor = result.cursor;
  }
  throw new Error("snapshot did not finish");
}

async function ageUnsubscribe(email: string) {
  await t.run(async (ctx) => {
    const row = await ctx.db
      .query("supporters")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    expect(row).not.toBeNull();
    await ctx.db.patch(row!._id, { unsubscribedAt: 1_500_000_000_000 });
  });
}

const google = (id: string, email: string) => ({
  method: {
    name: "google" as const,
    profile: { id, email, emailVerified: true, name: "Ada" },
  },
});

describe("supporters", () => {
  it("writes nothing on a backfill dry run", async () => {
    await t.run((ctx) =>
      ctx.db.insert("interests", {
        interest: "membership",
        email: "ada@example.org",
        createdAt: 1_600_000_000_000,
      }),
    );
    const totals = await backfillAll(true);
    expect(totals).toMatchObject({
      scanned: 1,
      toInsert: 1,
      toUpdate: 0,
      unchanged: 0,
      skippedInvalid: 0,
      emailableCount: 1,
    });
    expect(await rows()).toEqual([]);
  });

  it("inserts once and changes nothing on the second backfill", async () => {
    await t.run(async (ctx) => {
      await ctx.db.insert("interests", {
        interest: "fellowship",
        email: "ada@example.org",
        createdAt: 1_600_000_000_000,
      });
      await ctx.db.insert("interests", {
        interest: "membership",
        email: "bea@example.org",
        createdAt: 1_610_000_000_000,
      });
      await ctx.db.insert("signatures", {
        legacyId: "bad",
        campaignId: "freeze-ai",
        email: "not-an-email",
        emailUpdates: true,
        signedAt: 1_600_000_000_000,
      });
    });
    const first = await backfillAll(false, 1);
    expect(first.pages).toBeGreaterThan(1);
    expect(first).toMatchObject({
      toInsert: 2,
      toUpdate: 0,
      skippedInvalid: 1,
      emailableCount: 2,
    });
    const token = (await supporter("ada@example.org")).unsubscribeToken;
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    const second = await backfillAll(false, 1);
    expect(second).toMatchObject({
      toInsert: 0,
      toUpdate: 0,
      unchanged: 2,
      skippedInvalid: 1,
    });
    expect((await supporter("ada@example.org")).unsubscribeToken).toBe(token);
    expect(await rows()).toHaveLength(2);
  });

  it("dedupes one email across sources and unions the source tokens", async () => {
    await t.run(async (ctx) => {
      const userId = await ctx.db.insert("users", {
        legacyId: "user-1",
        email: "ada@example.org",
        name: "Account Ada",
      });
      await ctx.db.insert("profiles", {
        userId,
        legacyId: "user-1",
        primaryEmail: "ada@example.org",
        fullName: "Ada Lovelace",
        postalCode: "94103",
        phone: "555-0100",
        createdAt: 1_600_000_000_000,
        updatedAt: 1_600_000_000_000,
      });
      await ctx.db.insert("interests", {
        interest: "membership",
        email: "ada@example.org",
        createdAt: 1_610_000_000_000,
      });
      await ctx.db.insert("signatures", {
        legacyId: "sig-1",
        campaignId: "freeze-ai",
        email: "ada@example.org",
        name: "Sig Name",
        zip: "00000",
        phone: "111",
        emailUpdates: false,
        signedAt: 1_620_000_000_000,
      });
      await ctx.db.insert("signups", {
        first: "Sign",
        last: "Up",
        email: "ada@example.org",
        zip: "99999",
        assembly: null,
        senate: null,
        otherDistricts: "",
        page: "test",
      });
    });
    await backfillAll(false);
    const row = await supporter("ada@example.org");
    expect(await rows()).toHaveLength(1);
    expect(row.sources).toEqual([
      "campaign:freeze-ai",
      "interest:membership",
      "member:profile",
      "signup:action",
    ]);
    expect(row).toMatchObject({
      consent: "opted-in",
      emailUpdates: true,
      emailable: true,
      suppressed: false,
      name: "Ada Lovelace",
      zip: "94103",
      phone: "555-0100",
    });
    expect(row.userId).toBeDefined();
    expect(row.profileId).toBeDefined();
    expect(row.firstSeenAt).toBe(1_600_000_000_000);
  });

  it("treats a declined campaign checkbox plus an interest as opted in", async () => {
    await t.mutation(api.intake.signCampaign, {
      campaign: "freeze-ai",
      email: " Ada@Example.org ",
      agreed: true,
      updates: false,
    });
    let row = await supporter("ada@example.org");
    expect(row).toMatchObject({
      consent: "not-opted-in",
      emailUpdates: false,
      emailable: false,
      sources: ["campaign:freeze-ai"],
    });
    await t.mutation(api.intake.registerInterest, {
      topic: "membership",
      email: "ada@example.org",
    });
    row = await supporter("ada@example.org");
    expect(row.sources).toEqual(["campaign:freeze-ai", "interest:membership"]);
    expect(row).toMatchObject({
      consent: "opted-in",
      emailUpdates: true,
      emailable: true,
      suppressed: false,
    });
  });

  it("leaves a profile-only member not opted in", async () => {
    await t.mutation(
      internal.users.createGoogleUser,
      google("g-1", "Ada@Example.org"),
    );
    const row = await supporter("ada@example.org");
    expect(row).toMatchObject({
      sources: ["member:profile"],
      consent: "not-opted-in",
      emailUpdates: false,
      emailable: false,
      suppressed: false,
      name: "Ada",
    });
    const again = await backfillAll(false);
    expect(again).toMatchObject({ toInsert: 0, toUpdate: 0 });
    expect(await rows()).toHaveLength(1);
  });

  it("keeps an unsubscribe through a later backfill and import", async () => {
    await t.mutation(internal.importRecords.load, {
      accounts: [],
      profiles: [],
      governance: [],
      assignments: [],
      discord: [],
      interests: [
        {
          interest: "membership",
          email: "ada@example.org",
          created_at: "2024-01-01T00:00:00.000Z",
        },
      ],
      signatures: [],
    });
    const token = (await supporter("ada@example.org")).unsubscribeToken;
    expect(
      await t.mutation(api.supporters.unsubscribeByToken, { token }),
    ).toBeNull();
    expect(await supporter("ada@example.org")).toMatchObject({
      consent: "unsubscribed",
      suppressed: true,
      suppressionReason: "unsubscribe",
      emailable: false,
      emailUpdates: false,
    });
    const again = await backfillAll(false);
    expect(again.toInsert).toBe(0);
    expect(await supporter("ada@example.org")).toMatchObject({
      consent: "unsubscribed",
      suppressed: true,
      suppressionReason: "unsubscribe",
      emailable: false,
    });
    await t.mutation(internal.importRecords.load, {
      accounts: [],
      profiles: [],
      governance: [],
      assignments: [],
      discord: [],
      interests: [
        {
          interest: "fellowship",
          email: "ada@example.org",
          created_at: "2024-06-01T00:00:00.000Z",
        },
      ],
      signatures: [],
    });
    const row = await supporter("ada@example.org");
    expect(row).toMatchObject({
      consent: "unsubscribed",
      suppressed: true,
      emailable: false,
    });
    expect(row.sources).toEqual(["interest:fellowship", "interest:membership"]);
  });

  it("re-subscribes an unsubscribed person on a later live interest", async () => {
    await t.mutation(api.intake.registerInterest, {
      topic: "membership",
      email: "ada@example.org",
    });
    const token = (await supporter("ada@example.org")).unsubscribeToken;
    await t.mutation(api.supporters.unsubscribeByToken, { token });
    await ageUnsubscribe("ada@example.org");
    await t.mutation(api.intake.registerInterest, {
      topic: "membership",
      email: "ada@example.org",
    });
    const row = await supporter("ada@example.org");
    expect(row).toMatchObject({
      consent: "opted-in",
      emailUpdates: true,
      emailable: true,
      suppressed: false,
    });
    expect(row.unsubscribedAt).toBeUndefined();
    expect(row.suppressionReason).toBeUndefined();
    expect(await rows()).toHaveLength(1);
  });

  it("does not let a repeat campaign signature re-subscribe, but a new opt-in does", async () => {
    await t.mutation(api.intake.signCampaign, {
      campaign: "freeze-ai",
      email: "ada@example.org",
      agreed: true,
      updates: true,
    });
    const token = (await supporter("ada@example.org")).unsubscribeToken;
    await t.mutation(api.supporters.unsubscribeByToken, { token });
    await ageUnsubscribe("ada@example.org");
    await t.mutation(api.intake.signCampaign, {
      campaign: "freeze-ai",
      email: "ada@example.org",
      agreed: true,
      updates: true,
      name: "Ada",
    });
    expect(await supporter("ada@example.org")).toMatchObject({
      consent: "unsubscribed",
      suppressed: true,
      emailable: false,
    });
    await t.mutation(api.intake.signCampaign, {
      campaign: "stop-1984",
      email: "ada@example.org",
      agreed: true,
      updates: true,
    });
    expect(await supporter("ada@example.org")).toMatchObject({
      consent: "opted-in",
      emailable: true,
      suppressed: false,
      sources: ["campaign:freeze-ai", "campaign:stop-1984"],
    });
  });

  it("does not clear a bounce when a live form is submitted", async () => {
    await t.mutation(api.intake.registerInterest, {
      topic: "membership",
      email: "ada@example.org",
    });
    expect(
      await t.mutation(internal.supporters.setConsent, {
        email: "Ada@Example.org",
        action: "suppress-bounce",
      }),
    ).toEqual({ status: "updated" });
    await ageUnsubscribe("ada@example.org");
    await t.mutation(api.intake.registerInterest, {
      topic: "fellowship",
      email: "ada@example.org",
    });
    await t.mutation(api.forms.addSignup, {
      first: "Ada",
      last: "Lovelace",
      email: "ada@example.org",
      zip: "94103",
      elapsed: 2000,
    });
    expect(await supporter("ada@example.org")).toMatchObject({
      consent: "unsubscribed",
      suppressed: true,
      suppressionReason: "bounce",
      emailable: false,
      emailUpdates: false,
    });
    expect(
      await t.mutation(internal.supporters.setConsent, {
        email: "ada@example.org",
        action: "resubscribe",
      }),
    ).toEqual({ status: "updated" });
    expect(await supporter("ada@example.org")).toMatchObject({
      consent: "opted-in",
      suppressed: false,
      emailable: true,
    });
  });

  it("returns sheet counts and no addresses", async () => {
    await t.run(async (ctx) => {
      await ctx.db.insert("interests", {
        interest: "membership",
        email: "ada@example.org",
        createdAt: 1_600_000_000_000,
      });
      const userId = await ctx.db.insert("users", {
        legacyId: "user-2",
        email: "bea@example.org",
      });
      await ctx.db.insert("profiles", {
        userId,
        legacyId: "user-2",
        primaryEmail: "bea@example.org",
        createdAt: 1_600_000_000_000,
        updatedAt: 1_600_000_000_000,
      });
    });
    await backfillAll(false);
    const result = await t.query(internal.supporters.verifySheet, {
      emails: [
        "Ada@Example.org",
        "ada@example.org",
        "bea@example.org",
        "missing@example.org",
        "not-an-email",
      ],
    });
    expect(result).toEqual({
      sheetDistinct: 3,
      presentInSupporters: 2,
      missing: 1,
      presentButNotEmailable: 1,
    });
    expect(JSON.stringify(result)).not.toContain("@");
    const picture = await snapshotAll();
    expect(picture.distinctEmails).toBe(2);
    expect(picture.missingFromSupporters).toBe(0);
    expect(picture.supporters).toEqual({
      total: 2,
      emailable: 1,
      notOptedIn: 1,
      suppressed: 0,
    });
    const blast = await t.query(internal.supporters.emailableRecipients, {
      cursor: null,
    });
    expect(blast.recipients.map((item) => item.email)).toEqual([
      "ada@example.org",
    ]);
    expect(blast.isDone).toBe(true);
    const wider = await t.query(internal.supporters.emailableRecipients, {
      cursor: null,
      includeNotOptedIn: true,
    });
    expect(wider.recipients.map((item) => item.email).sort()).toEqual([
      "ada@example.org",
      "bea@example.org",
    ]);
  });

  it("exposes no public read of supporter data", async () => {
    const source = readFileSync("convex/supporters.ts", "utf8");
    const found = [
      ...source.matchAll(
        /export const (\w+) = (internalQuery|internalMutation|query|mutation)\(/g,
      ),
    ].map((match) => [match[1], match[2]]);
    expect(found).toContainEqual(["unsubscribeByToken", "mutation"]);
    expect(
      found.filter(([, kind]) => kind === "query" || kind === "mutation"),
    ).toEqual([["unsubscribeByToken", "mutation"]]);
    expect(source).not.toContain("console.");
    await t.mutation(api.intake.registerInterest, {
      topic: "membership",
      email: "ada@example.org",
    });
    const token = (await supporter("ada@example.org")).unsubscribeToken;
    expect(
      await t.mutation(api.supporters.unsubscribeByToken, { token: "missing" }),
    ).toBeNull();
    expect(await rows()).toHaveLength(1);
    expect(
      await t.mutation(api.supporters.unsubscribeByToken, { token }),
    ).toBeNull();
    expect(await supporter("ada@example.org")).toMatchObject({
      suppressed: true,
      consent: "unsubscribed",
    });
  });

  it("imports a missing sheet row without writing on a dry run", async () => {
    const row = {
      email: " Sheet@Example.org ",
      interest: "membership",
      timestamp: "2026-05-19 00:00:00",
    };
    const preview = await t.mutation(internal.supporters.importSheetRows, {
      rows: [
        row,
        {
          email: "nope",
          interest: "membership",
          timestamp: "2026-05-19T00:00:00.000Z",
        },
      ],
      dryRun: true,
    });
    expect(preview).toMatchObject({ toInsert: 1, skippedInvalid: 1 });
    expect(await rows()).toEqual([]);
    await t.mutation(internal.supporters.importSheetRows, {
      rows: [
        row,
        {
          email: "sheet@example.org",
          interest: "campaign:freeze-ai",
          timestamp: "2026-05-20T00:00:00.000Z",
        },
      ],
      dryRun: false,
    });
    const imported = await supporter("sheet@example.org");
    expect(imported.sources).toEqual([
      "campaign:freeze-ai",
      "interest:membership",
      "sheet:supporter-list",
    ]);
    expect(imported).toMatchObject({
      consent: "opted-in",
      emailable: true,
      optedInAt: Date.parse("2026-05-20T00:00:00.000Z"),
      optedInVia: "campaign:freeze-ai",
    });
    await t.run(async (ctx) => {
      const userId = await ctx.db.insert("users", {
        legacyId: "sheet-user",
        email: "sheet@example.org",
      });
      await ctx.db.insert("profiles", {
        userId,
        legacyId: "sheet-user",
        primaryEmail: "sheet@example.org",
        fullName: "Sheet Person",
        createdAt: 1_600_000_000_000,
        updatedAt: 1_600_000_000_000,
      });
    });
    await backfillAll(false);
    const kept = await supporter("sheet@example.org");
    expect(kept.sources).toEqual([
      "campaign:freeze-ai",
      "interest:membership",
      "member:profile",
      "sheet:supporter-list",
    ]);
    expect(kept).toMatchObject({
      consent: "opted-in",
      emailable: true,
      name: "Sheet Person",
      optedInAt: imported.optedInAt,
      optedInVia: "campaign:freeze-ai",
    });
  });

  it("deletes a backfill until a live write has landed", async () => {
    await t.run((ctx) =>
      ctx.db.insert("interests", {
        interest: "membership",
        email: "ada@example.org",
        createdAt: 1_600_000_000_000,
      }),
    );
    await backfillAll(false);
    expect(await rows()).toHaveLength(1);
    await expect(
      t.mutation(internal.supporters.undoBackfill, {
        runStartedAt: RUN,
        apply: true,
      }),
    ).rejects.toThrow("SCAN_REQUIRED");
    expect(await rows()).toHaveLength(1);
    const scan = await t.mutation(internal.supporters.undoBackfill, {
      runStartedAt: RUN,
    });
    expect(scan).toMatchObject({
      deleted: 0,
      isDone: true,
      cursor: `sealed:${RUN}`,
    });
    expect(
      await t.mutation(internal.supporters.undoBackfill, {
        runStartedAt: RUN,
        apply: true,
        cursor: scan.cursor,
      }),
    ).toMatchObject({ deleted: 1, isDone: true });
    expect(await rows()).toEqual([]);
    await backfillAll(false);
    const token = (await supporter("ada@example.org")).unsubscribeToken;
    await t.mutation(api.supporters.unsubscribeByToken, { token });
    await expect(
      t.mutation(internal.supporters.undoBackfill, { runStartedAt: RUN }),
    ).rejects.toThrow("LIVE_WRITES");
    expect(await supporter("ada@example.org")).toMatchObject({
      suppressed: true,
    });
  });

  it("keeps a form-written supporter whose stamp predates the backfill", async () => {
    await t.mutation(api.intake.registerInterest, {
      topic: "membership",
      email: "ada@example.org",
    });
    await t.run(async (ctx) => {
      const row = (await ctx.db.query("supporters").collect())[0];
      await ctx.db.patch(row._id, { updatedAt: 1_600_000_000_000 });
    });
    await backfillAll(false);
    expect((await supporter("ada@example.org")).updatedAt).toBe(
      1_600_000_000_000,
    );
    await expect(
      t.mutation(internal.supporters.undoBackfill, { runStartedAt: RUN }),
    ).rejects.toThrow("LIVE_WRITES");
    expect(await rows()).toHaveLength(1);
  });

  it("does not delete an earlier page when a later page has an unsubscribe", async () => {
    await t.run(async (ctx) => {
      for (let index = 0; index < 101; index += 1)
        await ctx.db.insert("interests", {
          interest: "membership",
          email: `person${index}@example.org`,
          createdAt: 1_600_000_000_000,
        });
    });
    await backfillAll(false);
    expect(await rows()).toHaveLength(101);
    const token = (await supporter("person100@example.org")).unsubscribeToken;
    await t.mutation(api.supporters.unsubscribeByToken, { token });
    await expect(
      t.mutation(internal.supporters.undoBackfill, {
        runStartedAt: RUN,
        apply: true,
        cursor: `sealed:${RUN}`,
      }),
    ).rejects.toThrow("LIVE_WRITES");
    expect(await rows()).toHaveLength(101);
  });

  it("refreshes contact fields from a profile save and keeps an old address", async () => {
    const userId = await seedMember(t, "user-1", {
      primaryEmail: "ada@example.org",
    });
    await t.run((ctx) => ctx.db.patch(userId, { email: "ada@example.org" }));
    auth.userId = userId;
    await backfillAll(false);
    expect(await supporter("ada@example.org")).toMatchObject({
      consent: "not-opted-in",
      sources: ["member:profile"],
    });
    await t.mutation(api.profiles.save, {
      values: {
        full_name: " Ada Lovelace ",
        country_code: "gb",
        postal_code: "N1 9GU",
        phone: "+44 20 7946 0000",
        city: "",
        region: "",
        address: "",
      },
    });
    expect(await supporter("ada@example.org")).toMatchObject({
      name: "Ada Lovelace",
      zip: "N1 9GU",
      phone: "+44 20 7946 0000",
      consent: "not-opted-in",
    });
    await t.run((ctx) =>
      ctx.db.insert("interests", {
        interest: "membership",
        email: "ada@example.org",
        createdAt: 1_600_000_000_000,
      }),
    );
    await backfillAll(false);
    const token = (await supporter("ada@example.org")).unsubscribeToken;
    await t.mutation(api.supporters.unsubscribeByToken, { token });
    await t.mutation(internal.users.onGoogleSignIn, {
      ...google("g-9", "ada.new@example.org"),
      userId,
    });
    expect(await supporter("ada@example.org")).toMatchObject({
      sources: ["interest:membership"],
      consent: "unsubscribed",
      suppressed: true,
    });
    expect(await supporter("ada.new@example.org")).toMatchObject({
      sources: ["member:profile"],
      consent: "not-opted-in",
      emailable: false,
      name: "Ada Lovelace",
    });
  });

  it("drops a member link from the previous email when an import changes it", async () => {
    const userId = await t.run(async (ctx) => {
      const id = await ctx.db.insert("users", {
        legacyId: "user-1",
        email: "old@example.org",
        name: "Old",
      });
      await ctx.db.insert("profiles", {
        userId: id,
        legacyId: "user-1",
        primaryEmail: "old@example.org",
        fullName: "Old Name",
        postalCode: "00000",
        phone: "111",
        createdAt: 1_600_000_000_000,
        updatedAt: 1_600_000_000_000,
      });
      return id;
    });
    await backfillAll(false);
    expect(await supporter("old@example.org")).toMatchObject({
      userId,
      sources: ["member:profile"],
      name: "Old Name",
    });
    await t.mutation(internal.importRecords.load, {
      accounts: [
        {
          id: "user-1",
          email: "new@example.org",
          googleSubject: "g-1",
        },
      ],
      profiles: [
        {
          id: "user-1",
          full_name: "Ada Lovelace",
          postal_code: "94103",
          phone: "555-0100",
          created_at: "2024-01-01T00:00:00.000Z",
          updated_at: "2024-01-02T00:00:00.000Z",
          primary_email: "new@example.org",
        },
      ],
      governance: [],
      assignments: [],
      discord: [],
      interests: [],
      signatures: [],
    });
    const previous = await supporter("old@example.org");
    expect(previous.userId).toBeUndefined();
    expect(previous.profileId).toBeUndefined();
    expect(previous.sources).toEqual([]);
    expect(await supporter("new@example.org")).toMatchObject({
      userId,
      sources: ["member:profile"],
      name: "Ada Lovelace",
      zip: "94103",
      phone: "555-0100",
      consent: "not-opted-in",
    });
  });

  it("refreshes a profile email that differed from the account email", async () => {
    const userId = await t.run(async (ctx) => {
      const id = await ctx.db.insert("users", {
        legacyId: "user-9",
        email: "account@example.org",
        name: "Ada",
      });
      await ctx.db.insert("profiles", {
        userId: id,
        legacyId: "user-9",
        primaryEmail: "profile@example.org",
        fullName: "Ada Lovelace",
        createdAt: 1_600_000_000_000,
        updatedAt: 1_600_000_000_000,
      });
      return id;
    });
    await backfillAll(false);
    await t.mutation(internal.users.onGoogleSignIn, {
      ...google("g-9", "new@example.org"),
      userId,
    });
    expect(await supporter("profile@example.org")).toMatchObject({
      sources: [],
    });
    expect((await supporter("profile@example.org")).userId).toBeUndefined();
    expect((await supporter("profile@example.org")).profileId).toBeUndefined();
    expect((await supporter("account@example.org")).userId).toBeUndefined();
    expect(await supporter("new@example.org")).toMatchObject({
      userId,
      sources: ["member:profile"],
      name: "Ada Lovelace",
      consent: "not-opted-in",
    });
  });

  it("opts a sign-up in and ignores a bot", async () => {
    await t.mutation(api.forms.addSignup, {
      first: "Ada",
      last: "Lovelace",
      email: "Ada@Example.org",
      zip: "94103",
      elapsed: 2000,
    });
    expect(await supporter("ada@example.org")).toMatchObject({
      sources: ["signup:action"],
      consent: "opted-in",
      emailable: true,
      name: "Ada Lovelace",
      zip: "94103",
    });
    const signupToken = (await supporter("ada@example.org")).unsubscribeToken;
    await t.mutation(api.supporters.unsubscribeByToken, { token: signupToken });
    await ageUnsubscribe("ada@example.org");
    await t.mutation(api.forms.addSignup, {
      first: "Ada",
      last: "Lovelace",
      email: "ada@example.org",
      zip: "94103",
      elapsed: 2000,
    });
    expect(await supporter("ada@example.org")).toMatchObject({
      consent: "opted-in",
      emailable: true,
      suppressed: false,
    });
    await t.mutation(api.forms.addSignup, {
      first: "Bot",
      last: "Person",
      email: "bot@example.org",
      zip: "94103",
      website: "https://spam.example",
      elapsed: 2000,
    });
    expect(await rows()).toHaveLength(1);
    await t.mutation(api.forms.addSignup, {
      first: "Ada",
      last: "Lovelace",
      email: "ada@example.org",
      zip: "94103",
      elapsed: 2000,
    });
    expect(await rows()).toHaveLength(1);
  });
});
