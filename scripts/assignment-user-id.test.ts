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

  it("fills a missing user id on an existing administrator assignment", async () => {
    const userId = await seedMember(t, "admin-2");
    await t.run(async (ctx) => {
      await ctx.db.insert("clock", { key: "today", today: "2026-12-19" });
      await ctx.db.insert("governance", {
        publicId: "G-900",
        name: "Website administrator",
        type: "Role",
        status: "Active",
        hasTarget: false,
      });
      await ctx.db.insert("assignments", {
        legacyId: "admin-assignment",
        governanceId: "G-900",
        profileLegacyId: "admin-2",
        assignmentType: "Energizer",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      });
    });
    await t.mutation(internal.admin.setWebsiteAdministrator, {
      userId,
      grant: true,
    });
    const row = await t.run((ctx) => ctx.db.query("assignments").unique());
    expect(row?.userId).toBe(userId);
    expect(row?.userIdBackfilled).toBeUndefined();
  });

  it("writes the user id on import and keeps it when the profile is missing", async () => {
    const userId = await seedMember(t, "holder-1");
    const assignment = {
      id: "A-4",
      governance_id: "G-1",
      profile_id: "holder-1",
      assignment_type: "Energizer" as const,
      started_at: "2026-01-01",
      created_at: "2026-01-01T00:00:00.000Z",
    };
    const empty = {
      accounts: [],
      profiles: [],
      governance: [],
      discord: [],
      interests: [],
      signatures: [],
    };
    await t.mutation(internal.importRecords.load, {
      ...empty,
      assignments: [assignment],
    });
    expect(
      (await t.run((ctx) => ctx.db.query("assignments").unique()))?.userId,
    ).toBe(userId);
    await t.run(async (ctx) => {
      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_legacyId", (q) => q.eq("legacyId", "holder-1"))
        .unique();
      if (profile) await ctx.db.delete(profile._id);
    });
    await t.mutation(internal.importRecords.load, {
      ...empty,
      assignments: [{ ...assignment, started_at: "2026-02-01" }],
    });
    expect(
      (await t.run((ctx) => ctx.db.query("assignments").unique()))?.userId,
    ).toBe(userId);
  });

  it("keeps the backfill marker across a re-import of the same holder", async () => {
    await seedMember(t, "holder-1");
    await t.run((ctx) =>
      ctx.db.insert("assignments", {
        legacyId: "A-5",
        governanceId: "G-1",
        profileLegacyId: "holder-1",
        assignmentType: "Energizer",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      }),
    );
    await t.mutation(internal.assignmentUsers.backfill, {
      dryRun: false,
      cursor: null,
    });
    await t.mutation(internal.importRecords.load, {
      accounts: [],
      profiles: [],
      governance: [],
      assignments: [
        {
          id: "A-5",
          governance_id: "G-1",
          profile_id: "holder-1",
          assignment_type: "Energizer",
          started_at: "2026-02-01",
          created_at: "2026-01-01T00:00:00.000Z",
        },
      ],
      discord: [],
      interests: [],
      signatures: [],
    });
    expect(
      (await t.run((ctx) => ctx.db.query("assignments").unique()))
        ?.userIdBackfilled,
    ).toBe(true);
    await t.mutation(internal.assignmentUsers.undoBackfill, {
      dryRun: false,
      cursor: null,
    });
    expect(
      (await t.run((ctx) => ctx.db.query("assignments").unique()))?.userId,
    ).toBeUndefined();
  });

  it("drops the stored user id when the imported holder changes and is missing", async () => {
    const userId = await seedMember(t, "holder-1");
    await t.run((ctx) =>
      ctx.db.insert("assignments", {
        legacyId: "A-6",
        governanceId: "G-1",
        profileLegacyId: "holder-1",
        userId,
        assignmentType: "Energizer",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      }),
    );
    await t.mutation(internal.importRecords.load, {
      accounts: [],
      profiles: [],
      governance: [],
      assignments: [
        {
          id: "A-6",
          governance_id: "G-1",
          profile_id: "holder-2",
          assignment_type: "Energizer",
          started_at: "2026-01-01",
          created_at: "2026-01-01T00:00:00.000Z",
        },
      ],
      discord: [],
      interests: [],
      signatures: [],
    });
    const row = await t.run((ctx) => ctx.db.query("assignments").unique());
    expect(row?.profileLegacyId).toBe("holder-2");
    expect(row?.userId).toBeUndefined();
  });

  it("does not undo a user id written by the administrator grant", async () => {
    const userId = await seedMember(t, "admin-2");
    await t.run((ctx) =>
      ctx.db.insert("clock", { key: "today", today: "2026-12-19" }),
    );
    await t.mutation(internal.admin.setWebsiteAdministrator, {
      userId,
      grant: true,
    });
    await t.mutation(internal.assignmentUsers.undoBackfill, {
      dryRun: false,
      cursor: null,
    });
    expect(
      (await t.run((ctx) => ctx.db.query("assignments").unique()))?.userId,
    ).toBe(userId);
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
