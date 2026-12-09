"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { memberReturnPath } from "@/lib/members/access";
import {
  googleAuthorizeUrl,
  googleConfig,
  googleCookie,
  googleCookiePath,
  googlePair,
} from "@/lib/members/google";
import { getAppUrl } from "@/lib/supabase";

export async function signInWithGoogle(formData: FormData) {
  const next = memberReturnPath(formData.get("next"));
  const secure = new URL(getAppUrl()).protocol === "https:";
  const jar = await cookies();
  jar.set("member-return", next, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 1800,
  });
  const config = googleConfig();
  if (!config) redirect(`/join?error=signin&next=${encodeURIComponent(next)}`);
  const { state, nonce } = googlePair();
  jar.set(googleCookie, `${state}.${nonce}`, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: googleCookiePath,
    maxAge: 1800,
  });
  redirect(googleAuthorizeUrl(config, state, nonce));
}
