import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  asClient,
  fakeSupabase,
  jar,
  chains,
  methods,
  Redirect,
  type FakeSupabase,
} from "./fakes";
import {
  createAuthSupabaseClient,
  createServiceSupabaseClient,
} from "@/lib/supabase";
import {
  discordAuthorizeUrl,
  discordConfig,
  discordCookie,
  discordUser,
  grantMemberRole,
  removeDiscordLink,
  saveDiscordLink,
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
vi.mock("@/lib/supabase", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase")>()),
  createAuthSupabaseClient: vi.fn(),
  createServiceSupabaseClient: vi.fn(),
}));

const origin = "https://sapiensfirst.org";
const env = {
  APP_URL: origin,
  SUPABASE_SECRET_KEY: "service",
  DISCORD_CLIENT_ID: "client",
  DISCORD_CLIENT_SECRET: "client-secret",
  DISCORD_BOT_TOKEN: "bot-token",
  DISCORD_GUILD_ID: "guild",
  DISCORD_MEMBER_ROLE_ID: "member-role",
  DISCORD_WELCOME_CHANNEL_ID: "welcome",
};
const member = {
  id: "user-1",
  full_name: "Ada Augusta King, Countess of Lovelace, Mathematician",
  country_code: "GB",
  postal_code: "N1 9GU",
  phone: "+44 20 7946 0000",
  agreement_version: AGREEMENT_VERSION,
};

type Reply = { status?: number; body?: unknown };
let replies: Record<string, Reply>;
let requests: { key: string; init: RequestInit }[];
let account: FakeSupabase;
let service: FakeSupabase;

function setup({
  link = null as { discord_user_id: string } | null,
  saveError = null as unknown,
} = {}) {
  account = fakeSupabase({
    user: { id: member.id },
    tables: { profiles: { data: member }, discord: { data: link } },
  });
  service = fakeSupabase({ tables: { discord: { error: saveError } } });
  vi.mocked(createAuthSupabaseClient).mockResolvedValue(asClient(account));
  vi.mocked(createServiceSupabaseClient).mockReturnValue(asClient(service));
}

const config = () => {
  const value = discordConfig();
  if (!value) throw new Error("Discord config missing");
  return value;
};

beforeEach(() => {
  vi.clearAllMocks();
  jar.reset();
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  vi.spyOn(console, "error").mockImplementation(() => {});
  replies = {
    "POST /oauth2/token": { body: { access_token: "user-token" } },
    "GET /users/@me": { body: { id: "discord-1", username: "ada" } },
    "PUT /guilds/guild/members/discord-1": { status: 201, body: {} },
    "GET /guilds/guild/members/discord-1": { body: { roles: [] } },
    "PUT /guilds/guild/members/discord-1/roles/member-role": { status: 204 },
    "DELETE /guilds/guild/members/discord-1/roles/member-role": {
      status: 204,
    },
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
  setup();
});

const keys = () => requests.map((request) => request.key);

describe("discordConfig", () => {
  it("needs every Discord setting and the service key", () => {
    expect(config()).toMatchObject({
      community: "https://discord.com/channels/guild/welcome",
      callback: `${origin}/auth/discord/callback`,
    });
    for (const name of Object.keys(env).filter((name) => name !== "APP_URL")) {
      vi.stubEnv(name, "");
      expect(discordConfig()).toBeNull();
      vi.stubEnv(name, env[name as keyof typeof env]);
    }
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
      redirect_uri: `${origin}/auth/discord/callback`,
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

describe("discordUser", () => {
  it("exchanges the code with the verifier and reads the user", async () => {
    expect(await discordUser(config(), "code-1", "verifier")).toEqual({
      id: "discord-1",
      username: "ada",
      accessToken: "user-token",
    });
    const token = requests[0].init.body as URLSearchParams;
    expect(token.get("code")).toBe("code-1");
    expect(token.get("code_verifier")).toBe("verifier");
    expect(new Headers(requests[1].init.headers).get("authorization")).toBe(
      "Bearer user-token",
    );
  });

  it("throws when Discord rejects the code", async () => {
    replies["POST /oauth2/token"] = { status: 400 };
    await expect(discordUser(config(), "bad", "verifier")).rejects.toThrow(
      "400",
    );
  });
});

describe("saveDiscordLink", () => {
  it("links the profile to the Discord account", async () => {
    expect(
      await saveDiscordLink(member.id, { id: "discord-1", username: "ada" }),
    ).toBe(true);
    expect(methods(service.queries.discord)[0]).toEqual({
      method: "upsert",
      args: [
        {
          profile_id: member.id,
          discord_user_id: "discord-1",
          discord_username: "ada",
        },
        { onConflict: "profile_id" },
      ],
    });
  });

  it("refuses a Discord account linked to another member", async () => {
    setup({ saveError: { code: "23505" } });
    expect(
      await saveDiscordLink(member.id, { id: "discord-1", username: "ada" }),
    ).toBe(false);
  });

  it("throws on other database errors", async () => {
    setup({ saveError: { code: "500" } });
    await expect(
      saveDiscordLink(member.id, { id: "discord-1", username: "ada" }),
    ).rejects.toThrow("save failed");
  });
});

describe("grantMemberRole", () => {
  const roleKey = "PUT /guilds/guild/members/discord-1/roles/member-role";

  it("grants the role to a member who lacks it", async () => {
    await grantMemberRole(config(), "discord-1");
    expect(keys()).toContain(roleKey);
  });

  it.each([
    ["has not finished onboarding", { body: { roles: [], pending: true } }],
    ["already has the role", { body: { roles: ["member-role"] } }],
    ["is not in the server", { status: 404 }],
  ])("skips a member who %s", async (_, reply) => {
    replies["GET /guilds/guild/members/discord-1"] = reply;
    await grantMemberRole(config(), "discord-1");
    expect(keys()).not.toContain(roleKey);
  });
});

describe("removeDiscordLink", () => {
  const roleKey = "DELETE /guilds/guild/members/discord-1/roles/member-role";

  it("removes the role and the link", async () => {
    await removeDiscordLink(config(), member.id, "discord-1");
    expect(keys()).toEqual([roleKey]);
    expect(methods(service.queries.discord)).toEqual([
      { method: "delete", args: [] },
      { method: "eq", args: ["profile_id", member.id] },
    ]);
  });

  it("still unlinks a member who already left the server", async () => {
    replies[roleKey] = { status: 404 };
    await removeDiscordLink(config(), member.id, "discord-1");
    expect(service.from).toHaveBeenCalledWith("discord");
  });

  it("keeps the link when Discord fails", async () => {
    replies[roleKey] = { status: 500 };
    await expect(
      removeDiscordLink(config(), member.id, "discord-1"),
    ).rejects.toThrow("500");
    expect(service.from).not.toHaveBeenCalled();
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
    account.auth.getUser.mockResolvedValueOnce({
      data: { user: null },
      error: null,
    });
    await expect(connectDiscord()).rejects.toEqual(
      new Redirect("/join?next=%2Fdashboard"),
    );
    expect(jar.values.has(discordCookie)).toBe(false);
  });

  it("reports when Discord is not configured", async () => {
    vi.stubEnv("DISCORD_BOT_TOKEN", "");
    await expect(connectDiscord()).rejects.toEqual(
      new Redirect("/dashboard?discord=unavailable"),
    );
  });
});

describe("disconnectDiscord", () => {
  it("removes an existing link", async () => {
    setup({ link: { discord_user_id: "discord-1" } });
    await expect(disconnectDiscord()).rejects.toEqual(
      new Redirect("/dashboard?discord=disconnected"),
    );
    expect(service.from).toHaveBeenCalledWith("discord");
  });

  it("reports a failure", async () => {
    setup({ link: { discord_user_id: "discord-1" } });
    replies["DELETE /guilds/guild/members/discord-1/roles/member-role"] = {
      status: 500,
    };
    await expect(disconnectDiscord()).rejects.toEqual(
      new Redirect("/dashboard?discord=unavailable"),
    );
  });
});

describe("Discord callback", () => {
  const callback = (query: string) =>
    discordCallback(new NextRequest(`${origin}/auth/discord/callback${query}`));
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
    expect(
      (requests[0].init.body as URLSearchParams).get("code_verifier"),
    ).toBe("verifier-1");
    const join = requests.find(
      (request) => request.key === "PUT /guilds/guild/members/discord-1",
    );
    expect(JSON.parse(String(join?.init.body))).toEqual({
      access_token: "user-token",
      nick: member.full_name.slice(0, 32),
    });
    expect(keys()).toContain(
      "PUT /guilds/guild/members/discord-1/roles/member-role",
    );
    expect(chains(account.queries.discord)).toEqual([
      ["select", "eq", "maybeSingle"],
    ]);
    expect(chains(service.queries.discord)).toEqual([["upsert"]]);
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
  });

  it("refuses to replace a link to another Discord account", async () => {
    setup({ link: { discord_user_id: "discord-2" } });
    expect(await status("?state=state-1&code=code-1")).toBe("other");
    expect(service.from).not.toHaveBeenCalled();
  });

  it("refuses a Discord account linked to another member", async () => {
    setup({ saveError: { code: "23505" } });
    expect(await status("?state=state-1&code=code-1")).toBe("duplicate");
    expect(keys()).not.toContain("PUT /guilds/guild/members/discord-1");
  });

  it("reports Discord failures", async () => {
    replies["POST /oauth2/token"] = { status: 500 };
    expect(await status("?state=state-1&code=code-1")).toBe("unavailable");
  });

  it("reports when Discord is not configured", async () => {
    vi.stubEnv("DISCORD_CLIENT_SECRET", "");
    expect(await status("?state=state-1&code=code-1")).toBe("unavailable");
  });
});
