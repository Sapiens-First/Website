import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "@/convex/_generated/api";
import { backend } from "./fakes";
import { registerCore as registerAuth } from "@convex-dev/auth/test";
import {
  registerEmail,
  registerResendStub,
  sentEmails,
  stubEmailSender,
} from "@convex-dev/auth/components/email/test";
import { components } from "@/convex/_generated/api";
import { registerPassword } from "@convex-dev/auth/components/password/test";
import { registerGoogleOauth } from "@convex-dev/auth/components/google/test";

function enableEmailAuth() {
  vi.stubEnv("AUTH_EMAIL_SENDER", "resend");
  vi.stubEnv("RESEND_API_KEY", "re_test_key");
  vi.stubEnv("AUTH_EMAIL_FROM", "Sapiens First <no-reply@sapiensfirst.org>");
  vi.stubEnv("SITE_URL", "http://localhost:3000");
}

function authBackend() {
  const t = backend();
  registerAuth(t);
  registerEmail(t);
  registerPassword(t);
  registerGoogleOauth(t);
  registerResendStub(t);
  return t;
}

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "https://test.convex.cloud");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("email password flag", () => {
  it("stays off until Resend is fully configured", async () => {
    const t = authBackend();
    expect(await t.query(api.auth.emailPasswordEnabled, {})).toBe(false);
    await expect(
      t.mutation(api.auth.signUpWithEmailPassword, {
        email: "ada@example.org",
        password: "CorrectHorse1",
      }),
    ).rejects.toThrow();
  });

  it("returns PASSWORD_TOO_COMMON instead of failing the sign-up", async () => {
    enableEmailAuth();
    const t = authBackend().withRequestMetadata({
      ip: "203.0.113.8",
      userAgent: "vitest",
    });
    expect(
      await t.mutation(api.auth.signUpWithEmailPassword, {
        email: "ada@example.org",
        password: "1234567890",
      }),
    ).toEqual({
      success: false,
      userError: { error: "PASSWORD_TOO_COMMON" },
    });
    expect(await t.run((ctx) => ctx.db.query("users").collect())).toHaveLength(
      0,
    );
  });

  it("turns on when the Resend flag and secrets are set", async () => {
    enableEmailAuth();
    const t = authBackend();
    expect(await t.query(api.auth.emailPasswordEnabled, {})).toBe(true);
  });

  it("does not export the unguarded email-password mutations", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(new URL("../convex/auth.ts", import.meta.url), "utf8"),
    );
    expect(source).not.toMatch(/export const begin/);
  });

  it("shows a retry message when the sign-in ticket request throws", async () => {
    const source = await import("node:fs/promises").then((fs) =>
      fs.readFile(
        new URL(
          "../components/members/email-password-form.tsx",
          import.meta.url,
        ),
        "utf8",
      ),
    );
    expect(source).toContain("await beginSignIn({ email: parsedEmail })");
    expect(source).toContain("Something went wrong. Please try again.");
    expect(source).toMatch(
      /await beginSignIn\(\{ email: parsedEmail \}\)[\s\S]*catch \{[\s\S]*Something went wrong\. Please try again\./,
    );
  });
});

describe("email password mail", () => {
  it("does not call Resend when the flag is off", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const t = authBackend();
    await expect(
      t.mutation(api.auth.signUpWithEmailPassword, {
        email: "ada@example.org",
        password: "CorrectHorse1",
      }),
    ).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await sentEmails(t)).toEqual([]);
  });

  it("sends the confirmation message through Resend when the flag is on", async () => {
    enableEmailAuth();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const root = authBackend();
    const emailSender = await stubEmailSender(root);
    const t = root.withRequestMetadata({
      ip: "203.0.113.7",
      userAgent: "vitest",
    });
    const userId = await t.mutation(internal.users.createEmailPasswordUser, {
      method: { name: "emailPassword", profile: {} },
    });
    const started = await t.mutation(
      components.authEmail.challenge.signUp._internal_dangerous_start,
      {
        email: "ada@example.org",
        userId,
        url: "http://localhost:3000/validate-email",
        emailSender,
      },
    );
    expect(started.success).toBe(true);
    const emails = await sentEmails(root);
    expect(emails).toHaveLength(1);
    expect(emails[0]?.to).toEqual(["ada@example.org"]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("account linking", () => {
  const google = (id: string, email = "ada@example.org") => ({
    method: {
      name: "google" as const,
      profile: {
        id,
        email,
        emailVerified: true,
        name: "Ada",
        picture: "https://img/a",
      },
    },
  });
  const emailPassword = {
    method: { name: "emailPassword" as const, profile: {} },
  };

  it("refuses email sign-up when a member already has that address", async () => {
    enableEmailAuth();
    const t = authBackend().withRequestMetadata({
      ip: "203.0.113.7",
      userAgent: "vitest",
    });
    await t.mutation(internal.users.createGoogleUser, google("g-1"));
    expect(
      await t.mutation(api.auth.signUpWithEmailPassword, {
        email: "Ada@Example.org",
        password: "CorrectHorse1",
      }),
    ).toEqual({
      success: false,
      userError: { error: "EMAIL_TAKEN" },
    });
    expect(await t.run((ctx) => ctx.db.query("users").collect())).toHaveLength(
      1,
    );
  });

  it("refuses confirmation when another member took the address first", async () => {
    enableEmailAuth();
    const root = authBackend();
    const emailSender = await stubEmailSender(root);
    const t = root.withRequestMetadata({
      ip: "203.0.113.9",
      userAgent: "vitest",
    });
    const emailUser = await t.mutation(
      internal.users.createEmailPasswordUser,
      emailPassword,
    );
    const started = await t.mutation(
      components.authEmail.challenge.signUp._internal_dangerous_start,
      {
        email: "ada@example.org",
        userId: emailUser,
        url: "http://localhost:3000/validate-email",
        emailSender,
      },
    );
    expect(started.success).toBe(true);
    if (!started.success) return;
    const googleUser = await t.mutation(
      internal.users.createGoogleUser,
      google("g-race"),
    );
    const googleBefore = await t.run((ctx) => ctx.db.get(googleUser));
    const [message] = await sentEmails(root);
    const link = message?.text
      ?.split("\n")
      .find((line) => line.startsWith("http"));
    const code = link ? new URL(link).searchParams.get("code") : null;
    expect(code).toBeTruthy();
    expect(
      await t.mutation(api.auth.completeSignUpWithEmailPassword, {
        emailCode: code ?? "",
        browserSecret: started.browserSecret,
      }),
    ).toEqual({
      status: "error",
      userError: { error: "EMAIL_TAKEN" },
    });
    expect(await t.run((ctx) => ctx.db.get(googleUser))).toEqual(googleBefore);
    expect(
      (await t.run((ctx) => ctx.db.get(emailUser)))?.email,
    ).toBeUndefined();
    expect(await t.run((ctx) => ctx.db.query("users").collect())).toHaveLength(
      2,
    );
    expect(
      await t.query(components.auth.public.listSessions, { userId: emailUser }),
    ).toEqual([]);
    expect(
      await t.query(components.authEmail.verifiedEmails.getPrimaryEmail, {
        userId: emailUser,
      }),
    ).toBeNull();
    expect(
      await t.mutation(api.auth.startPasswordRecovery, {
        email: "ada@example.org",
      }),
    ).toEqual({
      success: false,
      userError: { error: "EMAIL_NOT_FOUND" },
    });
  });

  it("does not link Google sign-in to an unconfirmed email sign-up", async () => {
    const t = authBackend();
    const emailUser = await t.mutation(
      internal.users.createEmailPasswordUser,
      emailPassword,
    );
    const googleUser = await t.mutation(
      internal.users.createGoogleUser,
      google("g-pending"),
    );
    expect(googleUser).not.toBe(emailUser);
    expect(await t.run((ctx) => ctx.db.query("users").collect())).toHaveLength(
      2,
    );
    expect(
      (await t.run((ctx) => ctx.db.get(emailUser)))?.email,
    ).toBeUndefined();
  });

  it("refuses email sign-in that skips the visitor lookup ticket", async () => {
    enableEmailAuth();
    const t = authBackend().withRequestMetadata({
      ip: "203.0.113.21",
      userAgent: "vitest",
    });
    await expect(
      t.mutation(api.auth.signInWithEmailPassword, {
        email: "ada@example.org",
        password: "CorrectHorse1",
        ticket: "missing",
      }),
    ).resolves.toEqual({
      status: "error",
      userError: { error: "USER_NOT_FOUND" },
    });
  });

  it("spends a visitor lookup ticket on the first sign-in attempt", async () => {
    enableEmailAuth();
    const t = authBackend().withRequestMetadata({
      ip: "203.0.113.22",
      userAgent: "vitest",
    });
    const ticket = await t.mutation(api.auth.prepareEmailPasswordSignIn, {
      email: "ada@example.org",
    });
    expect(ticket.success).toBe(true);
    if (!ticket.success) return;
    expect(
      await t.mutation(api.auth.signInWithEmailPassword, {
        email: "ada@example.org",
        password: "CorrectHorse1",
        ticket: ticket.ticket,
      }),
    ).toEqual({
      status: "error",
      userError: { error: "USER_NOT_FOUND" },
    });
    expect(
      await t.run((ctx) => ctx.db.query("emailSignInTickets").collect()),
    ).toEqual([]);
    expect(
      await t.mutation(api.auth.signInWithEmailPassword, {
        email: "ada@example.org",
        password: "CorrectHorse1",
        ticket: ticket.ticket,
      }),
    ).toEqual({
      status: "error",
      userError: { error: "USER_NOT_FOUND" },
    });
  });

  it("rejects an oversized sign-in email before storing it", async () => {
    enableEmailAuth();
    const t = authBackend().withRequestMetadata({
      ip: "203.0.113.25",
      userAgent: "vitest",
    });
    expect(
      await t.mutation(api.auth.prepareEmailPasswordSignIn, {
        email: `${"a".repeat(250)}@example.org`,
      }),
    ).toEqual({
      success: false,
      userError: { error: "INVALID_EMAIL" },
    });
    expect(
      await t.run((ctx) => ctx.db.query("emailSignInTickets").collect()),
    ).toEqual([]);
  });

  it("deletes expired sign-in tickets and limits in a bounded batch", async () => {
    enableEmailAuth();
    const t = authBackend().withRequestMetadata({
      ip: "203.0.113.26",
      userAgent: "vitest",
    });
    await t.run(async (ctx) => {
      await ctx.db.insert("emailSignInTickets", {
        token: "expired-ticket",
        email: "old@example.org",
        expiresAt: Date.now() - 1,
      });
      await ctx.db.insert("emailSignInLimits", {
        key: "ip:203.0.113.99",
        count: 4,
        resetAt: Date.now() - 1,
      });
    });
    expect(
      await t.mutation(api.auth.prepareEmailPasswordSignIn, {
        email: "ada@example.org",
      }),
    ).toMatchObject({ success: true });
    const tickets = await t.run((ctx) =>
      ctx.db.query("emailSignInTickets").collect(),
    );
    const limits = await t.run((ctx) =>
      ctx.db.query("emailSignInLimits").collect(),
    );
    expect(tickets.map((row) => row.token)).not.toContain("expired-ticket");
    expect(limits.map((row) => row.key)).not.toContain("ip:203.0.113.99");
  });

  it("rate-limits visitor sign-in lookups by the caller address", async () => {
    enableEmailAuth();
    const t = authBackend().withRequestMetadata({
      ip: "203.0.113.23",
      userAgent: "vitest",
    });
    for (let attempt = 0; attempt < 60; attempt += 1) {
      expect(
        await t.mutation(api.auth.prepareEmailPasswordSignIn, {
          email: `nobody-${attempt}@example.org`,
        }),
      ).toMatchObject({ success: true });
    }
    const limited = await t.mutation(api.auth.prepareEmailPasswordSignIn, {
      email: "nobody-last@example.org",
    });
    expect(limited.success).toBe(false);
    if (limited.success) return;
    expect(limited.userError.error).toBe("RATE_LIMITED");
  });

  it("does not treat a Google-only address as a password account", async () => {
    enableEmailAuth();
    const t = authBackend().withRequestMetadata({
      ip: "203.0.113.24",
      userAgent: "vitest",
    });
    await t.mutation(internal.users.createGoogleUser, google("g-signin"));
    const ticket = await t.mutation(api.auth.prepareEmailPasswordSignIn, {
      email: "ada@example.org",
    });
    expect(ticket.success).toBe(true);
    if (!ticket.success) return;
    expect(
      await t.mutation(api.auth.signInWithEmailPassword, {
        email: "ada@example.org",
        password: "CorrectHorse1",
        ticket: ticket.ticket,
      }),
    ).toEqual({
      status: "error",
      userError: { error: "USER_NOT_FOUND" },
    });
  });

  it("links a later Google sign-in to the email member with the same address", async () => {
    const t = authBackend();
    const emailUser = await t.mutation(
      internal.users.createEmailPasswordUser,
      emailPassword,
    );
    await t.run((ctx) => ctx.db.patch(emailUser, { email: "ada@example.org" }));
    expect(
      await t.mutation(internal.users.createGoogleUser, google("g-9")),
    ).toBe(emailUser);
    expect(await t.run((ctx) => ctx.db.query("users").collect())).toHaveLength(
      1,
    );
  });
});
