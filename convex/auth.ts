import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupGoogle } from "@convex-dev/auth/methods/google/server";
import { setupEmailPassword } from "@convex-dev/auth/methods/email-password/server";
import { ConvexError, Infer, v } from "convex/values";
import { api, components, internal } from "./_generated/api";
import { env, mutation, query } from "./_generated/server";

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

export const emailPasswordEnabled = query({
  args: {},
  returns: v.boolean(),
  handler: async () => emailPasswordReady(),
});

const emailPassword = setupEmailPassword(core, {
  component: components.authEmail,
  passwordComponent: components.authPassword,
  emailSender: {
    kind: "resend",
    sendEmail: components.resend.lib.sendEmail,
    apiKey: emailPasswordReady()
      ? (env.RESEND_API_KEY as string)
      : "re_disabled",
    from: emailPasswordReady()
      ? (env.AUTH_EMAIL_FROM as string)
      : "Sapiens First <no-reply@sapiensfirst.org>",
  },
  urls: {
    signUp: `${SITE_URL}/validate-email`,
    changeEmail: `${SITE_URL}/dashboard/profile`,
    recovery: `${SITE_URL}/reset-password`,
  },
}).attachUserCallbacks({
  createUser: internal.users.createEmailPasswordUser,
  onSignIn: internal.users.onEmailPasswordSignIn,
});

export const beginEmailPasswordSignUp = emailPassword.signUpWithEmailPassword;
export const beginEmailPasswordSignIn = emailPassword.signInWithEmailPassword;
export const beginCompleteEmailPasswordSignUp =
  emailPassword.completeSignUpWithEmailPassword;
export const beginPasswordRecovery = emailPassword.startPasswordRecovery;
export const beginCompletePasswordRecovery =
  emailPassword.completePasswordRecovery;
export const checkPasswordRecovery = emailPassword.checkPasswordRecovery;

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
    const holders = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .take(1);
    if (holders.length > 0)
      return {
        success: false as const,
        userError: { error: "EMAIL_TAKEN" as const },
      };
    const result = await ctx.runMutation(
      api.auth.beginEmailPasswordSignUp,
      args,
    );
    if (result.success) {
      const pending = (await ctx.db.query("users").collect()).filter(
        (user) => !user.email && !user.googleSubject,
      );
      const created = pending.sort(
        (left, right) => right._creationTime - left._creationTime,
      )[0];
      if (created) await ctx.db.patch(created._id, { email });
    }
    return result;
  },
});

export const signInWithEmailPassword = mutation({
  args: { email: v.string(), password: v.string() },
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
  handler: async (
    ctx,
    args,
  ): Promise<
    | Infer<typeof signInComplete>
    | {
        status: "error";
        userError:
          | { error: "PASSWORD_TOO_SHORT"; minimumLength: number }
          | { error: "PASSWORD_TOO_LONG"; maximumLength: number }
          | { error: "PASSWORD_HAS_SURROUNDING_WHITESPACE" }
          | { error: "INVALID_CREDENTIALS" }
          | { error: "RATE_LIMITED"; retryAfterMs: number }
          | { error: "USER_NOT_FOUND" };
      }
  > => {
    requireEmailPassword();
    return await ctx.runMutation(api.auth.beginEmailPasswordSignIn, args);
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
  handler: async (
    ctx,
    args,
  ): Promise<
    | Infer<typeof signInComplete>
    | {
        status: "error";
        userError:
          | { error: "INVALID_CHALLENGE" }
          | { error: "INCORRECT_CODE" }
          | { error: "EMAIL_TAKEN" };
      }
  > => {
    requireEmailPassword();
    const result = await ctx.runMutation(
      api.auth.beginCompleteEmailPasswordSignUp,
      args,
    );
    if (result.status === "complete")
      await ctx.runMutation(internal.users.linkConfirmedEmailAccount, {
        userId: result.tokens.userId,
      });
    return result;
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
  handler: async (
    ctx,
    args,
  ): Promise<
    | { success: true; browserSecret: string; sentTo: string }
    | {
        success: false;
        userError:
          | { error: "INVALID_EMAIL" }
          | { error: "RATE_LIMITED"; retryAfterMs: number }
          | { error: "EMAIL_NOT_FOUND" };
      }
  > => {
    requireEmailPassword();
    return await ctx.runMutation(api.auth.beginPasswordRecovery, args);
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
  handler: async (
    ctx,
    args,
  ): Promise<
    | Infer<typeof signInComplete>
    | {
        status: "error";
        userError:
          | { error: "INVALID_CHALLENGE" }
          | { error: "INCORRECT_CODE" }
          | { error: "PASSWORD_TOO_SHORT"; minimumLength: number }
          | { error: "PASSWORD_TOO_LONG"; maximumLength: number }
          | { error: "PASSWORD_HAS_SURROUNDING_WHITESPACE" }
          | { error: "PASSWORD_TOO_COMMON" };
      }
  > => {
    requireEmailPassword();
    return await ctx.runMutation(api.auth.beginCompletePasswordRecovery, args);
  },
});
