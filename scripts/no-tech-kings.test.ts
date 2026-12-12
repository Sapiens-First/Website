import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  asClient,
  fakeSupabase,
  form,
  Redirect,
  requestHeaders,
  type FakeSupabase,
} from "./fakes";
import {
  createPublicSupabaseClient,
  createServiceSupabaseClient,
  passesBotCheck,
} from "@/lib/supabase";
import {
  actCampaignId,
  composeLink,
  governor,
  isZip,
  writeTemplate,
} from "@/lib/no-tech-kings/act";
import {
  clientIpHash,
  formSecret,
  loadRoleInterestChoices,
} from "@/lib/no-tech-kings/volunteer-server";
import {
  acceptVolunteer,
  GENERAL_HELP_LABEL,
  HONEYPOT_FIELD,
  SAVE_FAILED,
  selectedRoleIds,
  splitRolePicks,
  volunteerFormLive,
  type RoleChoice,
} from "@/lib/no-tech-kings/volunteer";
import {
  campaignMeta,
  ntkCopy,
  ntkFaq,
  redesignCopy,
} from "@/lib/no-tech-kings/copy";
import { recordGovernorEmail } from "@/app/no-tech-kings/act/actions";
import { submitVolunteer } from "@/app/no-tech-kings/volunteer/actions";
import volunteerPage from "@/app/no-tech-kings/volunteer/page";

vi.mock("next/font/google", async () => (await import("./fakes")).nextFont);
vi.mock("next/headers", async () => (await import("./fakes")).nextHeaders);
vi.mock(
  "next/navigation",
  async () => (await import("./fakes")).nextNavigation,
);
vi.mock("@/lib/supabase", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase")>()),
  createPublicSupabaseClient: vi.fn(),
  createServiceSupabaseClient: vi.fn(),
  passesBotCheck: vi.fn(async () => true),
}));

let supabase: FakeSupabase;

function database(options: Parameters<typeof fakeSupabase>[0] = {}) {
  supabase = fakeSupabase(options);
  vi.mocked(createPublicSupabaseClient).mockReturnValue(asClient(supabase));
  vi.mocked(createServiceSupabaseClient).mockReturnValue(asClient(supabase));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  vi.stubEnv("SUPABASE_URL", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
  requestHeaders.delete("x-forwarded-for");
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

describe("formSecret", () => {
  it("requires a secret in production only", () => {
    expect(formSecret("production", undefined)).toBeNull();
    expect(formSecret("production", " ")).toBeNull();
    expect(formSecret("preview", undefined)).toBeUndefined();
    expect(formSecret("production", "s3cret")).toBe("s3cret");
  });
});

describe("clientIpHash", () => {
  const hash = (forwardedFor: string | null) =>
    clientIpHash("secret", forwardedFor);

  it("hashes the first forwarded address", () => {
    expect(hash("203.0.113.7, 10.0.0.1")).toBe(hash("203.0.113.7"));
    expect(hash("203.0.113.7")).toMatch(/^[0-9a-f]{64}$/);
  });

  it("treats an IPv4-mapped IPv6 address as IPv4", () => {
    expect(hash("::ffff:203.0.113.7")).toBe(hash("203.0.113.7"));
  });

  it("groups IPv6 addresses by their /64 prefix", () => {
    expect(hash("2001:db8:1:2::1")).toBe(hash("[2001:db8:1:2:ffff::9]"));
    expect(hash("2001:db8:1:2::1")).not.toBe(hash("2001:db8:1:3::1"));
  });

  it("returns null without a secret or a valid address", () => {
    expect(clientIpHash(undefined, "203.0.113.7")).toBeNull();
    expect(hash("not-an-ip")).toBeNull();
    expect(hash("300.1.1.1")).toBeNull();
    expect(hash(null)).toBeNull();
  });
});

describe("splitRolePicks", () => {
  it("separates Atlas role ids, general help and unmatched picks", () => {
    expect(
      splitRolePicks(["G-12", "G-12", null, "someone else", "custom"]),
    ).toEqual({
      roleIds: ["G-12", null],
      unmatchedRolePicks: ["custom"],
    });
  });
});

describe("selectedRoleIds", () => {
  const choices = [
    { id: "G-1", ids: ["G-1", "G-2"] },
    { id: "general", ids: ["general"] },
  ];

  it("maps duplicate roles to one choice and drops unknown ids", () => {
    expect(selectedRoleIds("G-2,G-1, general,G-9", choices)).toEqual([
      "G-1",
      "general",
    ]);
    expect(selectedRoleIds(undefined, choices)).toEqual([]);
  });
});

describe("acceptVolunteer", () => {
  const choices: RoleChoice[] = [
    { id: "G-1", ids: ["G-1"], label: "Chapter Lead", group: "open" },
    {
      id: "general",
      ids: ["general"],
      label: GENERAL_HELP_LABEL,
      group: "general",
    },
  ];
  const volunteer = {
    name: "Ada",
    phone: "+1 (415) 555-0100",
    email: "Ada@Example.org",
    join: "I want to host a gathering",
  };
  const accept = (entries: Record<string, string | string[]>) =>
    acceptVolunteer(form(entries), choices);

  it.each([
    ["a missing name", { name: "" }, "Enter your name."],
    [
      "a bad phone",
      { phone: "call me" },
      "Enter a phone number we can reach you on.",
    ],
    ["a bad email", { email: "nope" }, "Enter a valid email address."],
    [
      "no way to join",
      { join: "Hack the site" },
      "Choose how you'd like to join in.",
    ],
    ["a long note", { anything: "a".repeat(2001) }, "That note is too long."],
  ])("rejects %s", (_, over, message) => {
    expect(accept({ ...volunteer, ...over })).toMatchObject({
      ok: false,
      message,
      payload: null,
    });
  });

  it("builds a clean payload", () => {
    const result = accept({
      ...volunteer,
      join: ["Other", "I want to host a gathering"],
      joinOther: "Design",
      role: ["G-1", "general", "G-404"],
    });
    expect(result.payload).toEqual({
      name: "Ada",
      phone: "+1 (415) 555-0100",
      email: "ada@example.org",
      joinIn: ["I want to host a gathering", "Other: Design"],
      roles: [
        { id: "G-1", label: "Chapter Lead" },
        { id: null, label: GENERAL_HELP_LABEL },
      ],
      anythingElse: "",
    });
    expect(result.roleIds).toEqual(["G-1", null]);
  });

  it("stores only in production with writes switched on", () => {
    expect(accept(volunteer).stored).toBe(false);
    vi.stubEnv("VOLUNTEER_WRITES", "on");
    expect(accept(volunteer).stored).toBe(false);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(accept(volunteer).stored).toBe(true);
    vi.stubEnv("VOLUNTEER_WRITES", "true");
    expect(accept(volunteer).stored).toBe(false);
  });

  it("shows the on-site form only when writes are on", () => {
    expect(volunteerFormLive("on")).toBe(true);
    expect(volunteerFormLive("off")).toBe(false);
    expect(volunteerFormLive(undefined)).toBe(false);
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

describe("submitVolunteer", () => {
  const volunteer = {
    name: "Ada",
    phone: "+1 415 555 0100",
    email: "ada@example.org",
    join: "I want to host a gathering",
    role: "general",
  };
  const submit = (entries: Record<string, string>) =>
    submitVolunteer({ message: "" }, form(entries));

  function production() {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VOLUNTEER_WRITES", "on");
    vi.stubEnv("VOLUNTEER_FORM_SECRET", "secret");
    requestHeaders.set("x-forwarded-for", "203.0.113.7");
  }

  it("offers the role choices from Atlas plus general help", async () => {
    const choices = await loadRoleInterestChoices();
    expect(choices.at(-1)).toMatchObject({ id: "general", group: "general" });
  });

  it("quietly drops bot submissions caught by the honeypot", async () => {
    production();
    expect(await submit({ ...volunteer, [HONEYPOT_FIELD]: "Acme" })).toEqual({
      message: "",
      saved: true,
      stored: false,
      roleIds: [],
    });
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("refuses to run in production without the form secret", async () => {
    production();
    vi.stubEnv("VOLUNTEER_FORM_SECRET", "");
    expect(await submit(volunteer)).toMatchObject({
      message: SAVE_FAILED,
      fallback: true,
    });
  });

  it("returns validation messages without the fallback", async () => {
    expect(await submit({ ...volunteer, email: "nope" })).toMatchObject({
      message: "Enter a valid email address.",
      fallback: false,
    });
  });

  it("does not write while writes are off", async () => {
    expect(await submit(volunteer)).toEqual({
      message: "",
      saved: true,
      stored: false,
      roleIds: [null],
    });
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("writes through submit_volunteer with a hashed address", async () => {
    production();
    expect(await submit(volunteer)).toEqual({
      message: "",
      saved: true,
      stored: true,
      roleIds: [null],
    });
    expect(supabase.rpc).toHaveBeenCalledWith("submit_volunteer", {
      signer_name: "Ada",
      signer_phone: "+1 415 555 0100",
      signer_email: "ada@example.org",
      join_in: ["I want to host a gathering"],
      note: "",
      role_ids: [null],
      unmatched_role_picks: [],
      p_ip_hash: clientIpHash("secret", "203.0.113.7"),
    });
  });

  it("blocks bots and requests without an address", async () => {
    production();
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    expect((await submit(volunteer)).fallback).toBe(true);
    requestHeaders.delete("x-forwarded-for");
    expect((await submit(volunteer)).fallback).toBe(true);
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("falls back when the database fails", async () => {
    production();
    database({ rpcError: { code: "500" } });
    expect(await submit(volunteer)).toMatchObject({
      message: SAVE_FAILED,
      stored: false,
      fallback: true,
    });
  });
});
