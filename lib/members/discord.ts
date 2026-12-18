import "server-only";

import { createHash } from "node:crypto";
import { getAppUrl } from "@/lib/convex";

export const discordCookie = "sf-discord";
export const discordCookiePath = "/auth/discord";

export function discordConfig() {
  const {
    DISCORD_CLIENT_ID: clientId,
    DISCORD_GUILD_ID: guildId,
    DISCORD_WELCOME_CHANNEL_ID: channelId,
  } = process.env;
  if (!clientId || !guildId || !channelId) return null;
  return {
    clientId,
    community: `https://discord.com/channels/${guildId}/${channelId}`,
    callback: `${getAppUrl()}/auth/discord/callback`,
  };
}

type Config = NonNullable<ReturnType<typeof discordConfig>>;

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
