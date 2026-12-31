import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { auth, backend, convex, jar, memberToken, seedMember } from "./fakes";
import { signedIn } from "@/lib/convex";
import { config } from "@/proxy";
import { passesBotCheck } from "@/lib/validation";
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

vi.mock("next/headers", async () => (await import("./fakes")).nextHeaders);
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

const sent = () => convex.calls.map(({ name, args }) => ({ name, args }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  convex.reset();
  jar.reset();
  vi.mocked(signedIn).mockResolvedValue({
    url: "https://test.convex.cloud",
    token: undefined,
  });
  convex.on("forms:addSignup", () => ({ ok: true }));
  convex.on("forms:addCall", () => ({ ok: true }));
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
    expect(convex.calls).toEqual([
      {
        name: "forms:addSignup",
        token: undefined,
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
      },
    ]);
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
    expect(convex.calls).toEqual([]);
  });

  it("sends no districts for a ZIP outside California, and a missing time as 0", async () => {
    await signUp({
      ...person,
      zip: "10001",
      elapsed: "soon" as unknown as number,
    });
    expect(sent()[0].args).toMatchObject({
      zip: "10001",
      assembly: "",
      senate: "",
      otherDistricts: "",
      elapsed: 0,
    });
  });

  it("quietly drops the honeypot and bots", async () => {
    expect(await signUp({ ...person, website: "spam.example" })).toEqual({
      ok: true,
    });
    vi.mocked(passesBotCheck).mockResolvedValueOnce(false);
    expect(await signUp(person)).toMatchObject({ ok: false });
    expect(convex.calls).toEqual([]);
  });

  it("passes on Convex's readable error, or a general one", async () => {
    convex.on("forms:addSignup", () => ({
      ok: false,
      error: "Please enter a valid email.",
    }));
    expect(await signUp(person)).toEqual({
      ok: false,
      error: "Please enter a valid email.",
    });
    convex.on("forms:addSignup", () => {
      throw new Error("offline");
    });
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
    expect(sent()).toEqual([
      {
        name: "forms:addCall",
        args: {
          kind: "call",
          office: "senate",
          district: "28",
          official: expect.any(String),
          elapsed: 5000,
        },
      },
    ]);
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
    const bodies = sent();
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

  it("ignores input that is not an object", async () => {
    await logCall(null as unknown as Parameters<typeof logCall>[0]);
    expect(convex.calls).toEqual([]);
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
    expect(convex.calls).toEqual([]);
  });
});

describe("linking calls to sign-ups and members", () => {
  const legislatorCall = {
    kind: "call" as const,
    step: "senate",
    district: 28,
    elapsed: 5000,
  };

  it("remembers the sign-up in an httpOnly cookie", async () => {
    convex.on("forms:addSignup", () => ({ ok: true, signupId: "signup-1" }));
    expect(await signUp(person)).toEqual({ ok: true });
    expect(jar.get("cml-signup")?.value).toBe("signup-1");
    expect(jar.options.get("cml-signup")).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/action",
    });
  });

  it("refreshes the member's session for the page's Server Actions", () => {
    expect(config.matcher).toContainEqual({
      source: "/action/take-action",
      has: [{ type: "header", key: "next-action" }],
    });
  });

  it("sends the remembered sign-up with each call", async () => {
    jar.set("cml-signup", "signup-1");
    await logCall(legislatorCall);
    expect(sent()[0].args).toMatchObject({ signup: "signup-1" });
  });

  it("acts as the member when signed in, and logs each call once", async () => {
    vi.mocked(signedIn).mockResolvedValue({
      url: "https://test.convex.cloud",
      token: memberToken,
    });
    await logCall(legislatorCall);
    expect(convex.calls.map((call) => call.token)).toEqual([memberToken]);

    convex.reset();
    convex.on("forms:addCall", () => {
      throw new Error("response lost");
    });
    await logCall(legislatorCall);
    expect(convex.calls.map((call) => call.token)).toEqual([memberToken]);
  });
});

describe("special session backend", () => {
  const signup = {
    first: "Ada",
    last: "Lovelace",
    email: "ada@example.org",
    zip: "90001",
    elapsed: 9000,
  };
  const call = {
    kind: "call" as const,
    office: "senate",
    district: "28",
    official: "Senator",
    elapsed: 9000,
  };

  it("answers a repeated email exactly like a new one", async () => {
    const t = backend();
    const first = await t.mutation(api.forms.addSignup, signup);
    const again = await t.mutation(api.forms.addSignup, {
      ...signup,
      email: "ADA@example.org",
    });
    expect(first).toMatchObject({ ok: true });
    expect(again).toEqual(first);
  });

  it("links a signed-in member's sign-up when the email is theirs", async () => {
    const t = backend();
    const { signupId } = (await t.mutation(api.forms.addSignup, signup)) as {
      signupId: Id<"signups">;
    };
    const stranger = await seedMember(t, "stranger");
    await t.run((ctx) =>
      ctx.db.patch(stranger, { email: "someone@example.org" }),
    );
    auth.userId = stranger;
    await t.mutation(api.forms.addSignup, signup);
    expect((await t.run((ctx) => ctx.db.get(signupId)))?.userId).toBe(
      undefined,
    );
    const ada = await seedMember(t, "ada");
    await t.run((ctx) => ctx.db.patch(ada, { email: "ada@example.org" }));
    auth.userId = ada;
    await t.mutation(api.forms.addSignup, signup);
    expect((await t.run((ctx) => ctx.db.get(signupId)))?.userId).toBe(ada);
  });

  it("links a new sign-up only to the member whose email it is", async () => {
    const t = backend();
    const ada = await seedMember(t, "ada");
    await t.run((ctx) => ctx.db.patch(ada, { email: "ada@example.org" }));
    auth.userId = ada;
    const theirs = (await t.mutation(api.forms.addSignup, signup)) as {
      signupId: Id<"signups">;
    };
    const other = (await t.mutation(api.forms.addSignup, {
      ...signup,
      email: "grace@example.org",
    })) as { signupId: Id<"signups"> };
    const owner = async (id: Id<"signups">) =>
      (await t.run((ctx) => ctx.db.get(id)))?.userId;
    expect(await owner(theirs.signupId)).toBe(ada);
    expect(await owner(other.signupId)).toBe(undefined);
  });

  it("records the sign-up and member behind a call", async () => {
    const t = backend();
    const { signupId } = (await t.mutation(api.forms.addSignup, signup)) as {
      signupId: Id<"signups">;
    };
    const ada = await seedMember(t, "ada");
    await t.mutation(api.forms.addCall, { ...call, signup: signupId });
    auth.userId = ada;
    await t.mutation(api.forms.addCall, call);
    const rows = await t.run((ctx) => ctx.db.query("calls").collect());
    expect(rows.map((row) => [row.signupId, row.userId])).toEqual([
      [signupId, undefined],
      [undefined, ada],
    ]);
  });

  it("drops a sign-up that is not real", async () => {
    const t = backend();
    const { signupId } = (await t.mutation(api.forms.addSignup, signup)) as {
      signupId: Id<"signups">;
    };
    await t.run((ctx) => ctx.db.delete(signupId));
    await t.mutation(api.forms.addCall, { ...call, signup: "not-an-id" });
    await t.mutation(api.forms.addCall, { ...call, signup: signupId });
    const rows = await t.run((ctx) => ctx.db.query("calls").collect());
    expect(rows.map((row) => row.signupId)).toEqual([undefined, undefined]);
  });
});

describe("special session backend checks", () => {
  const signup = {
    first: "Ada",
    last: "Lovelace",
    email: "ada@example.org",
    zip: "90001",
    elapsed: 9000,
  };
  const call = {
    kind: "call" as const,
    office: "senate",
    district: "28",
    official: "Senator",
    elapsed: 9000,
  };
  const rows = async (
    t: ReturnType<typeof backend>,
    table: "signups" | "calls",
  ) => t.run((ctx) => ctx.db.query(table).collect());

  it("drops the honeypot and anything sent too fast, without writing", async () => {
    const t = backend();
    expect(
      await t.mutation(api.forms.addSignup, { ...signup, website: "x" }),
    ).toEqual({ ok: true });
    expect(
      await t.mutation(api.forms.addSignup, { ...signup, elapsed: 1000 }),
    ).toEqual({ ok: true });
    expect(
      await t.mutation(api.forms.addCall, { ...call, website: "x" }),
    ).toEqual({ ok: true });
    expect(
      await t.mutation(api.forms.addCall, { ...call, elapsed: 1000 }),
    ).toEqual({ ok: true });
    expect(await rows(t, "signups")).toEqual([]);
    expect(await rows(t, "calls")).toEqual([]);
  });

  it("checks a sign-up's name, email and ZIP again", async () => {
    const t = backend();
    for (const bad of [
      { first: " " },
      { last: "" },
      { email: "ada@" },
      { zip: "9000" },
    ])
      expect(
        await t.mutation(api.forms.addSignup, { ...signup, ...bad }),
      ).toMatchObject({ ok: false });
    expect(await rows(t, "signups")).toEqual([]);
  });

  it("cleans what it stores", async () => {
    const t = backend();
    await t.mutation(api.forms.addSignup, {
      email: " Ada@Example.ORG ",
      name: "Ada  King Lovelace",
      zip: "90001",
      assembly: "81",
      senate: "33",
      otherDistricts: "AD 62; =cmd()",
      page: "take-action#start",
      elapsed: 9000,
    });
    expect(await rows(t, "signups")).toMatchObject([
      {
        first: "Ada",
        last: "King Lovelace",
        email: "ada@example.org",
        assembly: null,
        senate: 33,
        otherDistricts: "",
      },
    ]);
  });

  it("accepts only real offices and districts for a call", async () => {
    const t = backend();
    expect(
      await t.mutation(api.forms.addCall, { ...call, office: "mayor" }),
    ).toEqual({ ok: false, error: "Unknown office." });
    expect(
      await t.mutation(api.forms.addCall, { ...call, district: "41" }),
    ).toEqual({ ok: false, error: "Unknown district." });
    expect(
      await t.mutation(api.forms.addCall, {
        ...call,
        office: "assembly",
        district: "81",
      }),
    ).toEqual({ ok: false, error: "Unknown district." });
    expect(
      await t.mutation(api.forms.addCall, {
        ...call,
        kind: "click",
        office: "governor",
        district: "12",
        official: "x".repeat(200),
      }),
    ).toEqual({ ok: true });
    expect(await rows(t, "calls")).toMatchObject([
      {
        kind: "click",
        office: "Governor",
        district: null,
        official: "x".repeat(80),
      },
    ]);
  });

  it("exports a table as CSV, safe to open in a spreadsheet", async () => {
    const t = backend();
    await t.mutation(api.forms.addSignup, {
      ...signup,
      first: "=HYPERLINK(1)",
      last: 'Lovelace, "Ada"',
    });
    await t.mutation(api.forms.addCall, call);
    const signups = await t.query(internal.admin.csv, {
      table: "signups",
      cursor: null,
    });
    expect(signups.header).toBe(
      "timestamp,first,last,email,zip,assembly,senate,otherDistricts,page,userId",
    );
    expect(signups.isDone).toBe(true);
    expect(signups.lines).toHaveLength(1);
    expect(signups.lines[0]).toMatch(
      /^\S+Z,'=HYPERLINK\(1\),"Lovelace, ""Ada""",ada@example\.org,90001,,,,,$/,
    );
    const calls = await t.query(internal.admin.csv, {
      table: "calls",
      cursor: null,
    });
    expect(calls.header).toBe(
      "timestamp,kind,office,district,official,signupId,userId",
    );
    expect(calls.lines[0]).toMatch(/,call,Senate,28,Senator,,$/);
  });

  it("checks a report and keeps unapproved rows off the public list", async () => {
    const t = backend();
    const report = {
      zip: "90001",
      type: "Other",
      description: "Met the district office.",
      assembly: "57",
      senate: "33",
      elapsed: 9000,
    };
    expect(
      await t.mutation(api.forms.addReport, { ...report, zip: "9000" }),
    ).toEqual({ ok: false, error: "Please enter a 5-digit ZIP code." });
    expect(
      await t.mutation(api.forms.addReport, { ...report, type: "Nope" }),
    ).toEqual({ ok: false, error: "Please choose a type of action." });
    expect(
      await t.mutation(api.forms.addReport, {
        ...report,
        description: "short",
      }),
    ).toEqual({
      ok: false,
      error: "Please add a sentence or two about how it went.",
    });
    expect(await t.mutation(api.forms.addReport, report)).toEqual({ ok: true });
    expect(await t.query(api.forms.approvedReports, {})).toEqual([]);
    const id = await t.run(async (ctx) => {
      const rows = await ctx.db.query("reports").collect();
      return rows[0]!._id;
    });
    await t.mutation(internal.admin.setApproved, { id });
    expect(await t.query(api.forms.approvedReports, {})).toMatchObject([
      {
        assembly: 57,
        senate: 33,
        type: "Other",
        description: "Met the district office.",
      },
    ]);
  });

  it("lists reports waiting for review and approves one", async () => {
    const t = backend();
    const id = await t.run((ctx) =>
      ctx.db.insert("reports", {
        zip: "90001",
        assembly: 57,
        senate: 33,
        type: "Other",
        description: "Met the district office.",
        approved: false,
      }),
    );
    expect(await t.query(internal.admin.pendingReports, {})).toMatchObject([
      { id, zip: "90001", type: "Other" },
    ]);
    await t.mutation(internal.admin.setApproved, { id });
    expect(await t.query(internal.admin.pendingReports, {})).toEqual([]);
  });
});
