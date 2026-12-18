"use server";

import { randomBytes } from "node:crypto";
import { fetchAction } from "convex/nextjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { signedIn } from "@/lib/convex";
import { getMembershipAccess } from "@/lib/members/access";
import {
  discordAuthorizeUrl,
  discordConfig,
  discordCookie,
  discordCookiePath,
} from "@/lib/members/discord";

export async function connectDiscord() {
  const config = discordConfig();
  if (!config) redirect("/dashboard?discord=unavailable");
  await getMembershipAccess();
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  (await cookies()).set(discordCookie, `${state}.${verifier}`, {
    httpOnly: true,
    secure: config.callback.startsWith("https:"),
    sameSite: "lax",
    path: discordCookiePath,
    maxAge: 600,
  });
  redirect(discordAuthorizeUrl(config, state, verifier));
}

export async function disconnectDiscord() {
  await getMembershipAccess();
  let status = "unavailable";
  try {
    status = await fetchAction(api.discord.disconnect, {}, await signedIn());
  } catch (error) {
    console.error("Discord disconnect failed", error);
  }
  redirect(`/dashboard?discord=${status}`);
}
