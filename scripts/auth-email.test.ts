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
    expect(await t.query(api.auth.emailPasswordEnabled, {})).toBe(false);
  });

  it("turns on when the Resend flag and secrets are set", async () => {
    enableEmailAuth();
    const t = authBackend();
    expect(await t.query(api.auth.emailPasswordEnabled, {})).toBe(true);
  });
});

describe("email password mail", () => {
  it("does not call Resend when the flag is off", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const t = authBackend();
    expect(await t.query(api.auth.emailPasswordEnabled, {})).toBe(false);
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
    const t = authBackend();
    await t.mutation(internal.users.createGoogleUser, google("g-1"));
    expect(
      await t.query(api.auth.memberEmailTaken, { email: "Ada@Example.org" }),
    ).toBe(true);
    expect(await t.run((ctx) => ctx.db.query("users").collect())).toHaveLength(
      1,
    );
  });

  it("links a later Google sign-in to the email member with the same address", async () => {
    const t = backend();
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
