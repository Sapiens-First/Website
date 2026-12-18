import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { config, proxy } from "../proxy";
import { campaignsPublic } from "@/lib/site";
import {
  asClient,
  fakeSupabase,
  form,
  migrationSql,
  type FakeSupabase,
} from "./fakes";
import { createPublicSupabaseClient, passesBotCheck } from "@/lib/supabase";
import { campaigns } from "@/lib/campaigns";
import { saveCampaignSignature } from "@/app/(site)/campaigns/actions";

vi.mock("@/lib/supabase", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase")>()),
  createPublicSupabaseClient: vi.fn(),
  passesBotCheck: vi.fn(async () => true),
}));

function allowedCampaignIds() {
  const sql = migrationSql()
    .replace(/--[^\n]*/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
  const events =
    /drop constraint (?:if exists )?campaign_signatures_campaign_id_check|check ?\(+ ?campaign_id in ?\(([^)]*)\)/g;
  let allowed: string[] | null = null;
  let checks = 0;
  for (const [, list] of sql.matchAll(events)) {
    if (list === undefined) {
      allowed = null;
      continue;
    }
    checks += 1;
    allowed = list.split(",").map((item) => {
      const slug = item.trim().match(/^'([a-z0-9-]+)'$/)?.[1];
      if (!slug) throw new Error(`Unreadable campaign slug: ${item}`);
      return slug;
    });
  }
  const mentions = sql.match(/check ?\(+ ?campaign_id\b/g)?.length ?? 0;
  if (mentions !== checks)
    throw new Error(
      "A migration limits campaign_id in a form this test cannot read. Use check (campaign_id in ('slug', ...)).",
    );
  if (!allowed) throw new Error("No migration limits campaign_id.");
  return allowed.sort();
}

describe("campaigns", () => {
  it("match the slugs the database accepts", () => {
    expect(allowedCampaignIds()).toEqual(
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
  const campaignId = Object.keys(campaigns)[0];
  const signature = {
    campaignId,
    agreed: "on",
    email: "ada@example.org",
    name: "Ada",
    zip: "94103",
    phone: "",
  };
  const failed = {
    message: "We couldn’t record your support. Please try again.",
  };
  let supabase: FakeSupabase;
  const sign = (entries: Record<string, string>) =>
    saveCampaignSignature({ message: "" }, form(entries));

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    supabase = fakeSupabase();
    vi.mocked(createPublicSupabaseClient).mockReturnValue(asClient(supabase));
  });

  it.each([
    ["an unknown campaign", { campaignId: "not-a-campaign" }],
    ["an inherited property", { campaignId: "toString" }],
    ["no agreement", { agreed: "" }],
  ])("refuses %s", async (_, over) => {
    expect(await sign({ ...signature, ...over })).toEqual({
      message: "Confirm your support to continue.",
    });
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("validates email and optional details", async () => {
    expect((await sign({ ...signature, email: "nope" })).message).toBe(
      "Enter a valid email address.",
    );
    expect((await sign({ ...signature, name: "a".repeat(121) })).message).toBe(
      "Check the length of your optional contact details.",
    );
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("blocks bots", async () => {
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    expect(await sign(signature)).toEqual(failed);
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("signs through sign_campaign", async () => {
    expect(await sign({ ...signature, updates: "on" })).toEqual({
      message: "",
      signed: true,
    });
    expect(supabase.rpc).toHaveBeenCalledWith("sign_campaign", {
      campaign: campaignId,
      signer_email: "ada@example.org",
      signer_name: "Ada",
      signer_zip: "94103",
      signer_phone: "",
      agreed: true,
      updates: true,
    });
  });

  it("asks to retry when the database fails or is missing", async () => {
    supabase = fakeSupabase({ rpcError: { code: "500" } });
    vi.mocked(createPublicSupabaseClient).mockReturnValue(asClient(supabase));
    expect(await sign(signature)).toEqual(failed);
    vi.mocked(createPublicSupabaseClient).mockImplementation(() => {
      throw new Error("Set SUPABASE_URL");
    });
    expect(await sign(signature)).toEqual(failed);
  });
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === "campaigns" || entry.name === "_policy") return [];
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

describe("unpublished campaigns", () => {
  it("stays unpublished", () => {
    expect(campaignsPublic).toBe(false);
  });

  it("is omitted from the sitemap and rewritten to the site 404", async () => {
    const paths = sitemap().map((entry) => new URL(entry.url).pathname);
    expect(paths.filter((path) => path.startsWith("/campaigns"))).toEqual([]);
    expect(config.matcher).toEqual(
      expect.arrayContaining(["/campaigns", "/campaigns/:path*"]),
    );
    expect(readFileSync("proxy.ts", "utf8")).toContain(
      'if (pathname === "/campaigns" || pathname.startsWith("/campaigns/"))',
    );
    const hidden = await Promise.all(
      [
        "/campaigns",
        "/campaigns/stop-1984",
        "/campaigns/citizens-dividend",
        "/campaigns/nope",
      ].map((path) =>
        proxy(new NextRequest(`https://sapiensfirst.org${path}`)),
      ),
    );
    for (const response of hidden) {
      expect(response.headers.get("x-middleware-rewrite")).toBe(
        "https://sapiensfirst.org/404",
      );
    }
  });

  it("is not linked from public pages", () => {
    const link = /href\s*[:=]\s*[{"'`]\/campaigns/;
    const linked = ["app", "components"]
      .flatMap(sourceFiles)
      .filter((path) => path !== "components/pages/campaign.tsx")
      .filter((path) => link.test(readFileSync(path, "utf8")));
    expect(linked.toSorted()).toEqual(["app/(site)/circle/page.tsx"]);
    expect(readFileSync("app/(site)/circle/page.tsx", "utf8")).toContain(
      "campaignsPublic",
    );
  });
});
