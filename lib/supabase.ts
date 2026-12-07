import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function statelessClient(key: string | undefined, keyName: string) {
  const url = process.env.SUPABASE_URL;
  if (!url || !key)
    throw new Error(
      `Set SUPABASE_URL and ${keyName} before accessing Supabase.`,
    );
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export const createPublicSupabaseClient = () =>
  statelessClient(
    process.env.SUPABASE_PUBLISHABLE_KEY,
    "SUPABASE_PUBLISHABLE_KEY",
  );

export const createServiceSupabaseClient = () =>
  statelessClient(process.env.SUPABASE_SECRET_KEY, "SUPABASE_SECRET_KEY");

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

export function getAuthConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key)
    throw new Error(
      "Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY before using authentication.",
    );
  const appUrl = process.env.APP_URL;
  return {
    url,
    key,
    secure: appUrl ? new URL(getAppUrl()).protocol === "https:" : true,
  };
}

export async function createAuthSupabaseClient(readOnly = false) {
  const cookieStore = await cookies();
  const { url, key, secure } = getAuthConfig();
  return createServerClient(url, key, {
    cookieOptions: { secure, sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        if (readOnly) return;
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options),
        );
      },
    },
  });
}

export function privateResponse<T extends Response>(response: T): T {
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export async function passesBotCheck() {
  if (process.env.VERCEL_ENV !== "production") return true;
  try {
    const { checkBotId } = await import("botid/server");
    const result = await checkBotId({
      advancedOptions: { checkLevel: "basic" },
    });
    return !result.isBot;
  } catch {
    console.error("Bot check failed");
    return false;
  }
}
