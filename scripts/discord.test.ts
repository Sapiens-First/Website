import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  auth,
  backend,
  convex,
  jar,
  memberToken,
  Redirect,
  seedMember,
} from "./fakes";
import {
  discordAuthorizeUrl,
  discordConfig,
  discordCookie,
} from "@/lib/members/discord";
import { AGREEMENT_VERSION } from "@/lib/members/profile";
import { GET as discordCallback } from "@/app/auth/discord/callback/route";
import {
  connectDiscord,
  disconnectDiscord,
} from "@/app/(site)/dashboard/discord-actions";

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/headers", async () => (await import("./fakes")).nextHeaders);
vi.mock(
  "next/navigation",
  async () => (await import("./fakes")).nextNavigation,
);
vi.mock("convex/nextjs", async () => (await import("./fakes")).convexNextjs);
vi.mock("@/lib/convex", async (importOriginal) =>
  (await import("./fakes")).convexLib(importOriginal),
);
vi.mock("@convex-dev/auth/server", async (importOriginal) =>
  (await import("./fakes")).convexAuthServer(importOriginal),
);

const origin = "https://sapiensfirst.org";
const callbackUrl = `${origin}/auth/discord/callback`;
const site = {
  APP_URL: origin,
  DISCORD_CLIENT_ID: "client",
  DISCORD_GUILD_ID: "guild",
  DISCORD_WELCOME_CHANNEL_ID: "welcome",
};
const deployment = {
  DISCORD_CLIENT_SECRET: "client-secret",
  DISCORD_BOT_TOKEN: "bot-token",
  DISCORD_MEMBER_ROLE_ID: "member-role",
};
const fullName = "Ada Augusta King, Countess of Lovelace, Mathematician";
const discordId = "1001";
const join = `PUT /guilds/guild/members/${discordId}`;
const lookup = `GET /guilds/guild/members/${discordId}`;
const grant = `PUT /guilds/guild/members/${discordId}/roles/member-role`;
const revoke = `DELETE /guilds/guild/members/${discordId}/roles/member-role`;

type Reply = { status?: number; body?: unknown };
let replies: Record<string, Reply>;
let requests: { key: string; init: RequestInit }[];
let t: ReturnType<typeof backend>;
let ada: Id<"users">;

const keys = () => requests.map((request) => request.key);

async function linkOf(legacyId: string) {
  return t.run((ctx) =>
    ctx.db
      .query("discordLinks")
      .withIndex("by_profile", (q) => q.eq("profileLegacyId", legacyId))
      .unique(),
  );
}

async function link(legacyId: string, id: string) {
  await t.run((ctx) =>
    ctx.db.insert("discordLinks", {
      profileLegacyId: legacyId,
      discordUserId: id,
      discordUsername: "linked",
      linkedAt: 0,
    }),
  );
}

beforeEach(async () => {
  vi.clearAllMocks();
  jar.reset();
  convex.reset();
  for (const [name, value] of Object.entries({ ...site, ...deployment }))
    vi.stubEnv(name, value);
  vi.stubEnv("SITE_URL", origin);
  vi.spyOn(console, "error").mockImplementation(() => {});
  replies = {
    "POST /oauth2/token": { body: { access_token: "user-token" } },
    "GET /users/@me": { body: { id: discordId, username: "ada" } },
    [join]: { status: 201, body: {} },
    [lookup]: { body: { roles: [] } },
    [grant]: { status: 204 },
    [revoke]: { status: 204 },
  };
  requests = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const key = `${init.method ?? "GET"} ${url.replace("https://discord.com/api/v10", "")}`;
      requests.push({ key, init });
      const reply = replies[key] ?? { status: 500 };
      return new Response(
        reply.status === 204 ? null : JSON.stringify(reply.body ?? {}),
        { status: reply.status ?? 200 },
      );
    }),
  );
  t = backend();
  ada = await seedMember(t, "user-1", {
    fullName,
    countryCode: "GB",
    postalCode: "N1 9GU",
    phone: "+44 20 7946 0000",
    agreementVersion: AGREEMENT_VERSION,
  });
  auth.userId = ada;
  convex.on("profiles:current", () => t.query(api.profiles.current, {}));
  convex.on("discord:finishLink", (args) =>
    t.action(
      api.discord.finishLink,
      args as { code: string; verifier: string; redirectUri: string },
    ),
  );
  convex.on("discord:disconnect", () => t.action(api.discord.disconnect, {}));
});

const config = () => {
  const value = discordConfig();
  if (!value) throw new Error("Discord config missing");
  return value;
};

describe("discordConfig", () => {
  it("needs the public Discord settings and no secrets", () => {
    expect(config()).toEqual({
      clientId: "client",
      community: "https://discord.com/channels/guild/welcome",
      callback: callbackUrl,
    });
    for (const name of Object.keys(site).filter((name) => name !== "APP_URL")) {
      vi.stubEnv(name, "");
      expect(discordConfig()).toBeNull();
      vi.stubEnv(name, site[name as keyof typeof site]);
    }
    for (const name of Object.keys(deployment)) vi.stubEnv(name, "");
    expect(discordConfig()).not.toBeNull();
  });
});

describe("discordAuthorizeUrl", () => {
  it("asks only for identity and joining, with a PKCE challenge", () => {
    const url = new URL(discordAuthorizeUrl(config(), "state-1", "verifier"));
    expect(url.origin + url.pathname).toBe(
      "https://discord.com/oauth2/authorize",
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      client_id: "client",
      redirect_uri: callbackUrl,
      response_type: "code",
      scope: "identify guilds.join",
      state: "state-1",
      code_challenge: createHash("sha256")
        .update("verifier")
        .digest("base64url"),
      code_challenge_method: "S256",
    });
  });
});

describe("connectDiscord", () => {
  it("stores state and verifier for the callback and redirects to Discord", async () => {
    const redirect = await connectDiscord().catch((error) => error);
    expect(redirect).toBeInstanceOf(Redirect);
    const [state, verifier] = (jar.values.get(discordCookie) ?? "").split(".");
    expect(state).toMatch(/^[\w-]{43}$/);
    expect(verifier).toMatch(/^[\w-]{43}$/);
    expect(jar.options.get(discordCookie)).toMatchObject({
      httpOnly: true,
      secure: true,
      path: "/auth/discord",
      maxAge: 600,
    });
    const url = new URL((redirect as Redirect).url);
    expect(url.searchParams.get("state")).toBe(state);
  });

  it("requires a signed-in member", async () => {
    auth.userId = null;
    await expect(connectDiscord()).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard"),
    );
    expect(jar.values.has(discordCookie)).toBe(false);
  });

  it("reports when Discord is not configured", async () => {
    vi.stubEnv("DISCORD_CLIENT_ID", "");
    await expect(connectDiscord()).rejects.toEqual(
      new Redirect("/dashboard?discord=unavailable"),
    );
  });
});

describe("Discord callback", () => {
  const callback = (query: string) =>
    discordCallback(new NextRequest(`${callbackUrl}${query}`));
  const status = async (query: string) =>
    new URL(
      (await callback(query)).headers.get("location") ?? "",
    ).searchParams.get("discord");

  beforeEach(() => jar.set(discordCookie, "state-1.verifier-1"));

  it("links the account, joins the server and grants the role", async () => {
    const response = await callback("?state=state-1&code=code-1");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(
      `${origin}/dashboard?discord=linked`,
    );
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(jar.values.has(discordCookie)).toBe(false);
    expect(convex.called("discord:finishLink")).toEqual([
      {
        name: "discord:finishLink",
        args: {
          code: "code-1",
          verifier: "verifier-1",
          redirectUri: callbackUrl,
        },
        token: memberToken,
      },
    ]);
    const token = requests[0].init.body as URLSearchParams;
    expect(Object.fromEntries(token)).toEqual({
      client_id: "client",
      client_secret: "client-secret",
      grant_type: "authorization_code",
      code: "code-1",
      redirect_uri: callbackUrl,
      code_verifier: "verifier-1",
    });
    expect(new Headers(requests[1].init.headers).get("authorization")).toBe(
      "Bearer user-token",
    );
    const joined = requests.find((request) => request.key === join);
    expect(JSON.parse(String(joined?.init.body))).toEqual({
      access_token: "user-token",
      nick: fullName.slice(0, 32),
    });
    expect(new Headers(joined?.init.headers).get("authorization")).toBe(
      "Bot bot-token",
    );
    expect(keys()).toContain(grant);
    expect(await linkOf("user-1")).toMatchObject({
      discordUserId: discordId,
      discordUsername: "ada",
    });
  });

  it.each([
    ["has not finished onboarding", { body: { roles: [], pending: true } }],
    ["already has the role", { body: { roles: ["member-role"] } }],
    ["is not in the server", { status: 404 }],
  ])("skips the role for a member who %s", async (_, reply) => {
    replies[lookup] = reply;
    expect(await status("?state=state-1&code=code-1")).toBe("linked");
    expect(keys()).not.toContain(grant);
  });

  it.each([
    ["a different state", "?state=other&code=code-1"],
    ["no state", "?code=code-1"],
  ])("rejects %s", async (_, query) => {
    expect(await status(query)).toBe("expired");
    expect(requests).toEqual([]);
  });

  it("rejects a callback without the cookie", async () => {
    jar.reset();
    expect(await status("?state=state-1&code=code-1")).toBe("expired");
  });

  it("reports a cancelled authorization", async () => {
    expect(await status("?state=state-1&error=access_denied")).toBe(
      "cancelled",
    );
    expect(requests).toEqual([]);
  });

  it("requires a signed-in member", async () => {
    auth.userId = null;
    await expect(callback("?state=state-1&code=code-1")).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard"),
    );
    expect(requests).toEqual([]);
  });

  it("refuses to replace a link to another Discord account", async () => {
    await link("user-1", "2002");
    expect(await status("?state=state-1&code=code-1")).toBe("other");
    expect((await linkOf("user-1"))?.discordUserId).toBe("2002");
    expect(keys()).not.toContain(join);
  });

  it("refuses a Discord account linked to another member", async () => {
    await seedMember(t, "user-2");
    await link("user-2", discordId);
    expect(await status("?state=state-1&code=code-1")).toBe("duplicate");
    expect(await linkOf("user-1")).toBeNull();
    expect(keys()).not.toContain(join);
  });

  it("reports Discord failures", async () => {
    replies["POST /oauth2/token"] = { status: 500 };
    expect(await status("?state=state-1&code=code-1")).toBe("unavailable");
    expect(await linkOf("user-1")).toBeNull();
  });

  it("refuses a redirect URI that is not this site", async () => {
    expect(
      await t.action(api.discord.finishLink, {
        code: "code-1",
        verifier: "verifier-1",
        redirectUri: "https://evil.example/auth/discord/callback",
      }),
    ).toBe("unavailable");
    expect(requests).toEqual([]);
    expect(await linkOf("user-1")).toBeNull();
  });

  it("reports when the backend is unreachable", async () => {
    convex.on("discord:finishLink", () => {
      throw new Error("down");
    });
    expect(await status("?state=state-1&code=code-1")).toBe("unavailable");
  });

  it("reports when the deployment has no Discord secrets", async () => {
    vi.stubEnv("DISCORD_CLIENT_SECRET", "");
    expect(await status("?state=state-1&code=code-1")).toBe("unavailable");
    expect(requests).toEqual([]);
  });

  it("reports when the site has no Discord settings", async () => {
    vi.stubEnv("DISCORD_GUILD_ID", "");
    expect(await status("?state=state-1&code=code-1")).toBe("unavailable");
  });
});

describe("disconnectDiscord", () => {
  beforeEach(() => link("user-1", discordId));

  it("removes the role and the link", async () => {
    await expect(disconnectDiscord()).rejects.toEqual(
      new Redirect("/dashboard?discord=disconnected"),
    );
    expect(keys()).toEqual([revoke]);
    expect(await linkOf("user-1")).toBeNull();
  });

  it("still unlinks a member who already left the server", async () => {
    replies[revoke] = { status: 404 };
    await expect(disconnectDiscord()).rejects.toEqual(
      new Redirect("/dashboard?discord=disconnected"),
    );
    expect(await linkOf("user-1")).toBeNull();
  });

  it("keeps the link when Discord fails", async () => {
    replies[revoke] = { status: 500 };
    await expect(disconnectDiscord()).rejects.toEqual(
      new Redirect("/dashboard?discord=unavailable"),
    );
    expect(await linkOf("user-1")).not.toBeNull();
  });

  it("reports when the backend is unreachable", async () => {
    convex.on("discord:disconnect", () => {
      throw new Error("down");
    });
    await expect(disconnectDiscord()).rejects.toEqual(
      new Redirect("/dashboard?discord=unavailable"),
    );
  });
});

describe("discord.status", () => {
  it("reports an unlinked member", async () => {
    expect(await t.action(api.discord.status, {})).toEqual({
      state: "unlinked",
    });
  });

  it("reports a linked member and whether they are in the server", async () => {
    await link("user-1", discordId);
    expect(await t.action(api.discord.status, {})).toEqual({
      state: "linked",
      username: "linked",
      inServer: true,
    });
    replies[lookup] = { status: 404 };
    expect(await t.action(api.discord.status, {})).toEqual({
      state: "linked",
      username: "linked",
      inServer: false,
    });
  });

  it("is unavailable when signed out, unconfigured or failing", async () => {
    await link("user-1", discordId);
    replies[lookup] = { status: 500 };
    expect(await t.action(api.discord.status, {})).toEqual({
      state: "unavailable",
    });
    vi.stubEnv("DISCORD_BOT_TOKEN", "");
    expect(await t.action(api.discord.status, {})).toEqual({
      state: "unavailable",
    });
    vi.stubEnv("DISCORD_BOT_TOKEN", "bot-token");
    auth.userId = null;
    expect(await t.action(api.discord.status, {})).toEqual({
      state: "unavailable",
    });
  });
});
