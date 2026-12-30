import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { AUTH_JWT_COOKIE, AUTH_REFRESH_COOKIE } from "@convex-dev/auth/ssr";
import { api, internal } from "@/convex/_generated/api";
import {
  auth,
  backend,
  convex,
  form,
  jar,
  memberToken,
  Redirect,
  seedMember,
} from "./fakes";
import {
  getMembershipAccess,
  getPublicAccount,
  memberReturnPath,
} from "@/lib/members/access";
import { passesBotCheck } from "@/lib/validation";
import {
  AGREEMENT_VERSION,
  hasAcceptedAgreement,
  initialProfileValues,
  isProfileComplete,
  validateProfile,
} from "@/lib/members/profile";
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

const origin = "https://sapiensfirst.org";
const complete = {
  full_name: "Ada Lovelace",
  country_code: "gb",
  postal_code: "N1 9GU",
  phone: "+44 20 7946 0000",
};
const profile = {
  ...complete,
  country_code: "GB",
  city: null,
  region: null,
  address: null,
  agreement_version: AGREEMENT_VERSION,
};
const member = {
  id: "user-1",
  email: "ada@example.org",
  suggestedName: "Ada",
  image: null,
  profile,
};

function signedIn(
  changes: Partial<Record<keyof typeof profile, string | null>> | null = {},
) {
  const account = changes && {
    ...member,
    profile: { ...profile, ...changes },
  };
  convex.on("profiles:current", () => account);
  return account;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("APP_URL", origin);
  jar.reset();
  convex.reset();
  signedIn();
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

describe("getMembershipAccess", () => {
  it("sends signed-out visitors to join", async () => {
    signedIn(null);
    await expect(getMembershipAccess()).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard"),
    );
    await expect(getMembershipAccess("/dashboard/profile")).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard%2Fprofile"),
    );
  });

  it("never returns to an unknown page", async () => {
    signedIn(null);
    await expect(getMembershipAccess("https://evil.example")).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard"),
    );
  });

  it("asks for a complete profile before the agreement", async () => {
    signedIn({ phone: null });
    await expect(getMembershipAccess("/dashboard/profile")).rejects.toEqual(
      new Redirect("/onboarding?next=%2Fdashboard%2Fprofile"),
    );
  });

  it("asks for the current agreement", async () => {
    signedIn({ agreement_version: "2000-01-01" });
    await expect(getMembershipAccess()).rejects.toEqual(
      new Redirect("/agreement?next=%2Fdashboard"),
    );
  });

  it("returns the member once every step is done", async () => {
    const access = await getMembershipAccess();
    expect(access.id).toBe(member.id);
    expect(access.profile.full_name).toBe("Ada Lovelace");
    expect(convex.called("profiles:current")).toEqual([
      { name: "profiles:current", args: {}, token: memberToken },
    ]);
  });

  it("reports an outage instead of signing the member out", async () => {
    convex.on("profiles:current", () => {
      throw new Error("down");
    });
    await expect(getMembershipAccess()).rejects.toThrow(
      "temporarily unavailable",
    );
    await expect(getPublicAccount()).resolves.toEqual({
      account: null,
      unavailable: true,
    });
  });
});

describe("sign out", () => {
  const post = (
    from: string,
    refresh = "refresh-token",
    extra: Record<string, string> = {},
  ) =>
    signOut(
      new NextRequest(`${origin}/auth/signout`, {
        method: "POST",
        headers: {
          origin: from,
          cookie: `${AUTH_JWT_COOKIE}=jwt; ${AUTH_REFRESH_COOKIE}=${refresh}`,
          ...extra,
        },
      }),
    );

  beforeEach(() => convex.on("auth:signOut", () => null));

  it("refuses requests from other sites", async () => {
    expect((await post("https://evil.example")).status).toBe(403);
    expect(
      (
        await post("null", "refresh-token", {
          "sec-fetch-site": "cross-site",
        })
      ).status,
    ).toBe(403);
    expect((await post("null")).status).toBe(403);
    expect(convex.called("auth:signOut")).toEqual([]);
  });

  it("accepts a same-origin sign-out whose Origin is null", async () => {
    const response = await post("null", "refresh-token", {
      "sec-fetch-site": "same-origin",
    });
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(`${origin}/join`);
    expect(convex.called("auth:signOut")[0].args).toEqual({
      refreshToken: "refresh-token",
    });
  });

  it("ends the session, clears both cookies and returns to join", async () => {
    const response = await post(origin);
    expect(response.headers.get("location")).toBe(`${origin}/join`);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(convex.called("auth:signOut")[0].args).toEqual({
      refreshToken: "refresh-token",
    });
    const cleared = response.headers.getSetCookie().join("\n");
    expect(cleared).toContain(`${AUTH_JWT_COOKIE}=;`);
    expect(cleared).toContain(`${AUTH_REFRESH_COOKIE}=;`);
  });

  it("reports a failed sign-out", async () => {
    convex.on("auth:signOut", () => {
      throw new Error("down");
    });
    expect((await post(origin)).headers.get("location")).toBe(
      `${origin}/dashboard?error=signout`,
    );
  });
});

describe("saveProfile", () => {
  const empty = { values: complete as never, errors: {}, message: "" };
  const save = (entries: Record<string, string | string[]>) =>
    saveProfile(empty, form(entries));

  beforeEach(() =>
    convex.on("profiles:save", () => ({
      ...member,
      profile: { ...profile, agreement_version: null },
    })),
  );

  it("keeps the details when sign-in is unavailable", async () => {
    convex.on("profiles:current", () => {
      throw new Error("down");
    });
    const state = await save(complete);
    expect(state.message).toMatch("temporarily unavailable");
    expect(state.values.full_name).toBe("Ada Lovelace");
    expect(convex.called("profiles:save")).toEqual([]);
  });

  it("sends a signed-out visitor to join", async () => {
    signedIn(null);
    await expect(
      save({ ...complete, next: "/dashboard/profile" }),
    ).rejects.toEqual(new Redirect("/join?next=%2Fdashboard%2Fprofile"));
  });

  it("returns field errors without saving", async () => {
    const state = await save({ ...complete, phone: "call me" });
    expect(state.errors.phone).toBeDefined();
    expect(convex.called("profiles:save")).toEqual([]);
  });

  it("requires a country when none is selected", async () => {
    const state = await save({ ...complete, country_code: "" });
    expect(state.errors.country_code).toBe("Country is required.");
    expect(convex.called("profiles:save")).toEqual([]);
  });

  it("rejects repeated fields", async () => {
    const state = await save({ ...complete, full_name: ["Ada", "Eve"] });
    expect(state.errors.full_name).toBeDefined();
  });

  it("saves the profile as the member and moves on to the agreement", async () => {
    await expect(save(complete)).rejects.toEqual(
      new Redirect("/agreement?next=%2Fdashboard"),
    );
    expect(convex.called("profiles:save")).toEqual([
      {
        name: "profiles:save",
        token: memberToken,
        args: {
          values: {
            full_name: "Ada Lovelace",
            country_code: "GB",
            postal_code: "N1 9GU",
            phone: "+44 20 7946 0000",
            city: "",
            region: "",
            address: "",
          },
        },
      },
    ]);
  });

  it("returns to the requested page once the agreement is accepted", async () => {
    convex.on("profiles:save", () => member);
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
    convex.on("profiles:save", () => {
      throw new Error("down");
    });
    const state = await save(complete);
    expect(state.message).toMatch("couldn’t save your profile");
    expect(state.values.full_name).toBe("Ada Lovelace");
  });
});

describe("acceptAgreement", () => {
  const accept = (entries: Record<string, string>) =>
    acceptAgreement({ error: null }, form(entries));
  const agreed = { agree: "yes", version: AGREEMENT_VERSION };

  beforeEach(() => convex.on("profiles:acceptAgreement", () => null));

  it("requires the box to be ticked", async () => {
    expect(await accept({ version: AGREEMENT_VERSION })).toEqual({
      error: "Tick the box to agree before continuing.",
    });
    expect(convex.called("profiles:acceptAgreement")).toEqual([]);
  });

  it("rejects an agreement that changed while the page was open", async () => {
    expect((await accept({ agree: "yes", version: "old" })).error).toMatch(
      "updated while this page was open",
    );
  });

  it("sends a signed-out visitor to join", async () => {
    signedIn(null);
    await expect(accept(agreed)).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard"),
    );
  });

  it("asks for a complete profile first", async () => {
    signedIn({ phone: null });
    await expect(accept(agreed)).rejects.toEqual(
      new Redirect("/onboarding?next=%2Fdashboard"),
    );
  });

  it("records the current version and continues", async () => {
    await expect(
      accept({ ...agreed, next: "/dashboard/profile" }),
    ).rejects.toEqual(new Redirect("/dashboard/profile"));
    expect(convex.called("profiles:acceptAgreement")).toEqual([
      {
        name: "profiles:acceptAgreement",
        args: { version: AGREEMENT_VERSION },
        token: memberToken,
      },
    ]);
  });

  it("reports a failed save", async () => {
    convex.on("profiles:acceptAgreement", () => {
      throw new Error("down");
    });
    expect(await accept(agreed)).toEqual({
      error: "We couldn’t save your agreement. Please try again.",
    });
  });
});

describe("saveInterest", () => {
  const interest = (entries: Record<string, string>) =>
    saveInterest({ message: "" }, form(entries));

  beforeEach(() => convex.on("intake:registerInterest", () => null));

  it("validates the choice and email before saving", async () => {
    expect(
      await interest({ interest: "admin", email: "ada@example.org" }),
    ).toEqual({ message: "Choose a valid interest." });
    expect(await interest({ interest: "fellowship", email: "nope" })).toEqual({
      message: "Enter a valid email address.",
    });
    expect(convex.called("intake:registerInterest")).toEqual([]);
  });

  it("blocks bots", async () => {
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    const state = await interest({
      interest: "fellowship",
      email: "ada@example.org",
    });
    expect(state.saved).toBeUndefined();
    expect(convex.called("intake:registerInterest")).toEqual([]);
  });

  it("saves anonymously through intake", async () => {
    expect(
      await interest({
        interest: "start-a-circle",
        email: " ada@example.org ",
      }),
    ).toEqual({ message: "", saved: true });
    expect(convex.called("intake:registerInterest")).toEqual([
      {
        name: "intake:registerInterest",
        args: { topic: "start-a-circle", email: "ada@example.org" },
        token: undefined,
      },
    ]);
  });

  it("asks to retry when the backend fails", async () => {
    convex.on("intake:registerInterest", () => {
      throw new Error("down");
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(
      await interest({ interest: "membership", email: "ada@example.org" }),
    ).toEqual({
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

  it("suggests the Google name only before one is saved", () => {
    expect(initialProfileValues({ full_name: null }, "Ada").full_name).toBe(
      "Ada",
    );
    expect(
      initialProfileValues({ full_name: "Ada Lovelace" }, "Ada").full_name,
    ).toBe("Ada Lovelace");
  });
});

describe("Google accounts", () => {
  const google = (
    id: string,
    email = "ada@example.org",
    emailVerified = true,
  ) => ({
    method: {
      name: "google" as const,
      profile: {
        id,
        email,
        emailVerified,
        name: "Ada",
        picture: "https://img/a",
      },
    },
  });
  let t: ReturnType<typeof backend>;

  beforeEach(() => {
    t = backend();
  });

  const users = () => t.run((ctx) => ctx.db.query("users").collect());
  const profiles = () => t.run((ctx) => ctx.db.query("profiles").collect());

  it("signs an imported member back in by Google account", async () => {
    const id = await t.run((ctx) =>
      ctx.db.insert("users", { legacyId: "user-1", googleSubject: "g-1" }),
    );
    expect(
      await t.mutation(internal.users.createGoogleUser, google("g-1")),
    ).toBe(id);
    expect(await users()).toHaveLength(1);
  });

  it("links an imported member by verified email only", async () => {
    const id = await seedMember(t, "user-1");
    await t.run((ctx) => ctx.db.patch(id, { email: "ada@example.org" }));
    expect(
      await t.mutation(
        internal.users.createGoogleUser,
        google("g-2", "Ada@Example.org"),
      ),
    ).toBe(id);
    expect((await users())[0]).toMatchObject({
      googleSubject: "g-2",
      name: "Ada",
    });
    const unverified = await t.mutation(
      internal.users.createGoogleUser,
      google("g-3", "ada@example.org", false),
    );
    expect(unverified).not.toBe(id);
  });

  it("creates a new member with an empty profile", async () => {
    const id = await t.mutation(internal.users.createGoogleUser, google("g-1"));
    expect(await profiles()).toEqual([
      expect.objectContaining({ userId: id, primaryEmail: "ada@example.org" }),
    ]);
    auth.userId = id;
    expect(await t.query(api.profiles.current, {})).toMatchObject({
      email: "ada@example.org",
      suggestedName: "Ada",
      profile: { full_name: null, agreement_version: null },
    });
  });

  it("never gives two members the same email", async () => {
    await t.mutation(internal.users.createGoogleUser, google("g-1"));
    await t.mutation(
      internal.users.createGoogleUser,
      google("g-2", "eve@example.org"),
    );
    const second = await t.mutation(
      internal.users.createGoogleUser,
      google("g-3", "eve@example.org", false),
    );
    await t.mutation(internal.users.onGoogleSignIn, {
      ...google("g-3", "ada@example.org"),
      userId: second,
    });
    const emails = (await users()).map((user) => user.email).filter(Boolean);
    expect(new Set(emails).size).toBe(emails.length);
  });
});

describe("member backend", () => {
  let t: ReturnType<typeof backend>;
  const values = {
    full_name: " Ada Lovelace ",
    country_code: "gb",
    postal_code: "N1 9GU",
    phone: "+44 20 7946 0000",
    city: "",
    region: "",
    address: "",
  };

  beforeEach(async () => {
    t = backend();
    auth.userId = await seedMember(t, "user-1", { city: "London" });
  });

  it("answers signed-out visitors with no member", async () => {
    auth.userId = null;
    expect(await t.query(api.profiles.current, {})).toBeNull();
    await expect(t.mutation(api.profiles.save, { values })).rejects.toThrow();
  });

  it("saves the cleaned profile and clears emptied fields", async () => {
    const saved = await t.mutation(api.profiles.save, { values });
    expect(saved.profile).toEqual({
      full_name: "Ada Lovelace",
      country_code: "GB",
      postal_code: "N1 9GU",
      phone: "+44 20 7946 0000",
      city: null,
      region: null,
      address: null,
      agreement_version: null,
    });
  });

  it("rejects a profile the form would reject", async () => {
    await expect(
      t.mutation(api.profiles.save, {
        values: { ...values, phone: "call me" },
      }),
    ).rejects.toThrow("INVALID_PROFILE");
  });

  it("accepts only the current agreement for a complete profile", async () => {
    await expect(
      t.mutation(api.profiles.acceptAgreement, { version: AGREEMENT_VERSION }),
    ).rejects.toThrow("PROFILE_INCOMPLETE");
    await t.mutation(api.profiles.save, { values });
    await expect(
      t.mutation(api.profiles.acceptAgreement, { version: "2000-01-01" }),
    ).rejects.toThrow("INVALID_VERSION");
    await t.mutation(api.profiles.acceptAgreement, {
      version: AGREEMENT_VERSION,
    });
    const current = await t.query(api.profiles.current, {});
    expect(current?.profile.agreement_version).toBe(AGREEMENT_VERSION);
    expect(hasAcceptedAgreement(current?.profile ?? {})).toBe(true);
  });

  it("records each interest once per email", async () => {
    auth.userId = null;
    await t.mutation(api.intake.registerInterest, {
      topic: "fellowship",
      email: " Ada@Example.org ",
    });
    await t.mutation(api.intake.registerInterest, {
      topic: "fellowship",
      email: "ada@example.org",
    });
    await expect(
      t.mutation(api.intake.registerInterest, {
        topic: "fellowship",
        email: "nope",
      }),
    ).rejects.toThrow("INVALID_EMAIL");
    const rows = await t.run((ctx) => ctx.db.query("interests").collect());
    expect(rows.map((row) => row.email)).toEqual(["ada@example.org"]);
  });
});
