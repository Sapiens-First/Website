import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupGoogle } from "@convex-dev/auth/methods/google/server";
import { setupEmailPassword } from "@convex-dev/auth/methods/email-password/server";
import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import { env, query } from "./_generated/server";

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
    apiKey: env.RESEND_API_KEY ?? "re_disabled",
    from: env.AUTH_EMAIL_FROM ?? "Sapiens First <no-reply@sapiensfirst.org>",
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

export const {
  signUpWithEmailPassword,
  completeSignUpWithEmailPassword,
  signInWithEmailPassword,
  startPasswordRecovery,
  checkPasswordRecovery,
  completePasswordRecovery,
} = emailPassword;

export const memberEmailTaken = query({
  args: { email: v.string() },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    const holders = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .take(1);
    return holders.length > 0;
  },
});
