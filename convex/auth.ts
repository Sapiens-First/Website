import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupGoogle } from "@convex-dev/auth/methods/google/server";
import { createFunctionHandle } from "convex/server";
import { ConvexError, Infer, v } from "convex/values";
import { components, internal } from "./_generated/api";
import { COMMON_PASSWORDS_BY_LENGTH } from "../node_modules/@convex-dev/auth/src/components/password/commonPasswords.generated";
import { env, mutation, query, type MutationCtx } from "./_generated/server";

const signUpUserError = v.union(
  v.object({ error: v.literal("INVALID_EMAIL") }),
  v.object({ error: v.literal("RATE_LIMITED"), retryAfterMs: v.number() }),
  v.object({ error: v.literal("EMAIL_TAKEN") }),
  v.object({
    error: v.literal("PASSWORD_TOO_SHORT"),
    minimumLength: v.number(),
  }),
  v.object({
    error: v.literal("PASSWORD_TOO_LONG"),
    maximumLength: v.number(),
  }),
  v.object({ error: v.literal("PASSWORD_HAS_SURROUNDING_WHITESPACE") }),
  v.object({ error: v.literal("PASSWORD_TOO_COMMON") }),
);

const completeUserError = v.union(
  v.object({ error: v.literal("INVALID_CHALLENGE") }),
  v.object({ error: v.literal("INCORRECT_CODE") }),
  v.object({ error: v.literal("EMAIL_TAKEN") }),
);

const signInComplete = v.object({
  status: v.literal("complete"),
  tokens: v.object({
    accessToken: v.string(),
    refreshToken: v.string(),
    refreshTokenExpiresAt: v.number(),
    userId: v.string(),
  }),
});

const SITE_URL = env.SITE_URL ?? "http://localhost:3000";
const recoveryPurpose = "convexAuth/emailPassword/recovery";
const recoveryTtlMs = 10 * 60 * 1000;

const core = setupConvexAuth({
  component: components.auth,
  accessTokenTtlSeconds: 60 * 15,
});

export const { signOut, refreshSession, isAuthenticated } = core;

export const { startSignInWithGoogle, completeSignInWithGoogle } = setupGoogle(
  core,
  {
    component: components.authGoogle,
    allowedRedirectOrigins: [SITE_URL],
  },
).attachUserCallbacks({
  createUser: internal.users.createGoogleUser,
  onSignIn: internal.users.onGoogleSignIn,
});

function emailPasswordReady() {
  return (
    env.AUTH_EMAIL_SENDER === "resend" &&
    Boolean(env.RESEND_API_KEY) &&
    Boolean(env.AUTH_EMAIL_FROM)
  );
}

function requireEmailPassword() {
  if (!emailPasswordReady())
    throw new ConvexError({ code: "EMAIL_PASSWORD_UNAVAILABLE" });
}

function passwordProblem(password: string) {
  const length = [...password].length;
  if (length < 10)
    return { error: "PASSWORD_TOO_SHORT" as const, minimumLength: 10 };
  if (length > 100)
    return { error: "PASSWORD_TOO_LONG" as const, maximumLength: 100 };
  if (password !== password.trim())
    return { error: "PASSWORD_HAS_SURROUNDING_WHITESPACE" as const };
  const normalized = password.normalize("NFC").toLowerCase();
  if (COMMON_PASSWORDS_BY_LENGTH[[...normalized].length]?.includes(normalized))
    return { error: "PASSWORD_TOO_COMMON" as const };
  return null;
}

async function emailSenderConfig() {
  return {
    kind: "resend" as const,
    sendEmailHandle: await createFunctionHandle(
      components.resend.lib.sendEmail,
    ),
    from: env.AUTH_EMAIL_FROM as string,
    apiKey: env.RESEND_API_KEY as string,
    initialBackoffMs: 30 * 1000,
    retryAttempts: 5,
  };
}

export const emailPasswordEnabled = query({
  args: {},
  returns: v.boolean(),
  handler: async () => emailPasswordReady(),
});

const ttl = {
  accessTokenTtlSeconds: 60 * 15,
  sessionMaxLifetimeSeconds: 60 * 60 * 24 * 30,
  refreshInactivityTimeoutSeconds: 60 * 60 * 24 * 30,
};

async function signUpWithoutSession(ctx: MutationCtx) {
  return await ctx.runMutation(
    components.auth.public._internal_dangerous_signUpWithoutSession,
    {
      claims: { method: "emailPassword", profile: {} },
      createUserHandle: await createFunctionHandle(
        internal.users.createEmailPasswordUser,
      ),
    },
  );
}

async function completeSignIn(
  ctx: MutationCtx,
  userId: string,
  componentPath: "authEmail" | "authPassword",
): Promise<Infer<typeof signInComplete>["tokens"]> {
  return await ctx.runMutation(
    components.auth.public._internal_dangerous_signIn,
    {
      claims: { method: "emailPassword", profile: {} },
      componentPath,
      userId,
      onSignInHandle: await createFunctionHandle(
        internal.users.onEmailPasswordSignIn,
      ),
      ...ttl,
    },
  );
}

async function revokeAllSessions(ctx: MutationCtx, userId: string) {
  const sessions = await ctx.runQuery(components.auth.public.listSessions, {
    userId,
  });
  if (sessions.length === 0) return;
  await ctx.runMutation(components.auth.public.revokeSessions, {
    sessionIds: sessions.map((session) => session.sessionId),
  });
}

const signUpResult = v.union(
  v.object({
    success: v.literal(true),
    browserSecret: v.string(),
  }),
  v.object({
    success: v.literal(false),
    userError: signUpUserError,
  }),
);

export const signUpWithEmailPassword = mutation({
  args: { email: v.string(), password: v.string() },
  returns: signUpResult,
  handler: async (ctx, args): Promise<Infer<typeof signUpResult>> => {
    requireEmailPassword();
    const email = args.email.trim().toLowerCase();
    const lookup = await ctx.runMutation(
      components.authEmail.verifiedEmails.lookupEmail,
      { email },
    );
    if (!lookup.success && lookup.userError.error === "RATE_LIMITED")
      return { success: false, userError: lookup.userError };
    if (lookup.success)
      return {
        success: false as const,
        userError: { error: "EMAIL_TAKEN" as const },
      };
    const emailError = await ctx.runMutation(
      components.authEmail.challenge.signUp.check,
      { email },
    );
    if (emailError !== null) return { success: false, userError: emailError };
    const holders = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .take(1);
    if (holders.length > 0)
      return {
        success: false as const,
        userError: { error: "EMAIL_TAKEN" as const },
      };
    const passwordError = passwordProblem(args.password);
    if (passwordError !== null)
      return { success: false, userError: passwordError };
    const { userId } = await signUpWithoutSession(ctx);
    const setResult = await ctx.runMutation(
      components.authPassword.public._internal_dangerous_setPassword,
      { userId, password: args.password, minimumLength: 10 },
    );
    if (!setResult.success)
      throw new Error(
        "Unexpected error when setting the password: " +
          setResult.userError.error,
      );
    const start = await ctx.runMutation(
      components.authEmail.challenge.signUp._internal_dangerous_start,
      {
        email,
        userId,
        url: `${SITE_URL}/validate-email`,
        emailSender: await emailSenderConfig(),
      },
    );
    if (!start.success)
      throw new Error(
        "Unexpected error when starting the email validation: " +
          start.userError.error,
      );
    return { success: true, browserSecret: start.browserSecret };
  },
});

const signInLookupLimit = 60;
const signInLookupWindowMs = 60 * 60 * 1000;
const signInTicketTtlMs = 5 * 60 * 1000;
const maxEmailLength = 254;
const expiredSignInBatch = 32;

async function deleteExpiredSignInRows(ctx: MutationCtx) {
  const now = Date.now();
  const tickets = await ctx.db
    .query("emailSignInTickets")
    .withIndex("by_expiresAt", (q) => q.lt("expiresAt", now))
    .take(expiredSignInBatch);
  for (const ticket of tickets) await ctx.db.delete(ticket._id);
  const limits = await ctx.db
    .query("emailSignInLimits")
    .withIndex("by_resetAt", (q) => q.lt("resetAt", now))
    .take(expiredSignInBatch);
  for (const limit of limits) await ctx.db.delete(limit._id);
}

async function takeSignInLookup(
  ctx: MutationCtx,
  ip: string,
): Promise<{ ok: true } | { ok: false; retryAfterMs: number }> {
  const now = Date.now();
  const key = `ip:${ip}`;
  const row = await ctx.db
    .query("emailSignInLimits")
    .withIndex("by_key", (q) => q.eq("key", key))
    .unique();
  if (row === null || row.resetAt <= now) {
    if (row === null)
      await ctx.db.insert("emailSignInLimits", {
        key,
        count: 1,
        resetAt: now + signInLookupWindowMs,
      });
    else
      await ctx.db.patch(row._id, {
        count: 1,
        resetAt: now + signInLookupWindowMs,
      });
    return { ok: true };
  }
  if (row.count >= signInLookupLimit)
    return { ok: false, retryAfterMs: row.resetAt - now };
  await ctx.db.patch(row._id, { count: row.count + 1 });
  return { ok: true };
}

export const prepareEmailPasswordSignIn = mutation({
  args: { email: v.string() },
  returns: v.union(
    v.object({ success: v.literal(true), ticket: v.string() }),
    v.object({
      success: v.literal(false),
      userError: v.union(
        v.object({ error: v.literal("INVALID_EMAIL") }),
        v.object({
          error: v.literal("RATE_LIMITED"),
          retryAfterMs: v.number(),
        }),
      ),
    }),
  ),
  handler: async (ctx, args) => {
    requireEmailPassword();
    await deleteExpiredSignInRows(ctx);
    const email = args.email.trim().toLowerCase();
    if (args.email.length > maxEmailLength || email.length > maxEmailLength)
      return {
        success: false as const,
        userError: { error: "INVALID_EMAIL" as const },
      };
    const { ip } = await ctx.meta.getRequestMetadata();
    if (ip === null)
      return {
        success: false as const,
        userError: { error: "RATE_LIMITED" as const, retryAfterMs: 60_000 },
      };
    const limit = await takeSignInLookup(ctx, ip);
    if (!limit.ok)
      return {
        success: false as const,
        userError: {
          error: "RATE_LIMITED" as const,
          retryAfterMs: limit.retryAfterMs,
        },
      };
    const ticket = crypto.randomUUID();
    await ctx.db.insert("emailSignInTickets", {
      token: ticket,
      email,
      expiresAt: Date.now() + signInTicketTtlMs,
    });
    return { success: true as const, ticket };
  },
});

export const signInWithEmailPassword = mutation({
  args: { email: v.string(), password: v.string(), ticket: v.string() },
  returns: v.union(
    signInComplete,
    v.object({
      status: v.literal("error"),
      userError: v.union(
        v.object({
          error: v.literal("PASSWORD_TOO_SHORT"),
          minimumLength: v.number(),
        }),
        v.object({
          error: v.literal("PASSWORD_TOO_LONG"),
          maximumLength: v.number(),
        }),
        v.object({ error: v.literal("PASSWORD_HAS_SURROUNDING_WHITESPACE") }),
        v.object({ error: v.literal("INVALID_CREDENTIALS") }),
        v.object({
          error: v.literal("RATE_LIMITED"),
          retryAfterMs: v.number(),
        }),
        v.object({ error: v.literal("USER_NOT_FOUND") }),
      ),
    }),
  ),
  handler: async (ctx, args) => {
    requireEmailPassword();
    const email = args.email.trim().toLowerCase();
    const ticket = await ctx.db
      .query("emailSignInTickets")
      .withIndex("by_token", (q) => q.eq("token", args.ticket))
      .unique();
    if (
      ticket === null ||
      ticket.email !== email ||
      ticket.expiresAt <= Date.now()
    )
      return {
        status: "error" as const,
        userError: { error: "USER_NOT_FOUND" as const },
      };
    await ctx.db.delete(ticket._id);
    const holders = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .take(2);
    const user = holders.length === 1 ? holders[0] : undefined;
    const verified =
      user === undefined
        ? null
        : await ctx.runQuery(
            components.authEmail.verifiedEmails.getPrimaryEmail,
            {
              userId: user._id,
            },
          );
    if (
      user === undefined ||
      user.email !== email ||
      verified?.trim().toLowerCase() !== email
    )
      return {
        status: "error" as const,
        userError: { error: "USER_NOT_FOUND" as const },
      };
    const verifyResult = await ctx.runMutation(
      components.authPassword.public.verifyPassword,
      { userId: user._id, password: args.password },
    );
    if (!verifyResult.success)
      return { status: "error" as const, userError: verifyResult.userError };
    const tokens = await completeSignIn(ctx, user._id, "authPassword");
    return { status: "complete" as const, tokens };
  },
});

export const completeSignUpWithEmailPassword = mutation({
  args: { emailCode: v.string(), browserSecret: v.string() },
  returns: v.union(
    signInComplete,
    v.object({
      status: v.literal("error"),
      userError: completeUserError,
    }),
  ),
  handler: async (ctx, args) => {
    requireEmailPassword();
    const complete = await ctx.runMutation(
      components.authEmail.challenge.signUp.complete,
      { emailCode: args.emailCode, browserSecret: args.browserSecret },
    );
    if (!complete.success)
      return { status: "error" as const, userError: complete.userError };
    const email = complete.email.trim().toLowerCase();
    const userId = ctx.db.normalizeId("users", complete.userId);
    const holders = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .take(2);
    if (userId === null || holders.some((holder) => holder._id !== userId)) {
      await ctx.runMutation(components.authEmail.verifiedEmails.deleteUser, {
        userId: complete.userId,
      });
      return {
        status: "error" as const,
        userError: { error: "EMAIL_TAKEN" as const },
      };
    }
    const tokens = await completeSignIn(ctx, complete.userId, "authEmail");
    return { status: "complete" as const, tokens };
  },
});

export const startPasswordRecovery = mutation({
  args: { email: v.string() },
  returns: v.union(
    v.object({
      success: v.literal(true),
      browserSecret: v.string(),
      sentTo: v.string(),
    }),
    v.object({
      success: v.literal(false),
      userError: v.union(
        v.object({ error: v.literal("INVALID_EMAIL") }),
        v.object({
          error: v.literal("RATE_LIMITED"),
          retryAfterMs: v.number(),
        }),
        v.object({ error: v.literal("EMAIL_NOT_FOUND") }),
      ),
    }),
  ),
  handler: async (ctx, args) => {
    requireEmailPassword();
    const lookup = await ctx.runMutation(
      components.authEmail.verifiedEmails.lookupEmail,
      { email: args.email },
    );
    if (!lookup.success)
      return { success: false as const, userError: lookup.userError };
    const ownerId = ctx.db.normalizeId("users", lookup.userId);
    const owner = ownerId === null ? null : await ctx.db.get(ownerId);
    const email = lookup.storedEmail.trim().toLowerCase();
    if (owner === null || owner.email !== email)
      return {
        success: false as const,
        userError: { error: "EMAIL_NOT_FOUND" as const },
      };
    const start = await ctx.runMutation(
      components.authEmail.challenge.custom.start,
      {
        email: lookup.storedEmail,
        purpose: recoveryPurpose,
        expectedUserId: null,
        url: `${SITE_URL}/reset-password`,
        emailSender: await emailSenderConfig(),
        ttlMs: recoveryTtlMs,
        subject: "Reset your password",
        intro: "Open this link to reset your password:",
      },
    );
    if (!start.success)
      return { success: false as const, userError: start.userError };
    return {
      success: true as const,
      browserSecret: start.browserSecret,
      sentTo: lookup.storedEmail,
    };
  },
});

export const checkPasswordRecovery = query({
  args: { emailCode: v.string(), browserSecret: v.string() },
  returns: v.union(
    v.object({ success: v.literal(true) }),
    v.object({
      success: v.literal(false),
      userError: v.union(
        v.object({ error: v.literal("INVALID_CHALLENGE") }),
        v.object({ error: v.literal("INCORRECT_CODE") }),
      ),
    }),
  ),
  handler: async (ctx, args) => {
    if (!emailPasswordReady())
      return {
        success: false as const,
        userError: { error: "INVALID_CHALLENGE" as const },
      };
    const peek = await ctx.runQuery(
      components.authEmail.challenge.custom.peek,
      {
        emailCode: args.emailCode,
        browserSecret: args.browserSecret,
        purpose: recoveryPurpose,
        currentUserId: null,
      },
    );
    if (!peek.success) {
      if (peek.userError.error === "WRONG_USER")
        throw new Error("Unexpected WRONG_USER in a recovery");
      return { success: false as const, userError: peek.userError };
    }
    if (peek.emailOwnerId === null || peek.emailOwnerId === undefined)
      return {
        success: false as const,
        userError: { error: "INVALID_CHALLENGE" as const },
      };
    return { success: true as const };
  },
});

export const completePasswordRecovery = mutation({
  args: {
    emailCode: v.string(),
    browserSecret: v.string(),
    newPassword: v.string(),
  },
  returns: v.union(
    signInComplete,
    v.object({
      status: v.literal("error"),
      userError: v.union(
        v.object({ error: v.literal("INVALID_CHALLENGE") }),
        v.object({ error: v.literal("INCORRECT_CODE") }),
        v.object({
          error: v.literal("PASSWORD_TOO_SHORT"),
          minimumLength: v.number(),
        }),
        v.object({
          error: v.literal("PASSWORD_TOO_LONG"),
          maximumLength: v.number(),
        }),
        v.object({ error: v.literal("PASSWORD_HAS_SURROUNDING_WHITESPACE") }),
        v.object({ error: v.literal("PASSWORD_TOO_COMMON") }),
      ),
    }),
  ),
  handler: async (ctx, args) => {
    requireEmailPassword();
    const passwordError = passwordProblem(args.newPassword);
    if (passwordError !== null)
      return { status: "error" as const, userError: passwordError };
    const complete = await ctx.runMutation(
      components.authEmail.challenge.custom.complete,
      {
        emailCode: args.emailCode,
        browserSecret: args.browserSecret,
        purpose: recoveryPurpose,
        currentUserId: null,
      },
    );
    if (!complete.success) {
      if (complete.userError.error === "WRONG_USER")
        throw new Error("Unexpected WRONG_USER in a recovery");
      return { status: "error" as const, userError: complete.userError };
    }
    const userId = complete.emailOwnerId;
    if (userId === null)
      return {
        status: "error" as const,
        userError: { error: "INVALID_CHALLENGE" as const },
      };
    const ownerId = ctx.db.normalizeId("users", userId);
    const owner = ownerId === null ? null : await ctx.db.get(ownerId);
    if (owner === null || owner.email !== complete.email.trim().toLowerCase())
      throw new Error("Refusing recovery for an address another member holds");
    const setResult = await ctx.runMutation(
      components.authPassword.public._internal_dangerous_setPassword,
      { userId, password: args.newPassword, minimumLength: 10 },
    );
    if (!setResult.success)
      throw new Error(
        "Unexpected error when setting the password: " +
          setResult.userError.error,
      );
    await revokeAllSessions(ctx, userId);
    const tokens = await completeSignIn(ctx, userId, "authEmail");
    const to =
      (await ctx.runQuery(components.authEmail.verifiedEmails.getPrimaryEmail, {
        userId,
      })) ?? complete.email;
    await ctx.runMutation(components.resend.lib.sendEmail, {
      options: {
        apiKey: env.RESEND_API_KEY as string,
        initialBackoffMs: 30 * 1000,
        retryAttempts: 5,
        testMode: false,
      },
      from: env.AUTH_EMAIL_FROM as string,
      to: [to],
      subject: "Your password was changed",
      text:
        "The password of your account was changed.\n\n" +
        "If you did this, you can ignore this email. If you did not do " +
        "this, change your password immediately or contact support.",
    });
    return { status: "complete" as const, tokens };
  },
});
