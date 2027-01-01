import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { AUTH_JWT_COOKIE } from "@convex-dev/auth/ssr";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "@/convex/_generated/api";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { config, proxy } from "../proxy";
import { auth, backend, convex, form, seedMember } from "./fakes";
import {
  callFill,
  defaultGoal,
  districtCount,
  districtRows,
  emptySummary,
  filterRows,
  memberFor,
  movingGoal,
  progressPath,
  sortRows,
} from "@/lib/action/progress";
import districtMaps from "@/lib/action/district-maps.json";
import { progressPublic } from "@/lib/flags";
import { navGroups } from "@/lib/navigation";
import { site } from "@/lib/site";
import {
  saveProgressGoal,
  saveProgressPublic,
} from "@/app/(site)/action/progress/actions";
import { passesBotCheck } from "@/lib/validation";

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/headers", async () => (await import("./fakes")).nextHeaders);
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("convex/nextjs", async () => (await import("./fakes")).convexNextjs);
vi.mock("@/lib/convex", async (importOriginal) =>
  (await import("./fakes")).convexLib(importOriginal),
);
vi.mock("@convex-dev/auth/server", async (importOriginal) =>
  (await import("./fakes")).convexAuthServer(importOriginal),
);
vi.mock("@/lib/validation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/validation")>()),
  passesBotCheck: vi.fn(async () => true),
}));

let t: ReturnType<typeof backend>;

async function seedAdmin() {
  const userId = await seedMember(t, "admin-1");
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
      profileLegacyId: "admin-1",
      assignmentType: "Energizer",
      startedAt: "2026-01-01",
      createdAt: 0,
      open: true,
    });
  });
  auth.userId = userId;
  return userId;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  convex.reset();
  t = backend();
});

describe("moving call goal", () => {
  it("starts at the configured target and steps up once reached", () => {
    expect(movingGoal(0, 100, 100)).toBe(100);
    expect(movingGoal(99, 100, 100)).toBe(100);
    expect(movingGoal(100, 100, 100)).toBe(200);
    expect(movingGoal(199, 100, 100)).toBe(200);
    expect(movingGoal(200, 100, 100)).toBe(300);
    expect(movingGoal(50, 50, 25)).toBe(75);
    expect(movingGoal(74, 50, 25)).toBe(75);
    expect(movingGoal(75, 50, 25)).toBe(100);
  });

  it("keeps a usable default when settings are missing", () => {
    expect(defaultGoal).toEqual({ startGoal: 100, step: 100 });
    expect(emptySummary().goal.current).toBe(100);
    expect(emptySummary().assembly).toHaveLength(80);
    expect(emptySummary().senate).toHaveLength(40);
    expect(emptySummary().confirmedCalls).toBe(0);
  });
});

describe("district maps and legislators", () => {
  it("covers every Assembly and Senate district", () => {
    expect(districtMaps.assembly.map((row) => row.district)).toEqual(
      Array.from({ length: 80 }, (_, index) => index + 1),
    );
    expect(districtMaps.senate.map((row) => row.district)).toEqual(
      Array.from({ length: 40 }, (_, index) => index + 1),
    );
    expect(districtMaps.assembly.every((row) => row.d.startsWith("M"))).toBe(
      true,
    );
    expect(districtMaps.viewBox).toMatch(/^0 0 \d+ \d+$/);
    expect(districtCount).toEqual({ assembly: 80, senate: 40 });
  });

  it("joins legislator names and treats zero calls as uncalled", () => {
    const rows = districtRows("assembly", emptySummary().assembly);
    expect(rows).toHaveLength(80);
    expect(rows.every((row) => !row.called && row.calls === 0)).toBe(true);
    expect(memberFor("assembly", 1)?.name).toBe("Heather Hadwick");
    expect(rows[0]).toMatchObject({
      district: 1,
      name: "Heather Hadwick",
      party: "R",
    });
    expect(memberFor("senate", 11)?.name).toBe("Scott Wiener");
    expect(callFill(0, 4)).toBe("fill-muted");
    expect(callFill(4, 4)).toBe("fill-navy");
  });

  it("filters and sorts the breakdown without dropping districts", () => {
    const rows = districtRows("senate", [
      { district: 11, calls: 3, clicks: 1 },
      { district: 2, calls: 0, clicks: 4 },
    ]);
    expect(
      filterRows(rows, "wiener", "all").map((row) => row.district),
    ).toEqual([11]);
    expect(filterRows(rows, "", "called").map((row) => row.district)).toEqual([
      11,
    ]);
    expect(filterRows(rows, "", "uncalled")).toHaveLength(39);
    expect(sortRows(rows, "calls", "desc")[0].district).toBe(11);
  });
});

describe("progress Convex access", () => {
  it("hides aggregates from signed-out visitors and members", async () => {
    await expect(t.query(api.progress.summary, {})).rejects.toThrow();
    const member = await seedMember(t, "member-1");
    await t.run((ctx) => ctx.db.patch(member, { email: "member@example.org" }));
    auth.userId = member;
    expect(await t.query(api.progress.access, {})).toEqual({
      allowed: false,
      admin: false,
      public: false,
    });
    await expect(t.query(api.progress.summary, {})).rejects.toThrow();
  });

  it("returns only aggregate counts to an admin", async () => {
    await seedAdmin();
    const signupId = await t.run((ctx) =>
      ctx.db.insert("signups", {
        first: "Ada",
        last: "Lovelace",
        email: "ada@example.org",
        zip: "90001",
        assembly: 57,
        senate: 33,
        otherDistricts: "",
        page: "take-action",
      }),
    );
    const log = {
      official: "Secret Name",
      signup: signupId,
      elapsed: 5000,
    };
    await t.mutation(api.forms.addCall, {
      ...log,
      kind: "call",
      office: "assembly",
      district: "57",
    });
    await t.mutation(api.forms.addCall, {
      ...log,
      kind: "click",
      office: "assembly",
      district: "57",
    });
    await t.mutation(api.forms.addCall, {
      kind: "call",
      office: "governor",
      district: "",
      official: "Xavier Becerra (email)",
      elapsed: 5000,
    });
    await t.mutation(api.forms.addCall, {
      kind: "call",
      office: "senate",
      district: "33",
      official: "Secret Senator",
      elapsed: 5000,
    });
    const summary = await t.query(api.progress.summary, {});
    expect(summary.confirmedCalls).toBe(3);
    expect(summary.clicks).toBe(1);
    expect(summary.governorCalls).toBe(1);
    expect(summary.assembly.find((row) => row.district === 57)).toEqual({
      district: 57,
      calls: 1,
      clicks: 1,
    });
    expect(summary.senate.find((row) => row.district === 33)?.calls).toBe(1);
    expect(summary.assemblyCalled).toBe(1);
    expect(summary.goal.current).toBe(100);
    const payload = JSON.stringify(summary);
    expect(payload).not.toContain("signup");
    expect(payload).not.toContain("userId");
    expect(payload).not.toContain("ada@example.org");
    expect(payload).not.toContain("Secret");
    expect(payload).not.toContain("Lovelace");
    expect(payload).not.toContain("90001");
  });

  it("lets an admin change the goal and open public aggregate reads", async () => {
    await seedAdmin();
    expect(
      await t.mutation(api.progress.setGoal, { startGoal: 40, step: 20 }),
    ).toEqual({ startGoal: 40, step: 20 });
    await t.mutation(api.forms.addCall, {
      kind: "call",
      office: "governor",
      district: "",
      official: "Xavier Becerra (email)",
      elapsed: 5000,
    });
    expect((await t.query(api.progress.summary, {})).goal).toEqual({
      startGoal: 40,
      step: 20,
      current: 40,
    });
    await t.mutation(api.progress.setPublic, { public: true });
    auth.userId = null;
    expect(await t.query(api.progress.access, {})).toMatchObject({
      allowed: true,
      public: true,
    });
    expect((await t.query(api.progress.summary, {})).confirmedCalls).toBe(1);
  });

  it("refuses goal changes from non-admins", async () => {
    await expect(
      t.mutation(api.progress.setGoal, { startGoal: 10, step: 10 }),
    ).rejects.toThrow();
  });

  it("rebuilds aggregate counts from existing call rows", async () => {
    await seedAdmin();
    await t.run((ctx) =>
      ctx.db.insert("calls", {
        kind: "call",
        office: "Assembly",
        district: 12,
        official: "Secret Name",
      }),
    );
    await expect(t.query(api.progress.summary, {})).rejects.toThrow();
    await t.mutation(api.forms.addCall, {
      kind: "call",
      office: "assembly",
      district: "12",
      official: "Secret Name",
      elapsed: 5000,
    });
    await expect(t.query(api.progress.summary, {})).rejects.toThrow();
    await t.mutation(internal.progress.rebuildCounts, {});
    vi.useFakeTimers();
    await t.finishAllScheduledFunctions(() => vi.runAllTimers());
    vi.useRealTimers();
    const summary = await t.query(api.progress.summary, {});
    expect(summary.confirmedCalls).toBe(2);
    expect(summary.assembly.find((row) => row.district === 12)?.calls).toBe(2);
    expect(JSON.stringify(summary)).not.toContain("Secret");
  });

  it("pages a rebuild and ignores an overlapping restart", async () => {
    await seedAdmin();
    await t.run(async (ctx) => {
      for (let i = 0; i < 501; i += 1)
        await ctx.db.insert("calls", {
          kind: "call",
          office: "Governor",
          district: null,
          official: "Xavier Becerra (email)",
        });
    });
    await t.mutation(internal.progress.rebuildCounts, {});
    await t.mutation(internal.progress.rebuildCounts, {});
    vi.useFakeTimers();
    await t.finishAllScheduledFunctions(() => vi.runAllTimers());
    vi.useRealTimers();
    expect((await t.query(api.progress.summary, {})).confirmedCalls).toBe(501);
    await t.run((ctx) =>
      ctx.db.insert("calls", {
        kind: "call",
        office: "Governor",
        district: null,
        official: "Xavier Becerra (email)",
      }),
    );
    await t.mutation(internal.progress.rebuildCounts, {});
    vi.useFakeTimers();
    await t.finishAllScheduledFunctions(() => vi.runAllTimers());
    vi.useRealTimers();
    expect((await t.query(api.progress.summary, {})).confirmedCalls).toBe(502);
  });

  it("keeps a call that arrives while a rebuild is still paging", async () => {
    await seedAdmin();
    await t.mutation(api.forms.addCall, {
      kind: "call",
      office: "governor",
      district: "",
      official: "Xavier Becerra (email)",
      elapsed: 5000,
    });
    await t.run(async (ctx) => {
      for (let i = 0; i < 500; i += 1)
        await ctx.db.insert("calls", {
          kind: "call",
          office: "Governor",
          district: null,
          official: "Xavier Becerra (email)",
        });
    });
    await t.mutation(internal.progress.rebuildCounts, {});
    await t.mutation(api.forms.addCall, {
      kind: "call",
      office: "governor",
      district: "",
      official: "Xavier Becerra (email)",
      elapsed: 5000,
    });
    vi.useFakeTimers();
    await t.finishAllScheduledFunctions(() => vi.runAllTimers());
    vi.useRealTimers();
    expect((await t.query(api.progress.summary, {})).governorCalls).toBe(502);
  });

  it("keeps a call logged after a rebuild has been running for 15 minutes", async () => {
    await seedAdmin();
    await t.run(async (ctx) => {
      for (let i = 0; i < 501; i += 1)
        await ctx.db.insert("calls", {
          kind: "call",
          office: "Governor",
          district: null,
          official: "Xavier Becerra (email)",
        });
    });
    await t.mutation(internal.progress.rebuildCounts, {});
    const staging = await t.run((ctx) =>
      ctx.db
        .query("progressCounts")
        .withIndex("by_key", (q) => q.eq("key", "special-session-rebuild"))
        .unique(),
    );
    const rebuildId = staging?.rebuildId ?? "";
    await t.mutation(internal.progress.rebuildCounts, {
      cursor: null,
      rebuildId,
    });
    await t.run(async (ctx) => {
      const row = await ctx.db
        .query("progressCounts")
        .withIndex("by_key", (q) => q.eq("key", "special-session-rebuild"))
        .unique();
      if (row)
        await ctx.db.patch(row._id, {
          rebuildStartedAt: Date.now() - 16 * 60 * 1000,
        });
    });
    await t.mutation(api.forms.addCall, {
      kind: "call",
      office: "governor",
      district: "",
      official: "Xavier Becerra (email)",
      elapsed: 5000,
    });
    vi.useFakeTimers();
    await t.finishAllScheduledFunctions(() => vi.runAllTimers());
    vi.useRealTimers();
    expect((await t.query(api.progress.summary, {})).confirmedCalls).toBe(502);
  });

  it("does not count a rebuild page again when that page runs twice", async () => {
    await seedAdmin();
    await t.run(async (ctx) => {
      for (let i = 0; i < 501; i += 1)
        await ctx.db.insert("calls", {
          kind: "call",
          office: "Governor",
          district: null,
          official: "Xavier Becerra (email)",
        });
    });
    await t.mutation(internal.progress.rebuildCounts, {});
    const staging = await t.run((ctx) =>
      ctx.db
        .query("progressCounts")
        .withIndex("by_key", (q) => q.eq("key", "special-session-rebuild"))
        .unique(),
    );
    const rebuildId = staging?.rebuildId ?? "";
    await t.mutation(internal.progress.rebuildCounts, {
      cursor: null,
      rebuildId,
    });
    await t.mutation(internal.progress.rebuildCounts, {
      cursor: null,
      rebuildId,
    });
    vi.useFakeTimers();
    await t.finishAllScheduledFunctions(() => vi.runAllTimers());
    vi.useRealTimers();
    expect((await t.query(api.progress.summary, {})).confirmedCalls).toBe(501);
  });

  it("ignores an earlier rebuild page after the cursor has moved", async () => {
    await seedAdmin();
    await t.run(async (ctx) => {
      for (let i = 0; i < 501; i += 1)
        await ctx.db.insert("calls", {
          kind: "call",
          office: "Governor",
          district: null,
          official: "Xavier Becerra (email)",
        });
    });
    await t.mutation(internal.progress.rebuildCounts, {});
    const staging = await t.run((ctx) =>
      ctx.db
        .query("progressCounts")
        .withIndex("by_key", (q) => q.eq("key", "special-session-rebuild"))
        .unique(),
    );
    const rebuildId = staging?.rebuildId ?? "";
    await t.mutation(internal.progress.rebuildCounts, {
      cursor: null,
      rebuildId,
    });
    const moved = await t.run((ctx) =>
      ctx.db
        .query("progressCounts")
        .withIndex("by_key", (q) => q.eq("key", "special-session-rebuild"))
        .unique(),
    );
    expect(moved?.rebuildCursor).toEqual(expect.any(String));
    expect(
      await t.mutation(internal.progress.rebuildCounts, {
        cursor: null,
        rebuildId,
      }),
    ).toMatchObject({ skipped: true, isDone: false });
    await t.mutation(internal.progress.rebuildCounts, {
      cursor: moved?.rebuildCursor,
      rebuildId,
    });
    expect(
      await t.mutation(internal.progress.rebuildCounts, {
        cursor: null,
        rebuildId,
      }),
    ).toMatchObject({ skipped: true });
    vi.useFakeTimers();
    await t.finishAllScheduledFunctions(() => vi.runAllTimers());
    vi.useRealTimers();
    expect((await t.query(api.progress.summary, {})).confirmedCalls).toBe(501);
  });

  it("treats a current website administrator assignment as admin", async () => {
    await seedAdmin();
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: true,
      allowed: true,
    });
  });

  it("does not treat an ended or future assignment as admin", async () => {
    const userId = await seedAdmin();
    await t.run(async (ctx) => {
      const row = await ctx.db
        .query("assignments")
        .withIndex("by_governance", (q) => q.eq("governanceId", "G-900"))
        .unique();
      if (row) await ctx.db.patch(row._id, { endedAt: "2026-12-19" });
    });
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: false,
    });
    await t.run(async (ctx) => {
      const row = await ctx.db
        .query("assignments")
        .withIndex("by_governance", (q) => q.eq("governanceId", "G-900"))
        .unique();
      if (row)
        await ctx.db.patch(row._id, {
          startedAt: "2026-12-20",
          endedAt: undefined,
        });
    });
    auth.userId = userId;
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: false,
    });
  });

  it("does not treat another role or the Staff label as admin", async () => {
    const userId = await seedMember(t, "member-1");
    await t.run(async (ctx) => {
      await ctx.db.insert("clock", { key: "today", today: "2026-12-19" });
      await ctx.db.insert("governance", {
        publicId: "G-901",
        name: "Organizer",
        type: "Role",
        status: "Active",
        hasTarget: false,
      });
      await ctx.db.insert("assignments", {
        legacyId: "other-role",
        governanceId: "G-901",
        profileLegacyId: "member-1",
        assignmentType: "Energizer",
        engagementLevel: "Staff",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      });
    });
    auth.userId = userId;
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: false,
      allowed: false,
    });
  });

  it("still treats a current holder as admin after 101 other assignments", async () => {
    const userId = await seedAdmin();
    await t.run(async (ctx) => {
      for (let i = 0; i < 101; i += 1)
        await ctx.db.insert("assignments", {
          legacyId: `other-${i}`,
          governanceId: "G-901",
          profileLegacyId: "admin-1",
          assignmentType: "Energizer",
          startedAt: "2026-01-01",
          createdAt: 0,
          open: true,
        });
    });
    auth.userId = userId;
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: true,
      allowed: true,
    });
  });

  it("still treats a current holder as admin after 100 ended assignments", async () => {
    const userId = await seedMember(t, "admin-1");
    await t.run(async (ctx) => {
      await ctx.db.insert("clock", { key: "today", today: "2026-12-19" });
      await ctx.db.insert("governance", {
        publicId: "G-900",
        name: "Website administrator",
        type: "Role",
        status: "Active",
        hasTarget: false,
      });
      for (let i = 0; i < 100; i += 1)
        await ctx.db.insert("assignments", {
          legacyId: `ended-${i}`,
          governanceId: "G-900",
          profileLegacyId: `former-${i}`,
          assignmentType: "Energizer",
          startedAt: "2026-01-01",
          endedAt: "2026-06-01",
          createdAt: 0,
          open: false,
        });
      await ctx.db.insert("assignments", {
        legacyId: "admin-assignment",
        governanceId: "G-900",
        profileLegacyId: "admin-1",
        assignmentType: "Energizer",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      });
    });
    auth.userId = userId;
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: true,
      allowed: true,
    });
    await t.mutation(internal.admin.setWebsiteAdministrator, {
      userId,
      grant: true,
    });
    const current = await t.run(async (ctx) =>
      (
        await ctx.db
          .query("assignments")
          .withIndex("by_profile", (q) => q.eq("profileLegacyId", "admin-1"))
          .collect()
      ).filter((row) => row.governanceId === "G-900" && !row.endedAt),
    );
    expect(current).toHaveLength(1);
  });

  it("sees a second current holder past 100 ended assignments", async () => {
    const first = await seedMember(t, "admin-1");
    const second = await seedMember(t, "admin-3");
    await t.run(async (ctx) => {
      await ctx.db.insert("clock", { key: "today", today: "2026-12-19" });
      await ctx.db.insert("governance", {
        publicId: "G-900",
        name: "Website administrator",
        type: "Role",
        status: "Active",
        hasTarget: false,
      });
      for (let i = 0; i < 100; i += 1)
        await ctx.db.insert("assignments", {
          legacyId: `ended-${i}`,
          governanceId: "G-900",
          profileLegacyId: `former-${i}`,
          assignmentType: "Energizer",
          startedAt: "2026-01-01",
          endedAt: "2026-06-01",
          createdAt: 0,
          open: false,
        });
      await ctx.db.insert("assignments", {
        legacyId: "admin-assignment",
        governanceId: "G-900",
        profileLegacyId: "admin-1",
        assignmentType: "Energizer",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      });
      await ctx.db.insert("assignments", {
        legacyId: "admin-3-assignment",
        governanceId: "G-900",
        profileLegacyId: "admin-3",
        assignmentType: "Energizer",
        startedAt: "2026-01-01",
        createdAt: 0,
        open: true,
      });
    });
    await t.mutation(internal.admin.setWebsiteAdministrator, {
      userId: first,
      grant: false,
    });
    auth.userId = first;
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: false,
    });
    auth.userId = second;
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: true,
    });
  });

  it("grants the role from the CLI helper and refuses to remove the last admin", async () => {
    const userId = await seedMember(t, "admin-2");
    await t.run((ctx) =>
      ctx.db.insert("clock", { key: "today", today: "2026-12-19" }),
    );
    await t.mutation(internal.admin.setWebsiteAdministrator, {
      userId,
      grant: true,
    });
    auth.userId = userId;
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: true,
      allowed: true,
    });
    await expect(
      t.mutation(internal.admin.setWebsiteAdministrator, {
        userId,
        grant: false,
      }),
    ).rejects.toThrow();
    expect(await t.query(api.progress.access, {})).toMatchObject({
      admin: true,
    });
  });
});

describe("admin progress actions", () => {
  it("saves a valid goal through Convex", async () => {
    convex.on("progress:setGoal", () => ({ startGoal: 80, step: 40 }));
    expect(
      await saveProgressGoal(
        { message: "" },
        form({ startGoal: "80", step: "40" }),
      ),
    ).toEqual({ message: "Goal saved.", saved: true });
    expect(convex.called("progress:setGoal")[0]?.args).toEqual({
      startGoal: 80,
      step: 40,
    });
  });

  it("rejects bots before saving a goal or the public switch", async () => {
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    expect(
      await saveProgressGoal(
        { message: "" },
        form({ startGoal: "80", step: "40" }),
      ),
    ).toEqual({ message: "Something went wrong. Please try again." });
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    expect(
      await saveProgressPublic({ message: "" }, form({ public: "true" })),
    ).toEqual({ message: "Something went wrong. Please try again." });
    expect(convex.called("progress:setGoal")).toEqual([]);
    expect(convex.called("progress:setPublic")).toEqual([]);
    expect(readFileSync("instrumentation-client.ts", "utf8")).toContain(
      '"/action/progress"',
    );
  });

  it("rejects a bad goal and a failed public switch", async () => {
    expect(
      await saveProgressGoal(
        { message: "" },
        form({ startGoal: "0", step: "10" }),
      ),
    ).toEqual({ message: "Enter whole numbers of 1 or more." });
    convex.on("progress:setPublic", () => {
      throw new Error("nope");
    });
    expect(
      await saveProgressPublic({ message: "" }, form({ public: "true" })),
    ).toEqual({ message: "Something went wrong. Please try again." });
  });
});

describe("admin-only progress route", () => {
  it("stays unpublished by default", () => {
    expect(progressPublic).toBe(false);
    expect(progressPath).toBe("/action/progress");
  });

  it("is omitted from the menu, sitemap and robots allow rules", async () => {
    const hrefs = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    expect(hrefs).not.toContain(progressPath);
    expect(sitemap().map((entry) => new URL(entry.url).pathname)).not.toContain(
      progressPath,
    );
    expect(robots().rules).toMatchObject({
      disallow: expect.arrayContaining([progressPath]),
    });
    expect(config.matcher).toEqual(expect.arrayContaining([progressPath]));
    const hidden = await proxy(
      new NextRequest(`https://sapiensfirst.org${progressPath}`),
    );
    expect(hidden.headers.get("x-middleware-rewrite")).toBe(
      "https://sapiensfirst.org/404",
    );
    expect(hidden.headers.get("Cache-Control")).toBe("private, no-store");
    const signedIn = await proxy(
      new NextRequest(`https://sapiensfirst.org${progressPath}`, {
        headers: { cookie: `${AUTH_JWT_COOKIE}=jwt` },
      }),
    );
    expect(signedIn.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("answers visitors who are not admins with not found", async () => {
    convex.on("progress:access", () => ({
      allowed: false,
      admin: false,
      public: false,
    }));
    const page = await import("@/app/(site)/action/progress/page");
    await expect(page.default()).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
    expect(page.metadata.robots).toEqual({ index: false, follow: false });
    expect(page.dynamic).toBe("force-dynamic");
  });

  it("answers a failed access check with not found while unpublished", async () => {
    convex.on("progress:access", () => {
      throw new Error("offline");
    });
    const page = await import("@/app/(site)/action/progress/page");
    await expect(page.default()).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
  });

  it("shows unavailable when an admin's counts cannot be loaded", async () => {
    convex.on("progress:access", () => ({
      allowed: true,
      admin: true,
      public: false,
    }));
    convex.on("progress:prepare", () => {
      throw new Error("offline");
    });
    const page = await import("@/app/(site)/action/progress/page");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const html = renderToStaticMarkup(await page.default());
    expect(html).toContain("Progress is not available right now");
    expect(html).toContain("Admin only");
  });

  it("does not link to the progress page from public action copy", () => {
    const source = [
      "app/(site)/action/page.tsx",
      "app/(site)/action/more-info/page.tsx",
      "app/(site)/action/take-action/page.tsx",
      "lib/navigation.ts",
    ]
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    expect(source).not.toMatch(/href=["'`]\/action\/progress/);
    expect(site.url).toContain("sapiensfirst.org");
  });
});
