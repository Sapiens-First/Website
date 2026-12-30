import { beforeEach, describe, expect, it } from "vitest";
import { internal } from "@/convex/_generated/api";
import { backend, seedMember } from "./fakes";

let t: ReturnType<typeof backend>;

beforeEach(() => {
  t = backend();
});

describe("assignment user id backfill", () => {
  it("fills userId from the profile and leaves a second run unchanged", async () => {
    const userId = await seedMember(t, "holder-1");
    await t.run((ctx) =>
      ctx.db.insert("assignments", {
        legacyId: "A-1",
        governanceId: "G-1",
        profileLegacyId: "holder-1",
        assignmentType: "Energizer",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      }),
    );
    expect(
      await t.mutation(internal.assignmentUsers.backfill, {
        dryRun: true,
        cursor: null,
      }),
    ).toMatchObject({ updated: 1, unchanged: 0, skipped: 0, isDone: true });
    const before = await t.run((ctx) => ctx.db.query("assignments").unique());
    expect(before?.userId).toBeUndefined();
    expect(
      await t.mutation(internal.assignmentUsers.backfill, {
        dryRun: false,
        cursor: null,
      }),
    ).toMatchObject({ updated: 1, unchanged: 0, skipped: 0 });
    expect(
      await t.mutation(internal.assignmentUsers.backfill, {
        dryRun: false,
        cursor: null,
      }),
    ).toMatchObject({ updated: 0, unchanged: 1, skipped: 0 });
    const after = await t.run((ctx) => ctx.db.query("assignments").unique());
    expect(after?.userId).toBe(userId);
    expect(after?.profileLegacyId).toBe("holder-1");
  });

  it("records the user id when the administrator role is granted", async () => {
    const userId = await seedMember(t, "admin-2");
    await t.run((ctx) =>
      ctx.db.insert("clock", { key: "today", today: "2026-12-19" }),
    );
    await t.mutation(internal.admin.setWebsiteAdministrator, {
      userId,
      grant: true,
    });
    const row = await t.run((ctx) =>
      ctx.db
        .query("assignments")
        .withIndex("by_userId", (q) => q.eq("userId", userId))
        .unique(),
    );
    expect(row).toMatchObject({
      governanceId: "G-900",
      profileLegacyId: "admin-2",
      userId,
    });
  });

  it("reconciles the backfill and undoes only matching user ids", async () => {
    const userId = await seedMember(t, "holder-1");
    await t.run((ctx) =>
      ctx.db.insert("assignments", {
        legacyId: "A-3",
        governanceId: "G-1",
        profileLegacyId: "holder-1",
        assignmentType: "Energizer",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      }),
    );
    expect(await t.query(internal.assignmentUsers.reconcile, {})).toEqual({
      total: 1,
      present: 0,
      missing: 1,
    });
    await t.mutation(internal.assignmentUsers.backfill, {
      dryRun: false,
      cursor: null,
    });
    expect(await t.query(internal.assignmentUsers.reconcile, {})).toEqual({
      total: 1,
      present: 1,
      missing: 0,
    });
    expect(
      await t.mutation(internal.assignmentUsers.undoBackfill, {
        dryRun: true,
        cursor: null,
      }),
    ).toMatchObject({ updated: 1, unchanged: 0 });
    expect(
      (await t.run((ctx) => ctx.db.query("assignments").unique()))?.userId,
    ).toBe(userId);
    await t.mutation(internal.assignmentUsers.undoBackfill, {
      dryRun: false,
      cursor: null,
    });
    expect(
      (await t.run((ctx) => ctx.db.query("assignments").unique()))?.userId,
    ).toBeUndefined();
    expect(
      await t.mutation(internal.assignmentUsers.undoBackfill, {
        dryRun: false,
        cursor: null,
      }),
    ).toMatchObject({ updated: 0, unchanged: 1 });
  });

  it("skips an assignment whose profile is missing", async () => {
    await t.run((ctx) =>
      ctx.db.insert("assignments", {
        legacyId: "A-2",
        governanceId: "G-1",
        profileLegacyId: "missing",
        assignmentType: "Energizer",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      }),
    );
    expect(
      await t.mutation(internal.assignmentUsers.backfill, {
        dryRun: false,
        cursor: null,
      }),
    ).toMatchObject({ updated: 0, skipped: 1 });
  });
});
