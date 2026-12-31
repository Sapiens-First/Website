import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { internal } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import * as audiencesModule from "@/convex/audiences";
import * as friendsModule from "@/convex/friendsOfTheMovement";
import * as giftsModule from "@/convex/gifts";
import { isDonorGift } from "@/convex/audiences";
import { backend } from "./fakes";

vi.mock("@convex-dev/auth/server", async (importOriginal) =>
  (await import("./fakes")).convexAuthServer(importOriginal),
);

type Backend = ReturnType<typeof backend>;
let t: Backend;

beforeEach(() => {
  t = backend();
});

type GiftSeed = {
  friendId?: Id<"friendsOfTheMovement">;
  stage: "pipeline" | "committed" | "received" | "banked";
  type?: "grant" | "individual_donation" | "fiscal_sponsorship_fee";
  amountCents?: number;
  tags?: string[];
};

let seq = 0;
async function seedGift(gift: GiftSeed) {
  seq += 1;
  const amountCents = gift.amountCents ?? 5000;
  return t.run((ctx) =>
    ctx.db.insert("gifts", {
      ...(gift.friendId ? { friendId: gift.friendId } : {}),
      amountCents,
      currency: "USD",
      receivedOn: "2026-12-01",
      channel: "zeffy",
      fund: "general",
      stage: gift.stage,
      type: gift.type ?? "individual_donation",
      feeCents: 0,
      netCents: amountCents,
      mercuryMatched: false,
      source: "test",
      externalId: `g${seq}`,
      recordedAt: 0,
      ...(gift.tags ? { tags: gift.tags } : {}),
    }),
  );
}

async function seedFriend(email: string | undefined, status = "active") {
  return t.run((ctx) =>
    ctx.db.insert("friendsOfTheMovement", {
      ...(email ? { email } : { legacyId: `legacy-${email ?? seq++}` }),
      sources: ["legacy-list"],
      anonymous: false,
      status: status as "active" | "unsubscribed",
      addedAt: 0,
    }),
  );
}

function registered(mod: Record<string, unknown>) {
  return Object.entries(mod).filter(
    ([, value]) =>
      value !== null &&
      (typeof value === "function" || typeof value === "object") &&
      ["isQuery", "isMutation", "isAction", "isHttp"].some(
        (flag) => (value as Record<string, unknown>)[flag] === true,
      ),
  ) as [string, { isPublic?: boolean; isHttp?: boolean }][];
}

describe("audiences access", () => {
  it("exposes no public query, mutation or action over friends, gifts or audiences", () => {
    for (const mod of [audiencesModule, friendsModule, giftsModule]) {
      const fns = registered(mod as Record<string, unknown>);
      expect(fns.length).toBeGreaterThan(0);
      for (const [, fn] of fns) {
        if (fn.isHttp) continue;
        expect(fn.isPublic).toBeFalsy();
      }
    }
    for (const file of [
      "convex/audiences.ts",
      "convex/friendsOfTheMovement.ts",
      "convex/gifts.ts",
    ]) {
      const source = readFileSync(file, "utf8");
      expect(source).not.toMatch(/= (query|mutation|action)\(/);
      expect(source).not.toContain("scheduler");
    }
  });

  it("leaves a non-exec client caller nothing to call", () => {
    // Convex serves only public functions to website clients, signed in or
    // not; internal functions need the deployment admin or deploy key.
    for (const mod of [audiencesModule, friendsModule, giftsModule]) {
      for (const [name, fn] of registered(mod as Record<string, unknown>)) {
        if (fn.isHttp) continue;
        expect({
          name,
          internal: (fn as { isInternal?: boolean }).isInternal,
        }).toEqual({
          name,
          internal: true,
        });
      }
    }
    const generated = readFileSync("convex/_generated/api.d.ts", "utf8");
    expect(generated).toContain("audiences");
  });
});

describe("audiences", () => {
  it("counts a gift as a donor gift only when committed, received or banked and real", () => {
    const base = { type: "individual_donation" as const, amountCents: 100 };
    expect(isDonorGift({ ...base, stage: "committed" })).toBe(true);
    expect(isDonorGift({ ...base, stage: "received" })).toBe(true);
    expect(isDonorGift({ ...base, stage: "banked" })).toBe(true);
    expect(isDonorGift({ ...base, stage: "pipeline" })).toBe(false);
    expect(isDonorGift({ ...base, stage: "banked", tags: ["test"] })).toBe(
      false,
    );
    expect(isDonorGift({ ...base, stage: "banked", tags: ["refunded"] })).toBe(
      false,
    );
    expect(isDonorGift({ ...base, stage: "banked", amountCents: 0 })).toBe(
      false,
    );
    expect(
      isDonorGift({ ...base, stage: "banked", type: "fiscal_sponsorship_fee" }),
    ).toBe(false);
  });

  it("makes donors a subset of friends and leaves supporters untouched", async () => {
    const donor = await seedFriend("donor@example.com");
    const pledgeOnly = await seedFriend("pipeline@example.com");
    const tester = await seedFriend("test@example.com");
    await seedFriend("friend@example.com");
    await seedFriend(undefined);
    const optedOut = await seedFriend("gone@example.com", "unsubscribed");
    await seedGift({ friendId: donor, stage: "banked" });
    await seedGift({ friendId: donor, stage: "received" });
    await seedGift({ friendId: pledgeOnly, stage: "pipeline" });
    await seedGift({ friendId: tester, stage: "banked", tags: ["test"] });
    await seedGift({ friendId: optedOut, stage: "committed" });
    await seedGift({ stage: "banked" });
    const before = await t.run((ctx) => ctx.db.query("supporters").collect());

    const counts = await t.query(internal.audiences.counts, {});
    expect(counts.friends).toEqual({
      total: 6,
      active: 5,
      withEmail: 5,
      sendable: 4,
    });
    expect(counts.donors).toEqual({
      total: 2,
      active: 1,
      withEmail: 2,
      sendable: 1,
    });
    expect(counts.donorGiftsWithoutFriend).toBe(1);

    const donors = await t.query(internal.audiences.recipients, {
      audience: "donors",
    });
    expect(donors).toEqual({ bcc: "donor@example.com", count: 1 });
    const friends = await t.query(internal.audiences.recipients, {
      audience: "friends",
    });
    expect(friends.count).toBe(4);
    for (const email of donors.bcc.split(","))
      expect(friends.bcc).toContain(email);

    expect(await t.query(internal.audiences.isDonor, { friendId: donor })).toBe(
      true,
    );
    expect(
      await t.query(internal.audiences.isDonor, { friendId: pledgeOnly }),
    ).toBe(false);

    const after = await t.run((ctx) => ctx.db.query("supporters").collect());
    expect(after).toEqual(before);
    const jobs = await t.run((ctx) =>
      ctx.db.system.query("_scheduled_functions").collect(),
    );
    expect(jobs).toHaveLength(0);
  });
});
