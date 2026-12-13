import { beforeEach, describe, expect, it, vi } from "vitest";
import { asClient, fakeSupabase, Redirect, type FakeSupabase } from "./fakes";
import { createPublicSupabaseClient, passesBotCheck } from "@/lib/supabase";
import {
  actCampaignId,
  composeLink,
  governor,
  isZip,
  writeTemplate,
} from "@/lib/no-tech-kings/act";
import {
  campaignMeta,
  ntkCopy,
  ntkFaq,
  redesignCopy,
} from "@/lib/no-tech-kings/copy";
import { recordGovernorEmail } from "@/app/no-tech-kings/act/actions";
import volunteerPage from "@/app/no-tech-kings/volunteer/page";

vi.mock("next/font/google", async () => (await import("./fakes")).nextFont);
vi.mock(
  "next/navigation",
  async () => (await import("./fakes")).nextNavigation,
);
vi.mock("@/lib/supabase", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase")>()),
  createPublicSupabaseClient: vi.fn(),
  passesBotCheck: vi.fn(async () => true),
}));

let supabase: FakeSupabase;

function database(options: Parameters<typeof fakeSupabase>[0] = {}) {
  supabase = fakeSupabase(options);
  vi.mocked(createPublicSupabaseClient).mockReturnValue(asClient(supabase));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  database();
});

describe("Email to the Governor", () => {
  it("accepts five-digit ZIP codes only", () => {
    expect(isZip("94103")).toBe(true);
    expect(isZip("9410")).toBe(false);
    expect(isZip("94103-1234")).toBe(false);
  });

  it("encodes the subject and body in every compose link", () => {
    const subject = "AI & safety?";
    const body = "Line one\n\nLine two & more";
    for (const app of ["gmail", "outlook", "mailto"] as const) {
      const link = composeLink(app, subject, body);
      expect(link).toContain(encodeURIComponent(subject));
      expect(link).toContain(encodeURIComponent(body));
    }
    expect(composeLink("mailto", subject, body)).toMatch(
      `mailto:${governor.email}?`,
    );
  });

  it("includes the writer's own story", () => {
    expect(writeTemplate("my kids use AI every day", "94103")).toMatch(
      /my kids use AI every day/i,
    );
  });
});

describe("recordGovernorEmail", () => {
  const sender = {
    name: "Ada",
    email: "ada@example.org",
    zip: "94103",
    updates: false,
  };

  it.each([
    ["a bad ZIP", { zip: "941" }],
    ["a bad email", { email: "nope" }],
    ["no name", { name: "" }],
  ])("refuses %s", async (_, over) => {
    expect(await recordGovernorEmail({ ...sender, ...over })).toEqual({
      ok: false,
    });
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("refuses non-object input", async () => {
    expect(await recordGovernorEmail(null as unknown as typeof sender)).toEqual(
      { ok: false },
    );
  });

  it("blocks bots", async () => {
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    expect(await recordGovernorEmail(sender)).toEqual({ ok: false });
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("signs the campaign without joining the list", async () => {
    expect(await recordGovernorEmail(sender)).toEqual({ ok: true });
    expect(supabase.rpc).toHaveBeenCalledTimes(1);
    expect(supabase.rpc).toHaveBeenCalledWith(
      "sign_campaign",
      expect.objectContaining({
        campaign: actCampaignId,
        signer_email: "ada@example.org",
        updates: false,
      }),
    );
  });

  it("adds the sender to the list when they ask for updates", async () => {
    expect(await recordGovernorEmail({ ...sender, updates: true })).toEqual({
      ok: true,
    });
    expect(supabase.rpc).toHaveBeenCalledWith("register_interest", {
      topic: "membership",
      contact_email: "ada@example.org",
    });
  });

  it("reports database failures", async () => {
    database({ rpcError: { code: "500" } });
    expect(await recordGovernorEmail(sender)).toEqual({ ok: false });
  });
});

describe("postponed campaign page", () => {
  it("keeps the Discord hero and drops the protest logistics", () => {
    expect(ntkCopy.heroStatus).toBe("Postponed");
    expect(ntkCopy.lede).toBe("Join us on Discord to get involved.");
    expect(ntkCopy.heroCta).toBe("Join Discord");
    expect(ntkCopy.startHere.title).toBe("Join Discord");
    const text = JSON.stringify({
      campaignMeta,
      ntkCopy,
      ntkFaq,
      redesignCopy,
    });
    expect(text).not.toMatch(/December 14/i);
    expect(text).not.toMatch(/11 AM/);
    expect(text).not.toContain("/no-tech-kings/volunteer");
    expect(text).not.toContain("500 Howard");
  });
});

describe("volunteer page", () => {
  it("redirects /no-tech-kings/volunteer to /join", () => {
    expect(() => volunteerPage()).toThrow(new Redirect("/join"));
  });
});
