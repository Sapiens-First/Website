import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FunctionArgs } from "convex/server";
import { api } from "@/convex/_generated/api";
import { campaignId } from "@/convex/schema";
import { backend, convex, form } from "./fakes";
import { passesBotCheck } from "@/lib/validation";
import { campaigns, type CampaignId } from "@/lib/campaigns";
import { saveCampaignSignature } from "@/app/(site)/campaigns/actions";

vi.mock("convex/nextjs", async () => (await import("./fakes")).convexNextjs);
vi.mock("@/lib/validation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/validation")>()),
  passesBotCheck: vi.fn(async () => true),
}));

let t: ReturnType<typeof backend>;

describe("campaigns", () => {
  it("match the slugs the database accepts", () => {
    expect(campaignId.members.map((member) => member.value).sort()).toEqual(
      [...Object.keys(campaigns), "email-newsom"].sort(),
    );
  });

  it("have every field a campaign page needs", () => {
    for (const campaign of Object.values(campaigns)) {
      expect(campaign.title).not.toBe("");
      expect(campaign.points).toHaveLength(3);
      expect(campaign.letter.length).toBeGreaterThan(2);
    }
  });
});

describe("saveCampaignSignature", () => {
  const campaignIdValue = Object.keys(campaigns)[0] as CampaignId;
  const signature = {
    campaignId: campaignIdValue as string,
    agreed: "on",
    email: "ada@example.org",
    name: "Ada",
    zip: "94103",
    phone: "",
  };
  const failed = {
    message: "We couldn’t record your support. Please try again.",
  };
  const sign = (entries: Record<string, string>) =>
    saveCampaignSignature({ message: "" }, form(entries));

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    convex.reset();
    t = backend();
    convex.on("intake:signCampaign", (args) =>
      t.mutation(
        api.intake.signCampaign,
        args as FunctionArgs<typeof api.intake.signCampaign>,
      ),
    );
  });

  it.each([
    ["an unknown campaign", { campaignId: "not-a-campaign" }],
    ["an inherited property", { campaignId: "toString" }],
    ["no agreement", { agreed: "" }],
  ])("refuses %s", async (_, over) => {
    expect(await sign({ ...signature, ...over })).toEqual({
      message: "Confirm your support to continue.",
    });
    expect(convex.called("intake:signCampaign")).toEqual([]);
  });

  it("validates email and optional details", async () => {
    expect((await sign({ ...signature, email: "nope" })).message).toBe(
      "Enter a valid email address.",
    );
    expect((await sign({ ...signature, name: "a".repeat(121) })).message).toBe(
      "Check the length of your optional contact details.",
    );
    expect(convex.called("intake:signCampaign")).toEqual([]);
  });

  it("blocks bots", async () => {
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    expect(await sign(signature)).toEqual(failed);
    expect(convex.called("intake:signCampaign")).toEqual([]);
  });

  it("signs once per campaign and email", async () => {
    expect(
      await sign({ ...signature, email: " Ada@Example.org ", updates: "on" }),
    ).toEqual({ message: "", signed: true });
    expect(await sign({ ...signature, name: "Ada L." })).toEqual({
      message: "",
      signed: true,
    });
    expect(convex.called("intake:signCampaign")[0]).toEqual({
      name: "intake:signCampaign",
      args: {
        campaign: campaignIdValue,
        email: "Ada@Example.org",
        name: "Ada",
        zip: "94103",
        phone: "",
        agreed: true,
        updates: true,
      },
      token: undefined,
    });
    const rows = await t.run((ctx) => ctx.db.query("signatures").collect());
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      campaignId: campaignIdValue,
      email: "ada@example.org",
      name: "Ada",
      zip: "94103",
      emailUpdates: true,
    });
    expect(rows[0].phone).toBeUndefined();
  });

  it("refuses unconfirmed or malformed signatures in the backend", async () => {
    const args = {
      campaign: campaignIdValue,
      email: "ada@example.org",
      agreed: true,
      updates: false,
    };
    await expect(
      t.mutation(api.intake.signCampaign, { ...args, agreed: false }),
    ).rejects.toThrow();
    await expect(
      t.mutation(api.intake.signCampaign, { ...args, email: "nope" }),
    ).rejects.toThrow();
    await expect(
      t.mutation(api.intake.signCampaign, { ...args, zip: "1".repeat(21) }),
    ).rejects.toThrow();
    expect(await t.run((ctx) => ctx.db.query("signatures").collect())).toEqual(
      [],
    );
  });

  it("asks to retry when the backend fails", async () => {
    convex.on("intake:signCampaign", () => {
      throw new Error("down");
    });
    expect(await sign(signature)).toEqual(failed);
  });
});
