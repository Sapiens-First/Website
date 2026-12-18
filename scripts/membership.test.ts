import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
} from "@supabase/supabase-js";
import {
  asClient,
  fakeSupabase,
  form,
  jar,
  chains,
  methods,
  Redirect,
  type FakeSupabase,
} from "./fakes";
import {
  createAuthSupabaseClient,
  createPublicSupabaseClient,
  passesBotCheck,
} from "@/lib/supabase";
import {
  getMembershipAccess,
  getPublicAccount,
  isAuthOutage,
  memberReturnPath,
} from "@/lib/members/access";
import {
  AGREEMENT_VERSION,
  hasAcceptedAgreement,
  isProfileComplete,
  validateProfile,
} from "@/lib/members/profile";
import { googleCookie } from "@/lib/members/google";
import { signInWithGoogle } from "@/app/auth/actions";
import { GET as authCallback } from "@/app/auth/callback/route";
import { POST as signOut } from "@/app/auth/signout/route";
import { saveProfile } from "@/app/(site)/onboarding/actions";
import { acceptAgreement } from "@/app/(site)/agreement/actions";
import { saveInterest } from "@/app/(site)/interest-actions";

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/headers", async () => (await import("./fakes")).nextHeaders);
vi.mock(
  "next/navigation",
  async () => (await import("./fakes")).nextNavigation,
);
vi.mock("@/lib/supabase", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase")>()),
  createAuthSupabaseClient: vi.fn(),
  createPublicSupabaseClient: vi.fn(),
  passesBotCheck: vi.fn(async () => true),
}));

const origin = "https://sapiensfirst.org";
const user = { id: "user-1", is_anonymous: false };
const complete = {
  full_name: "Ada Lovelace",
  country_code: "gb",
  postal_code: "N1 9GU",
  phone: "+44 20 7946 0000",
};
const member = {
  id: user.id,
  ...complete,
  country_code: "GB",
  agreement_version: AGREEMENT_VERSION,
};

let supabase: FakeSupabase;

function signedIn(options: Parameters<typeof fakeSupabase>[0] = {}) {
  supabase = fakeSupabase({ user, ...options });
  vi.mocked(createAuthSupabaseClient).mockResolvedValue(asClient(supabase));
  vi.mocked(createPublicSupabaseClient).mockReturnValue(asClient(supabase));
  return supabase;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("APP_URL", origin);
  vi.stubEnv("GOOGLE_CLIENT_ID", "google-client");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "google-secret");
  vi.unstubAllGlobals();
  jar.reset();
  signedIn({ tables: { profiles: { data: member } } });
});

describe("memberReturnPath", () => {
  it("allows the known member pages", () => {
    expect(memberReturnPath("/dashboard/profile")).toBe("/dashboard/profile");
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/admin",
    "/atlas",
    "/atlas/me",
    null,
    ["/atlas/me"],
  ])("falls back to the dashboard for %j", (value) =>
    expect(memberReturnPath(value)).toBe("/dashboard"),
  );
});

describe("isAuthOutage", () => {
  it("treats signed-out and rejected sessions as normal", () => {
    expect(isAuthOutage(null)).toBe(false);
    expect(isAuthOutage(new AuthSessionMissingError())).toBe(false);
    expect(isAuthOutage(new AuthApiError("expired", 401, undefined))).toBe(
      false,
    );
    expect(isAuthOutage(new AuthApiError("forbidden", 403, undefined))).toBe(
      false,
    );
  });

  it("treats server and network failures as an outage", () => {
    expect(isAuthOutage(new AuthRetryableFetchError("down", 503))).toBe(true);
    expect(isAuthOutage(new AuthApiError("boom", 500, undefined))).toBe(true);
  });
});

describe("getMembershipAccess", () => {
  it("sends signed-out and anonymous visitors to join", async () => {
    signedIn({ user: null });
    await expect(getMembershipAccess()).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard"),
    );
    signedIn({ user: { id: "anon", is_anonymous: true } });
    await expect(getMembershipAccess("/dashboard/profile")).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard%2Fprofile"),
    );
  });

  it("never returns to an unknown page", async () => {
    signedIn({ user: null });
    await expect(getMembershipAccess("https://evil.example")).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard"),
    );
  });

  it("sends a member without a profile row back to join", async () => {
    signedIn({ tables: { profiles: { data: null } } });
    await expect(getMembershipAccess()).rejects.toEqual(
      new Redirect("/join?error=profile&next=%2Fdashboard"),
    );
  });

  it("asks for a complete profile before the agreement", async () => {
    signedIn({ tables: { profiles: { data: { ...member, phone: null } } } });
    await expect(getMembershipAccess("/dashboard/profile")).rejects.toEqual(
      new Redirect("/onboarding?next=%2Fdashboard%2Fprofile"),
    );
  });

  it("asks for the current agreement", async () => {
    signedIn({
      tables: {
        profiles: { data: { ...member, agreement_version: "2000-01-01" } },
      },
    });
    await expect(getMembershipAccess()).rejects.toEqual(
      new Redirect("/agreement?next=%2Fdashboard"),
    );
  });

  it("returns the member once every step is done", async () => {
    const access = await getMembershipAccess();
    expect(access.user.id).toBe(user.id);
    expect(access.profile.full_name).toBe("Ada Lovelace");
    expect(chains(supabase.queries.profiles)).toEqual([
      ["select", "eq", "maybeSingle"],
    ]);
    expect(methods(supabase.queries.profiles)[1]).toEqual({
      method: "eq",
      args: ["id", user.id],
    });
  });

  it("fails loudly when the profile cannot be read", async () => {
    signedIn({ tables: { profiles: { error: { code: "500" } } } });
    await expect(getMembershipAccess()).rejects.toThrow("could not be loaded");
  });

  it("reports an auth outage instead of signing the member out", async () => {
    signedIn({ userError: new AuthRetryableFetchError("down", 503) });
    await expect(getMembershipAccess()).rejects.toThrow(
      "temporarily unavailable",
    );
    await expect(getPublicAccount()).resolves.toEqual({
      account: null,
      unavailable: true,
    });
  });
});

describe("signInWithGoogle", () => {
  it("remembers a safe return path and redirects to Google", async () => {
    const error = await signInWithGoogle(
      form({ next: "/dashboard/profile" }),
    ).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(Redirect);
    const url = new URL((error as Redirect).url);
    expect(`${url.origin}${url.pathname}`).toBe(
      "https://accounts.google.com/o/oauth2/v2/auth",
    );
    expect(url.searchParams.get("client_id")).toBe("google-client");
    expect(url.searchParams.get("redirect_uri")).toBe(
      `${origin}/auth/callback`,
    );
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.searchParams.get("scope")).toBe("openid email profile");
    expect(jar.values.get("member-return")).toBe("/dashboard/profile");
    const [state, nonce] = jar.values.get(googleCookie)?.split(".") ?? [];
    expect(url.searchParams.get("state")).toBe(state);
    expect(url.searchParams.get("nonce")).toBe(
      createHash("sha256").update(nonce).digest("hex"),
    );
    expect(jar.options.get("member-return")).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 1800,
    });
    expect(jar.options.get(googleCookie)).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/auth/callback",
      maxAge: 1800,
    });
  });

  it("replaces an unsafe return path", async () => {
    await expect(
      signInWithGoogle(form({ next: "https://evil.example" })),
    ).rejects.toBeInstanceOf(Redirect);
    expect(jar.values.get("member-return")).toBe("/dashboard");
    await expect(
      signInWithGoogle(form({ next: "/atlas/me" })),
    ).rejects.toBeInstanceOf(Redirect);
    expect(jar.values.get("member-return")).toBe("/dashboard");
  });

  it("returns to join when Google sign-in cannot start", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "");
    await expect(signInWithGoogle(form({}))).rejects.toEqual(
      new Redirect("/join?error=signin&next=%2Fdashboard"),
    );
  });
});

describe("auth callback", () => {
  const callback = (query: string) =>
    authCallback(new NextRequest(`${origin}/auth/callback${query}`));

  beforeEach(() => {
    jar.set("member-return", "/dashboard/profile");
    jar.set(googleCookie, "state-value.nonce-value");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ id_token: "google-id-token" })),
    );
  });

  it("creates the profile and continues to onboarding", async () => {
    const response = await callback("?code=abc&state=state-value");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(
      `${origin}/onboarding?next=%2Fdashboard%2Fprofile`,
    );
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(supabase.auth.signInWithIdToken).toHaveBeenCalledWith({
      provider: "google",
      token: "google-id-token",
      nonce: "nonce-value",
    });
    expect(methods(supabase.queries.profiles)).toContainEqual({
      method: "upsert",
      args: [{ id: user.id }, { onConflict: "id", ignoreDuplicates: true }],
    });
    expect(chains(supabase.queries.profiles)).toEqual([["upsert"]]);
    expect(jar.values.has("member-return")).toBe(false);
    expect(jar.values.has(googleCookie)).toBe(false);
  });

  it.each([
    "",
    "?error=access_denied&code=abc&state=state-value",
    "?code=abc&state=other",
  ])("returns to join when Google sends %j", async (query) => {
    const response = await callback(query);
    expect(response.headers.get("location")).toBe(
      `${origin}/join?error=callback&next=%2Fdashboard%2Fprofile`,
    );
    expect(supabase.auth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it("returns to join when the code exchange fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 400 })),
    );
    const response = await callback("?code=abc&state=state-value");
    expect(response.headers.get("location")).toBe(
      `${origin}/join?error=callback&next=%2Fdashboard%2Fprofile`,
    );
    expect(supabase.auth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it("returns to join when the session cannot be opened", async () => {
    supabase.auth.signInWithIdToken.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: new Error("bad token"),
    });
    const response = await callback("?code=abc&state=state-value");
    expect(response.headers.get("location")).toBe(
      `${origin}/join?error=callback&next=%2Fdashboard%2Fprofile`,
    );
  });

  it("reports a profile that cannot be created", async () => {
    signedIn({ tables: { profiles: { error: { code: "500" } } } });
    const response = await callback("?code=abc&state=state-value");
    expect(response.headers.get("location")).toBe(
      `${origin}/join?error=profile&next=%2Fdashboard%2Fprofile`,
    );
  });
});

describe("sign out", () => {
  const post = (from: string) =>
    signOut(
      new NextRequest(`${origin}/auth/signout`, {
        method: "POST",
        headers: { origin: from },
      }),
    );

  it("refuses requests from other sites", async () => {
    expect((await post("https://evil.example")).status).toBe(403);
    expect(supabase.auth.signOut).not.toHaveBeenCalled();
  });

  it("signs out and returns to join", async () => {
    const response = await post(origin);
    expect(response.headers.get("location")).toBe(`${origin}/join`);
    expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("reports a failed sign-out", async () => {
    supabase.auth.signOut.mockResolvedValueOnce({ error: new Error("down") });
    expect((await post(origin)).headers.get("location")).toBe(
      `${origin}/dashboard?error=signout`,
    );
  });
});

describe("saveProfile", () => {
  const empty = { values: complete as never, errors: {}, message: "" };
  const save = (entries: Record<string, string | string[]>) =>
    saveProfile(empty, form(entries));

  it("keeps the details when sign-in is unavailable", async () => {
    signedIn({ userError: new AuthRetryableFetchError("down", 503) });
    const state = await save(complete);
    expect(state.message).toMatch("temporarily unavailable");
    expect(state.values.full_name).toBe("Ada Lovelace");
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it("sends a signed-out visitor to join", async () => {
    signedIn({ user: null });
    await expect(
      save({ ...complete, next: "/dashboard/profile" }),
    ).rejects.toEqual(new Redirect("/join?next=%2Fdashboard%2Fprofile"));
  });

  it("returns field errors without saving", async () => {
    const state = await save({ ...complete, phone: "call me" });
    expect(state.errors.phone).toBeDefined();
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it("requires a country when none is selected", async () => {
    const state = await save({ ...complete, country_code: "" });
    expect(state.errors.country_code).toBe("Country is required.");
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it("rejects repeated fields", async () => {
    const state = await save({ ...complete, full_name: ["Ada", "Eve"] });
    expect(state.errors.full_name).toBeDefined();
  });

  it("saves the profile and moves on to the agreement", async () => {
    signedIn({
      tables: { profiles: { data: { ...member, agreement_version: null } } },
    });
    await expect(save(complete)).rejects.toEqual(
      new Redirect("/agreement?next=%2Fdashboard"),
    );
    expect(methods(supabase.queries.profiles)).toContainEqual({
      method: "update",
      args: [
        {
          full_name: "Ada Lovelace",
          country_code: "GB",
          postal_code: "N1 9GU",
          phone: "+44 20 7946 0000",
          city: null,
          region: null,
          address: null,
        },
      ],
    });
    expect(methods(supabase.queries.profiles)).toContainEqual({
      method: "eq",
      args: ["id", user.id],
    });
    expect(chains(supabase.queries.profiles)).toEqual([
      ["update", "eq", "select", "single"],
    ]);
  });

  it("returns to the requested page once the agreement is accepted", async () => {
    await expect(save(complete)).rejects.toEqual(
      new Redirect("/dashboard?updated=profile"),
    );
    await expect(
      save({ ...complete, next: "/dashboard/profile" }),
    ).rejects.toEqual(new Redirect("/dashboard/profile"));
    await expect(save({ ...complete, next: "/atlas/me" })).rejects.toEqual(
      new Redirect("/dashboard?updated=profile"),
    );
  });

  it("keeps the details when the save fails", async () => {
    signedIn({ tables: { profiles: { error: { code: "500" } } } });
    const state = await save(complete);
    expect(state.message).toMatch("couldn’t save your profile");
  });
});

describe("acceptAgreement", () => {
  const accept = (entries: Record<string, string>) =>
    acceptAgreement({ error: null }, form(entries));
  const agreed = { agree: "yes", version: AGREEMENT_VERSION };

  it("requires the box to be ticked", async () => {
    expect(await accept({ version: AGREEMENT_VERSION })).toEqual({
      error: "Tick the box to agree before continuing.",
    });
    expect(methods(supabase.queries.profiles)).not.toContainEqual(
      expect.objectContaining({ method: "update" }),
    );
  });

  it("rejects an agreement that changed while the page was open", async () => {
    expect((await accept({ agree: "yes", version: "old" })).error).toMatch(
      "updated while this page was open",
    );
  });

  it("asks for a complete profile first", async () => {
    signedIn({ tables: { profiles: { data: { ...member, phone: null } } } });
    await expect(accept(agreed)).rejects.toEqual(
      new Redirect("/onboarding?next=%2Fdashboard"),
    );
  });

  it("records the current version and continues", async () => {
    await expect(
      accept({ ...agreed, next: "/dashboard/profile" }),
    ).rejects.toEqual(new Redirect("/dashboard/profile"));
    expect(methods(supabase.queries.profiles)).toContainEqual({
      method: "update",
      args: [{ agreement_version: AGREEMENT_VERSION }],
    });
    expect(chains(supabase.queries.profiles)).toEqual([
      ["select", "eq", "maybeSingle"],
      ["update", "eq"],
    ]);
  });

  it("reports a failed save", async () => {
    signedIn({
      tables: { profiles: [{ data: member }, { error: { code: "500" } }] },
    });
    expect(await accept(agreed)).toEqual({
      error: "We couldn’t save your agreement. Please try again.",
    });
  });
});

describe("saveInterest", () => {
  const interest = (entries: Record<string, string>) =>
    saveInterest({ message: "" }, form(entries));

  it("validates the choice and email before saving", async () => {
    expect(
      await interest({ interest: "admin", email: "ada@example.org" }),
    ).toEqual({ message: "Choose a valid interest." });
    expect(await interest({ interest: "fellowship", email: "nope" })).toEqual({
      message: "Enter a valid email address.",
    });
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("blocks bots", async () => {
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    const state = await interest({
      interest: "fellowship",
      email: "ada@example.org",
    });
    expect(state.saved).toBeUndefined();
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("saves through register_interest", async () => {
    expect(
      await interest({
        interest: "start-a-circle",
        email: " ada@example.org ",
      }),
    ).toEqual({ message: "", saved: true });
    expect(supabase.rpc).toHaveBeenCalledWith("register_interest", {
      topic: "start-a-circle",
      contact_email: "ada@example.org",
    });
  });

  it("asks to retry when the database fails", async () => {
    signedIn({ rpcError: { code: "500", message: "down" } });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const state = await interest({
      interest: "membership",
      email: "ada@example.org",
    });
    expect(state).toEqual({
      message: "We couldn’t save your interest. Please try again.",
    });
  });
});

describe("validateProfile", () => {
  it("accepts a complete profile and uppercases the country", () => {
    const state = validateProfile(complete);
    expect(state.errors).toEqual({});
    expect(state.values.country_code).toBe("GB");
  });

  it("requires name, country, postal code and phone", () => {
    const state = validateProfile({});
    expect(Object.keys(state.errors).sort()).toEqual(
      ["country_code", "full_name", "phone", "postal_code"].sort(),
    );
    expect(state.message).not.toBe("");
  });

  it("rejects unknown countries, bad phones and control characters", () => {
    const state = validateProfile({
      ...complete,
      country_code: "XX",
      phone: "call me",
      city: "Paris\nFrance",
    });
    expect(state.errors.country_code).toBeDefined();
    expect(state.errors.phone).toBeDefined();
    expect(state.errors.city).toBeDefined();
  });

  it("rejects values longer than the field limit", () => {
    expect(
      validateProfile({ ...complete, full_name: "a".repeat(201) }).errors
        .full_name,
    ).toBeDefined();
  });
});

describe("membership steps", () => {
  it("detects a complete profile", () => {
    expect(isProfileComplete(complete)).toBe(true);
    expect(isProfileComplete({ ...complete, phone: "" })).toBe(false);
  });

  it("requires the current agreement version", () => {
    expect(hasAcceptedAgreement({ agreement_version: AGREEMENT_VERSION })).toBe(
      true,
    );
    expect(hasAcceptedAgreement({ agreement_version: "2000-01-01" })).toBe(
      false,
    );
    expect(hasAcceptedAgreement({})).toBe(false);
  });
});
