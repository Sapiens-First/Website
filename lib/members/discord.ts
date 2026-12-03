import "server-only";

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { getAppUrl } from "@/lib/supabase/auth-server";

const api = "https://discord.com/api/v10";
export const discordCookie = "sf-discord";
export const discordCookiePath = "/auth/discord";

export function discordConfig() {
  const {
    DISCORD_CLIENT_ID: clientId,
    DISCORD_CLIENT_SECRET: clientSecret,
    DISCORD_BOT_TOKEN: botToken,
    DISCORD_GUILD_ID: guildId,
    DISCORD_MEMBER_ROLE_ID: roleId,
    DISCORD_WELCOME_CHANNEL_ID: channelId,
  } = process.env;
  if (
    !clientId ||
    !clientSecret ||
    !botToken ||
    !guildId ||
    !roleId ||
    !channelId ||
    !process.env.SUPABASE_SECRET_KEY
  )
    return null;
  return {
    clientId,
    clientSecret,
    botToken,
    guildId,
    roleId,
    community: `https://discord.com/channels/${guildId}/${channelId}`,
    callback: `${getAppUrl()}/auth/discord/callback`,
  };
}

type Config = NonNullable<ReturnType<typeof discordConfig>>;
export type DiscordLink = { discord_user_id: string; discord_username: string };
export type DiscordMember = { roles: string[]; pending?: boolean };

class DiscordError extends Error {
  constructor(readonly status: number) {
    super(`Discord request failed with ${status}`);
  }
}

async function discord<T>(path: string, init: RequestInit = {}) {
  const response = await fetch(`${api}${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new DiscordError(response.status);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

function bot<T>(config: Config, path: string, method = "GET", body?: object) {
  return discord<T>(`/guilds/${config.guildId}${path}`, {
    method,
    headers: {
      Authorization: `Bot ${config.botToken}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
}

export function discordAuthorizeUrl(
  config: Config,
  state: string,
  verifier: string,
) {
  return `https://discord.com/oauth2/authorize?${new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.callback,
    response_type: "code",
    scope: "identify guilds.join",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  })}`;
}

export async function discordUser(
  config: Config,
  code: string,
  verifier: string,
) {
  const { access_token } = await discord<{ access_token: string }>(
    "/oauth2/token",
    {
      method: "POST",
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: config.callback,
        code_verifier: verifier,
      }),
    },
  );
  const user = await discord<{ id: string; username: string }>("/users/@me", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  return { ...user, accessToken: access_token };
}

export async function readDiscordLink(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("discord")
    .select("discord_user_id,discord_username")
    .eq("profile_id", id)
    .maybeSingle<DiscordLink>();
  if (error) throw new Error("Discord link lookup failed");
  return data;
}

export async function saveDiscordLink(
  profileId: string,
  user: { id: string; username: string },
) {
  const { error } = await createServiceSupabaseClient().from("discord").upsert(
    {
      profile_id: profileId,
      discord_user_id: user.id,
      discord_username: user.username,
    },
    { onConflict: "profile_id" },
  );
  if (error?.code === "23505") return false;
  if (error) throw new Error("Discord link save failed");
  return true;
}

export async function discordMember(config: Config, id: string) {
  try {
    return await bot<DiscordMember>(config, `/members/${id}`);
  } catch (error) {
    if (error instanceof DiscordError && error.status === 404) return null;
    throw error;
  }
}

export function joinDiscordServer(
  config: Config,
  id: string,
  accessToken: string,
  nick: string,
) {
  return bot(config, `/members/${id}`, "PUT", {
    access_token: accessToken,
    ...(nick && { nick }),
  });
}

export async function grantMemberRole(config: Config, id: string) {
  const member = await discordMember(config, id);
  if (member && !member.pending && !member.roles.includes(config.roleId))
    await bot(config, `/members/${id}/roles/${config.roleId}`, "PUT");
}

export async function removeDiscordLink(
  config: Config,
  profileId: string,
  id: string,
) {
  try {
    await bot(config, `/members/${id}/roles/${config.roleId}`, "DELETE");
  } catch (error) {
    if (!(error instanceof DiscordError && error.status === 404)) throw error;
  }
  const { error } = await createServiceSupabaseClient()
    .from("discord")
    .delete()
    .eq("profile_id", profileId);
  if (error) throw new Error("Discord link removal failed");
}
