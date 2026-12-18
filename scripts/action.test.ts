import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { passesBotCheck } from "@/lib/supabase";
import {
  buildSteps,
  callScripts,
  chosenDistrict,
  fillScript,
  mailLinks,
  memberTitle,
  stateForZip,
  telHref,
  type ZipLookup,
} from "@/lib/action/campaign";
import {
  logCall,
  lookupZip,
  signUp,
} from "@/app/(site)/action/take-action/actions";

vi.mock("@/lib/supabase", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase")>()),
  passesBotCheck: vi.fn(async () => true),
}));

const fetchMock = vi.fn();

function convexReplies(value: unknown) {
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify({ status: "success", value })),
  );
}

function sent() {
  const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
  return { url, body: JSON.parse(String(init.body)) };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", fetchMock);
  convexReplies({ ok: true });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const person = {
  first: "Ada",
  last: "Lovelace",
  email: "ada@example.org",
  zip: "90001",
  website: "",
  elapsed: 9000,
};

describe("special session ZIP lookup", () => {
  it("finds every district a ZIP crosses, largest share first", async () => {
    const result = await lookupZip("90001");
    expect(result?.inCalifornia).toBe(true);
    expect(result?.assembly.map((option) => option.district)).toEqual([57, 62]);
    expect(result?.senate.map((option) => option.district)).toEqual([
      33, 28, 35,
    ]);
    expect(result?.assembly[0].member.phone).toBe("(916) 319-2057");
  });

  it("names the state of a ZIP outside California", async () => {
    const result = await lookupZip("10001");
    expect(result).toMatchObject({
      homeState: "New York",
      inCalifornia: false,
      assembly: [],
      senate: [],
    });
    expect(stateForZip("96200")).toBe("");
  });

  it("refuses anything but five digits", async () => {
    expect(await lookupZip("9001")).toBeNull();
    expect(await lookupZip({ zip: "90001" })).toBeNull();
  });
});

describe("special session steps", () => {
  it("emails Becerra, calls both legislators, then both leaders", async () => {
    const result = (await lookupZip("90001")) as ZipLookup;
    expect(buildSteps(result, { assembly: 57, senate: 33 })).toEqual([
      "becerra",
      "assembly",
      "senate",
      "lead-pro-tem",
      "lead-speaker",
    ]);
  });

  it("skips a leader who is the caller's own legislator", async () => {
    const result = (await lookupZip("93450")) as ZipLookup;
    expect(buildSteps(result, { assembly: 29, senate: null })).not.toContain(
      "lead-speaker",
    );
  });

  it("gives out-of-state callers only the email", async () => {
    const result = (await lookupZip("10001")) as ZipLookup;
    expect(buildSteps(result, { assembly: null, senate: null })).toEqual([
      "becerra",
    ]);
  });

  it("uses the picked district, or the largest one", async () => {
    const result = (await lookupZip("90001")) as ZipLookup;
    expect(chosenDistrict(result, "senate", 28).district).toBe(28);
    expect(chosenDistrict(result, "senate", null).district).toBe(33);
    expect(chosenDistrict(result, "senate", 99).district).toBe(33);
  });

  it("calls new members -elect until they are sworn in", async () => {
    const member = {
      district: 3,
      phone: "",
      name: "",
      party: "",
      new: true,
    };
    expect(
      memberTitle("assembly", member, new Date("2026-12-01T12:00:00-08:00")),
    ).toBe("Assemblymember-elect");
    expect(
      memberTitle("senate", member, new Date("2026-12-08T12:00:00-08:00")),
    ).toBe("Senator");
  });

  it("fills the script and leaves unknown placeholders alone", () => {
    const text = fillScript(callScripts.legislator, {
      name: "Ada",
      zip: "90001",
      official: "Senator Jane Doe",
    });
    expect(text).toContain("my name is Ada");
    expect(text).toContain("two requests for Senator Jane Doe");
    expect(text).toContain("I'm asking {title}");
  });

  it("builds phone and email links", () => {
    expect(telHref("(916) 319-2057")).toBe("tel:+19163192057");
    const links = mailLinks("Hi there", " Please act. ");
    expect(links.app).toBe(
      "mailto:info@xavierbecerra2026.com?subject=Hi%20there&body=Please%20act.",
    );
    expect(links.gmail).toContain("to=info%40xavierbecerra2026.com");
    expect(mailLinks("", "").app).toBe("mailto:info@xavierbecerra2026.com");
  });
});

describe("special session sign-up", () => {
  it("records the sign-up with the districts worked out on the server", async () => {
    expect(await signUp(person)).toEqual({ ok: true });
    const { url, body } = sent();
    expect(url).toBe("https://wary-curlew-825.convex.cloud/api/mutation");
    expect(body).toEqual({
      path: "forms:addSignup",
      format: "json",
      args: {
        first: "Ada",
        last: "Lovelace",
        email: "ada@example.org",
        zip: "90001",
        assembly: "57",
        senate: "33",
        otherDistricts: "AD 62; SD 28, 35",
        page: "take-action#start",
        website: "",
        elapsed: 9000,
      },
    });
  });

  it("writes to the live deployment only in production", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.resetModules();
    const actions = await import("@/app/(site)/action/take-action/actions");
    await actions.signUp(person);
    expect(sent().url).toBe(
      "https://deafening-lobster-487.convex.cloud/api/mutation",
    );
    vi.unstubAllEnvs();
  });

  it("checks every field before sending", async () => {
    expect(await signUp({ ...person, last: " " })).toEqual({
      ok: false,
      error: "Please enter your first and last name.",
    });
    expect(await signUp({ ...person, email: "ada" })).toMatchObject({
      ok: false,
    });
    expect(await signUp({ ...person, zip: "9000" })).toMatchObject({
      ok: false,
    });
    expect(await signUp(null as unknown as typeof person)).toMatchObject({
      ok: false,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("quietly drops the honeypot and bots", async () => {
    expect(await signUp({ ...person, website: "spam.example" })).toEqual({
      ok: true,
    });
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    expect(await signUp(person)).toMatchObject({ ok: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes on Convex's readable error, or a general one", async () => {
    convexReplies({ ok: false, error: "Please enter a valid email." });
    expect(await signUp(person)).toEqual({
      ok: false,
      error: "Please enter a valid email.",
    });
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    expect(await signUp(person)).toEqual({
      ok: false,
      error: "Something went wrong. Please try again.",
    });
  });
});

describe("special session call log", () => {
  it("logs a legislator's call under the name on file", async () => {
    await logCall({
      kind: "call",
      step: "senate",
      district: 28,
      elapsed: 5000,
    });
    expect(sent().body).toEqual({
      path: "forms:addCall",
      format: "json",
      args: {
        kind: "call",
        office: "senate",
        district: "28",
        official: expect.any(String),
        elapsed: 5000,
      },
    });
  });

  it("logs leaders and the Becerra email", async () => {
    await logCall({
      kind: "click",
      step: "lead-speaker",
      district: null,
      elapsed: 5000,
    });
    await logCall({
      kind: "call",
      step: "becerra",
      district: null,
      elapsed: 5000,
    });
    const bodies = fetchMock.mock.calls.map(([, init]) =>
      JSON.parse(String((init as RequestInit).body)),
    );
    expect(bodies[0].args).toMatchObject({
      office: "assembly",
      district: "29",
      official: "Speaker Robert Rivas",
    });
    expect(bodies[1].args).toMatchObject({
      office: "governor",
      district: "",
      official: "Xavier Becerra (email)",
    });
  });

  it("ignores unknown steps, districts and kinds", async () => {
    await logCall({ kind: "call", step: "senate", district: 99, elapsed: 1 });
    await logCall({ kind: "call", step: "mayor", district: null, elapsed: 1 });
    await logCall({
      kind: "visit" as "call",
      step: "becerra",
      district: null,
      elapsed: 1,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
