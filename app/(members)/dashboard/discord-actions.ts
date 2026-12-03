"use server";

import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getMembershipAccess } from "@/lib/members/access";
import {
  discordAuthorizeUrl,
  discordConfig,
  discordCookie,
  discordCookiePath,
  readDiscordLink,
  removeDiscordLink,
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
  const config = discordConfig();
  if (!config) redirect("/dashboard?discord=unavailable");
  const { profile, supabase } = await getMembershipAccess();
  let status = "disconnected";
  try {
    const link = await readDiscordLink(supabase, profile.id);
    if (link) await removeDiscordLink(config, profile.id, link.discord_user_id);
  } catch (error) {
    console.error("Discord disconnect failed", error);
    status = "unavailable";
  }
  redirect(`/dashboard?discord=${status}`);
}
