import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupGoogle } from "@convex-dev/auth/methods/google/server";
import { components, internal } from "./_generated/api";
import { env } from "./_generated/server";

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
