import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { getAppUrl } from "@/lib/supabase";

export const googleCookie = "sf-google";
export const googleCookiePath = "/auth/callback";

export function googleConfig() {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } =
    process.env;
  if (!clientId || !clientSecret) return null;
  return {
    clientId,
    clientSecret,
    callback: `${getAppUrl()}/auth/callback`,
  };
}

type Config = NonNullable<ReturnType<typeof googleConfig>>;

export function googlePair() {
  return {
    state: randomBytes(32).toString("base64url"),
    nonce: randomBytes(32).toString("base64url"),
  };
}

export function googleAuthorizeUrl(
  config: Config,
  state: string,
  nonce: string,
) {
  return `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.callback,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce: createHash("sha256").update(nonce).digest("hex"),
  })}`;
}

export async function googleIdToken(config: Config, code: string) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: config.callback,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Google token exchange failed");
  const body = (await response.json()) as { id_token?: unknown };
  if (typeof body.id_token !== "string" || !body.id_token)
    throw new Error("Google token exchange failed");
  return body.id_token;
}
