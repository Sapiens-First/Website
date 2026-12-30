import "server-only";

import { setupConvexAuthServer } from "@convex-dev/auth/ssr";
import { setupConvexAuthNextjs } from "@convex-dev/auth/ssr/nextjs";
import { api } from "@/convex/_generated/api";

function deploymentUrl() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (url) return url;
  if (process.env.VERCEL_ENV)
    throw new Error("Set NEXT_PUBLIC_CONVEX_URL for this Vercel environment.");
  return "http://127.0.0.1:9";
}

export const convexUrl = deploymentUrl();

export const {
  convexAuthNextjsProxy,
  convexAuthNextjsAccessToken,
  ConvexAuthNextjsServerProvider,
} = setupConvexAuthNextjs({
  convexUrl,
  refreshSession: api.auth.refreshSession,
  isAuthenticated: api.auth.isAuthenticated,
});

export const authHandlers = setupConvexAuthServer({
  convexUrl,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  signIn: [
    api.auth.completeSignInWithGoogle,
    api.auth.signInWithEmailPassword,
    api.auth.completeSignUpWithEmailPassword,
    api.auth.completePasswordRecovery,
  ],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
});

export async function signedIn() {
  return {
    url: convexUrl,
    token: (await convexAuthNextjsAccessToken()) ?? undefined,
  };
}

export const anonymous = { url: convexUrl };

export function getAppUrl() {
  if (!process.env.APP_URL)
    throw new Error("Set APP_URL before using authentication.");
  const url = new URL(process.env.APP_URL);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    (url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  )
    throw new Error(
      "APP_URL must be an HTTPS origin, or HTTP localhost for development.",
    );
  return url.origin;
}

export function privateResponse<T extends Response>(response: T): T {
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
