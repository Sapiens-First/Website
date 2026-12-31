import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FunctionArgs } from "convex/server";
import { api, internal } from "@/convex/_generated/api";
import { backend } from "./fakes";

type ImportRows = FunctionArgs<
  typeof internal.friendsOfTheMovement.importBatch
>["rows"];

vi.mock("@convex-dev/auth/server", async (importOriginal) =>
  (await import("./fakes")).convexAuthServer(importOriginal),
);

type Backend = ReturnType<typeof backend>;

let t: Backend;

beforeEach(() => {
  t = backend();
});

function friends() {
  return t.run((ctx) => ctx.db.query("friendsOfTheMovement").collect());
}

function supporters() {
  return t.run((ctx) => ctx.db.query("supporters").collect());
}

async function scheduled() {
  return t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect());
}

async function friend(email: string) {
  const row = (await friends()).find((item) => item.email === email);
  expect(row).toBeDefined();
  return row!;
}

async function importAll(rows: ImportRows, batchId: string, dryRun: boolean) {
  const totals = { inserted: 0, updated: 0, unchanged: 0, skipped: 0 };
  let cursor: string | null = null;
  for (let page = 0; page < 20; page += 1) {
    const result: {
      inserted: number;
      updated: number;
      unchanged: number;
      skipped: number;
      continueCursor: string;
      isDone: boolean;
    } = await t.mutation(internal.friendsOfTheMovement.importBatch, {
      rows,
      batchId,
      dryRun,
      cursor,
    });
    totals.inserted += result.inserted;
    totals.updated += result.updated;
    totals.unchanged += result.unchanged;
    totals.skipped += result.skipped;
    cursor = result.continueCursor;
    if (result.isDone) return totals;
  }
  throw new Error("import did not finish");
}

async function suppress(email: string, reason: "unsubscribe" | "bounce") {
  await t.mutation(internal.supporters.setConsent, {
    email,
    action: reason === "bounce" ? "suppress-bounce" : "unsubscribe",
  });
}

describe("friendsOfTheMovement", () => {
  it("reads through indexes and stays off the public api", () => {
    const source = readFileSync("convex/friendsOfTheMovement.ts", "utf8");
    expect(source).toContain('withIndex("by_email"');
    expect(source).toContain('withIndex("by_legacyId"');
    expect(source).toContain('withIndex("by_status"');
    expect(source).toContain('withIndex("by_importBatchId"');
    expect(source).not.toContain("console.");
    expect(source).not.toContain("scheduler");
    expect(source).not.toContain("cron");
    const found = [
      ...source.matchAll(
        /export const (\w+) = (internalQuery|internalMutation|query|mutation)\(/g,
      ),
    ].map((match) => [match[1], match[2]]);
    expect(found.every(([, kind]) => kind?.startsWith("internal"))).toBe(true);
    const generated = readFileSync("convex/_generated/api.d.ts", "utf8");
    expect(generated).toContain("friendsOfTheMovement");
    expect(generated).toContain('FunctionReference<any, "internal">');
  });

  it("dedupes sources, fills a missing name, and keeps anonymous sticky", async () => {
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        email: " Ada@Example.org ",
        name: "Ada Lovelace",
        source: "legacy-list",
      }),
    ).toBe("inserted");
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        email: "ada@example.org",
        source: "zeffy",
        anonymous: true,
      }),
    ).toBe("updated");
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        email: "ada@example.org",
        name: "",
        source: "manual",
        anonymous: false,
      }),
    ).toBe("updated");
    expect(await friend("ada@example.org")).toMatchObject({
      email: "ada@example.org",
      name: "Ada Lovelace",
      sources: ["legacy-list", "manual", "zeffy"],
      anonymous: true,
      status: "active",
    });
    expect(await friends()).toHaveLength(1);
  });

  it("changes nothing on a second identical import or add", async () => {
    const rows = [
      {
        email: "bea@example.org",
        name: "Bea Example",
        sources: ["legacy-list"],
      },
    ];
    expect(await importAll(rows, "batch-a", false)).toEqual({
      inserted: 1,
      updated: 0,
      unchanged: 0,
      skipped: 0,
    });
    const first = await friend("bea@example.org");
    expect(await importAll(rows, "batch-a", false)).toEqual({
      inserted: 0,
      updated: 0,
      unchanged: 1,
      skipped: 0,
    });
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        email: "bea@example.org",
        name: "Bea Example",
        source: "legacy-list",
      }),
    ).toBe("unchanged");
    expect(await friend("bea@example.org")).toEqual(first);
  });

  it("writes nothing on dryRun and counts duplicate emails the same as apply", async () => {
    const rows: ImportRows = [
      { email: "cam@example.org", source: "legacy-list" },
      { email: "cam@example.org", source: "zeffy" },
      { email: "not-an-email" },
      { name: "No Address" },
      "skip-me",
    ];
    const preview = await importAll(rows, "batch-dry", true);
    expect(preview).toEqual({
      inserted: 1,
      updated: 1,
      unchanged: 0,
      skipped: 3,
    });
    expect(await friends()).toHaveLength(0);
    expect(await importAll(rows, "batch-dry", false)).toEqual(preview);
    expect(await friend("cam@example.org")).toMatchObject({
      sources: ["legacy-list", "zeffy"],
      importBatchId: "batch-dry",
    });
  });

  it("keeps unsubscribe across re-import and add, and honors supporters opt-out", async () => {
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
    await importAll(
      [{ email: "dee@example.org", source: "legacy-list" }],
      "batch-b",
      false,
    );
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        email: "dee@example.org",
        source: "zeffy",
      }),
    ).toBe("updated");
    expect(await friend("dee@example.org")).toMatchObject({
      status: "unsubscribed",
    });
    expect(
      (await t.query(internal.friendsOfTheMovement.recipients, {})).bcc,
    ).toBe("");

    await t.mutation(internal.friendsOfTheMovement.add, {
      email: "eli@example.org",
      source: "zeffy",
    });
    await suppress("eli@example.org", "unsubscribe");
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        email: "fay@example.org",
        source: "zeffy",
      }),
    ).toBe("inserted");
    await suppress("fay@example.org", "bounce");
    await importAll(
      [
        { email: "fay@example.org", source: "legacy-list" },
        { email: "gus@example.org", source: "legacy-list" },
      ],
      "batch-c",
      false,
    );
    await suppress("gus@example.org", "unsubscribe");
    const list = await t.query(internal.friendsOfTheMovement.recipients, {});
    expect(list).toEqual({ bcc: "", count: 0 });
    expect(await friend("eli@example.org")).toMatchObject({ status: "active" });
    expect(
      await t.mutation(internal.friendsOfTheMovement.resubscribe, {
        email: "dee@example.org",
      }),
    ).toBe("updated");
    expect(
      await t.mutation(internal.friendsOfTheMovement.resubscribe, {
        email: "eli@example.org",
      }),
    ).toBe("blocked");
  });

  it("undoes only rows the batch inserted and keeps a later opt-out", async () => {
    await t.mutation(internal.friendsOfTheMovement.add, {
      email: "hal@example.org",
      source: "manual",
    });
    const start = await friends();
    await importAll(
      [
        { email: "hal@example.org", source: "legacy-list" },
        { email: "ivy@example.org", source: "legacy-list" },
        { email: "jan@example.org", source: "legacy-list" },
      ],
      "batch-undo",
      false,
    );
    await t.mutation(internal.friendsOfTheMovement.unsubscribe, {
      email: "jan@example.org",
    });
    expect(
      await t.mutation(internal.friendsOfTheMovement.undoImport, {
        batchId: "batch-undo",
        dryRun: true,
      }),
    ).toEqual({ deleted: 1, kept: 1 });
    expect(await friends()).toHaveLength(3);
    expect(
      await t.mutation(internal.friendsOfTheMovement.undoImport, {
        batchId: "batch-undo",
        dryRun: false,
      }),
    ).toEqual({ deleted: 1, kept: 1 });
    const remaining = (await friends())
      .map((row) => ({
        email: row.email,
        sources: row.sources,
        status: row.status,
        importBatchId: row.importBatchId,
      }))
      .sort((a, b) => ((a.email ?? "") < (b.email ?? "") ? -1 : 1));
    expect(remaining).toEqual([
      {
        email: "hal@example.org",
        sources: ["legacy-list", "manual"],
        status: "active",
        importBatchId: undefined,
      },
      {
        email: "jan@example.org",
        sources: ["legacy-list"],
        status: "unsubscribed",
        importBatchId: "batch-undo",
      },
    ]);
    expect(start).toHaveLength(1);
    expect(
      await t.query(internal.friendsOfTheMovement.reconcile, {
        emails: [
          "hal@example.org",
          "ivy@example.org",
          "jan@example.org",
          "hal@example.org",
        ],
      }),
    ).toEqual({ total: 4, present: 3, missing: 1 });
  });

  it("reads more than 50 rows in recipients and undoImport", async () => {
    const rows: ImportRows = Array.from({ length: 51 }, (_, index) => ({
      email: `friend${index}@example.org`,
      source: "legacy-list",
    }));
    expect(await importAll(rows, "batch-many", false)).toEqual({
      inserted: 51,
      updated: 0,
      unchanged: 0,
      skipped: 0,
    });
    const list = await t.query(internal.friendsOfTheMovement.recipients, {});
    expect(list.count).toBe(51);
    expect(list.bcc.split(",")).toHaveLength(51);
    expect(
      await t.mutation(internal.friendsOfTheMovement.undoImport, {
        batchId: "batch-many",
        dryRun: false,
      }),
    ).toEqual({ deleted: 51, kept: 0 });
    expect(await friends()).toHaveLength(0);
  });

  it("records an unsubscribe even when another field is malformed", async () => {
    const rows: ImportRows = [
      {
        email: "mia@example.org",
        status: "unsubscribed",
        name: 12,
      },
    ];
    expect(await importAll(rows, "batch-opt", false)).toEqual({
      inserted: 1,
      updated: 0,
      unchanged: 0,
      skipped: 0,
    });
    expect(await friend("mia@example.org")).toMatchObject({
      status: "unsubscribed",
    });
    expect(
      (await t.query(internal.friendsOfTheMovement.recipients, {})).count,
    ).toBe(0);
  });

  it("rejects emails that would break a comma-separated BCC list", async () => {
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        email: "bad,comma@example.org",
        source: "manual",
      }),
    ).toBe("invalid");
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        email: 'quoted"name@example.org',
        source: "manual",
      }),
    ).toBe("invalid");
    expect(await friends()).toHaveLength(0);
  });

  it("imports rows without email, fills a later email, and skips conflicts", async () => {
    const rows: ImportRows = [
      { legacyId: "crm-1", name: "Ned Example", source: "legacy-list" },
      { legacyId: "crm-2", source: "legacy-list" },
    ];
    expect(await importAll(rows, "batch-legacy", false)).toEqual({
      inserted: 2,
      updated: 0,
      unchanged: 0,
      skipped: 0,
    });
    expect(await friends()).toHaveLength(2);
    expect(await importAll(rows, "batch-legacy", false)).toEqual({
      inserted: 0,
      updated: 0,
      unchanged: 2,
      skipped: 0,
    });
    expect(await t.query(internal.friendsOfTheMovement.recipients, {})).toEqual(
      {
        bcc: "",
        count: 0,
      },
    );
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        legacyId: "crm-1",
        email: "ned@example.org",
        source: "zeffy",
      }),
    ).toBe("updated");
    expect(
      (await friends()).find((row) => row.legacyId === "crm-1"),
    ).toMatchObject({
      email: "ned@example.org",
      legacyId: "crm-1",
    });
    expect(await t.query(internal.friendsOfTheMovement.recipients, {})).toEqual(
      {
        bcc: "ned@example.org",
        count: 1,
      },
    );
    await t.mutation(internal.friendsOfTheMovement.add, {
      email: "other@example.org",
      source: "manual",
    });
    expect(
      await importAll(
        [
          {
            email: "other@example.org",
            legacyId: "crm-1",
            source: "legacy-list",
          },
        ],
        "batch-conflict",
        false,
      ),
    ).toEqual({
      inserted: 0,
      updated: 0,
      unchanged: 0,
      skipped: 1,
    });
    expect(
      await t.query(internal.friendsOfTheMovement.reconcile, {
        emails: ["ned@example.org"],
        legacyIds: ["crm-1", "crm-2", "crm-missing"],
      }),
    ).toEqual({ total: 4, present: 3, missing: 1 });
    expect(
      await t.mutation(internal.friendsOfTheMovement.unsubscribe, {
        legacyId: "crm-2",
      }),
    ).toBe("updated");
  });

  it("leaves supporters untouched and schedules no email", async () => {
    await t.mutation(api.intake.registerInterest, {
      topic: "membership",
      email: "kay@example.org",
    });
    const before = await supporters();
    await importAll(
      [{ email: "kay@example.org", source: "legacy-list" }],
      "batch-s",
      false,
    );
    await t.mutation(internal.friendsOfTheMovement.add, {
      email: "lee@example.org",
      source: "zeffy",
    });
    await t.mutation(internal.friendsOfTheMovement.unsubscribe, {
      email: "lee@example.org",
    });
    await t.query(internal.friendsOfTheMovement.recipients, {});
    expect(await supporters()).toEqual(before);
    expect(await scheduled()).toHaveLength(0);
    const mail = await t.query(internal.supporters.emailableRecipients, {
      cursor: null,
    });
    expect(mail.recipients.map((item) => item.email)).toEqual([
      "kay@example.org",
    ]);
  });

  it("accepts optional tags on import and add, and merges them", async () => {
    expect(
      await importAll(
        [
          {
            email: "nia@example.org",
            source: "legacy-list",
            tags: ["community_choice"],
          },
        ],
        "batch-tags",
        false,
      ),
    ).toEqual({
      inserted: 1,
      updated: 0,
      unchanged: 0,
      skipped: 0,
    });
    expect(await friend("nia@example.org")).toMatchObject({
      tags: ["community_choice"],
    });
    expect(
      await t.mutation(internal.friendsOfTheMovement.add, {
        email: "nia@example.org",
        source: "manual",
        tags: ["manifund"],
      }),
    ).toBe("updated");
    expect(await friend("nia@example.org")).toMatchObject({
      tags: ["community_choice", "manifund"],
    });
  });
});
