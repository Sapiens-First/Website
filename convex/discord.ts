import { ConvexError, v } from "convex/values";
import {
  action,
  env,
  internalMutation,
  internalQuery,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { currentMember } from "./model";

const base = "https://discord.com/api/v10";

function settings() {
  const clientId = env.DISCORD_CLIENT_ID;
  const clientSecret = env.DISCORD_CLIENT_SECRET;
  const botToken = env.DISCORD_BOT_TOKEN;
  const guildId = env.DISCORD_GUILD_ID;
  const roleId = env.DISCORD_MEMBER_ROLE_ID;
  if (!clientId || !clientSecret || !botToken || !guildId || !roleId)
    return null;
  return { clientId, clientSecret, botToken, guildId, roleId };
}

type Settings = NonNullable<ReturnType<typeof settings>>;

class DiscordError extends Error {
  status: number;
  constructor(status: number) {
    super(`Discord request failed with ${status}`);
    this.status = status;
  }
}

async function discord<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${base}${path}`, {
    ...init,
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new DiscordError(response.status);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

function bot<T>(config: Settings, path: string, method = "GET", body?: object) {
  return discord<T>(`/guilds/${config.guildId}${path}`, {
    method,
    headers: {
      Authorization: `Bot ${config.botToken}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

type Member = { roles: string[]; pending?: boolean };

async function guildMember(config: Settings, discordUserId: string) {
  try {
    return await bot<Member>(config, `/members/${discordUserId}`);
  } catch (error) {
    if (error instanceof DiscordError && error.status === 404) return null;
    throw error;
  }
}

function failure(error: unknown) {
  return error instanceof DiscordError ? error.message : "unexpected error";
}

const mineResult = v.union(
  v.object({
    legacyId: v.string(),
    fullName: v.union(v.string(), v.null()),
    discordUserId: v.union(v.string(), v.null()),
    discordUsername: v.union(v.string(), v.null()),
  }),
  v.null(),
);

type Mine = typeof mineResult.type;

export const mine = internalQuery({
  args: {},
  returns: mineResult,
  handler: async (ctx) => {
    const member = await currentMember(ctx);
    if (!member) return null;
    const { profile } = member;
    const row = await ctx.db
      .query("discordLinks")
      .withIndex("by_profile", (q) => q.eq("profileLegacyId", profile.legacyId))
      .unique();
    return {
      legacyId: profile.legacyId,
      fullName: profile.fullName ?? null,
      discordUserId: row?.discordUserId ?? null,
      discordUsername: row?.discordUsername ?? null,
    };
  },
});

export const save = internalMutation({
  args: {
    profileLegacyId: v.string(),
    discordUserId: v.string(),
    discordUsername: v.string(),
  },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    if (!/^[0-9]{1,20}$/.test(args.discordUserId))
      throw new ConvexError({ code: "INVALID_DISCORD_USER" });
    const owned = await ctx.db
      .query("discordLinks")
      .withIndex("by_discordUser", (q) =>
        q.eq("discordUserId", args.discordUserId),
      )
      .take(2);
    if (owned.some((row) => row.profileLegacyId !== args.profileLegacyId))
      return false;
    const existing = await ctx.db
      .query("discordLinks")
      .withIndex("by_profile", (q) =>
        q.eq("profileLegacyId", args.profileLegacyId),
      )
      .unique();
    const linkedAt = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, {
        discordUserId: args.discordUserId,
        discordUsername: args.discordUsername,
        linkedAt,
      });
      return true;
    }
    await ctx.db.insert("discordLinks", {
      profileLegacyId: args.profileLegacyId,
      discordUserId: args.discordUserId,
      discordUsername: args.discordUsername,
      linkedAt,
    });
    return true;
  },
});

export const remove = internalMutation({
  args: { profileLegacyId: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("discordLinks")
      .withIndex("by_profile", (q) =>
        q.eq("profileLegacyId", args.profileLegacyId),
      )
      .unique();
    if (row) await ctx.db.delete(row._id);
    return null;
  },
});

const statusResult = v.union(
  v.object({ state: v.literal("unavailable") }),
  v.object({ state: v.literal("unlinked") }),
  v.object({
    state: v.literal("linked"),
    username: v.string(),
    inServer: v.boolean(),
  }),
);

export const status = action({
  args: {},
  returns: statusResult,
  handler: async (ctx): Promise<typeof statusResult.type> => {
    const config = settings();
    if (!config) return { state: "unavailable" };
    const profile: Mine = await ctx.runQuery(internal.discord.mine, {});
    if (!profile) return { state: "unavailable" };
    if (!profile.discordUserId) return { state: "unlinked" };
    try {
      const member = await guildMember(config, profile.discordUserId);
      return {
        state: "linked",
        username: profile.discordUsername ?? "",
        inServer: member !== null,
      };
    } catch (error) {
      console.error("Discord status failed:", failure(error));
      return { state: "unavailable" };
    }
  },
});

const linkResult = v.union(
  v.literal("linked"),
  v.literal("duplicate"),
  v.literal("other"),
  v.literal("unavailable"),
);

export const finishLink = action({
  args: { code: v.string(), verifier: v.string(), redirectUri: v.string() },
  returns: linkResult,
  handler: async (ctx, args): Promise<typeof linkResult.type> => {
    const config = settings();
    if (!config) return "unavailable";
    const profile: Mine = await ctx.runQuery(internal.discord.mine, {});
    if (!profile) return "unavailable";
    const redirectUri = `${env.SITE_URL ?? "http://localhost:3000"}/auth/discord/callback`;
    if (args.redirectUri !== redirectUri) return "unavailable";
    try {
      const token = await discord<{ access_token: string }>("/oauth2/token", {
        method: "POST",
        body: new URLSearchParams({
          client_id: config.clientId,
          client_secret: config.clientSecret,
          grant_type: "authorization_code",
          code: args.code,
          redirect_uri: redirectUri,
          code_verifier: args.verifier,
        }),
      });
      const user = await discord<{ id: string; username: string }>(
        "/users/@me",
        { headers: { Authorization: `Bearer ${token.access_token}` } },
      );
      if (profile.discordUserId && profile.discordUserId !== user.id)
        return "other";
      const saved: boolean = await ctx.runMutation(internal.discord.save, {
        profileLegacyId: profile.legacyId,
        discordUserId: user.id,
        discordUsername: user.username,
      });
      if (!saved) return "duplicate";
      const nick = profile.fullName?.trim().slice(0, 32) ?? "";
      await bot(config, `/members/${user.id}`, "PUT", {
        access_token: token.access_token,
        ...(nick ? { nick } : {}),
      });
      const member = await guildMember(config, user.id);
      if (member && !member.pending && !member.roles.includes(config.roleId))
        await bot(config, `/members/${user.id}/roles/${config.roleId}`, "PUT");
      return "linked";
    } catch (error) {
      console.error("Discord link failed:", failure(error));
      return "unavailable";
    }
  },
});

const disconnectResult = v.union(
  v.literal("disconnected"),
  v.literal("unavailable"),
);

export const disconnect = action({
  args: {},
  returns: disconnectResult,
  handler: async (ctx): Promise<typeof disconnectResult.type> => {
    const config = settings();
    if (!config) return "unavailable";
    const profile: Mine = await ctx.runQuery(internal.discord.mine, {});
    if (!profile) return "unavailable";
    if (!profile.discordUserId) return "disconnected";
    try {
      await bot(
        config,
        `/members/${profile.discordUserId}/roles/${config.roleId}`,
        "DELETE",
      );
    } catch (error) {
      if (!(error instanceof DiscordError && error.status === 404)) {
        console.error("Discord disconnect failed:", failure(error));
        return "unavailable";
      }
    }
    await ctx.runMutation(internal.discord.remove, {
      profileLegacyId: profile.legacyId,
    });
    return "disconnected";
  },
});
