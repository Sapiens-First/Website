import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getMembershipAccess } from "@/lib/members/access";
import {
  discordConfig,
  discordCookie,
  discordCookiePath,
  discordUser,
  grantMemberRole,
  joinDiscordServer,
  readDiscordLink,
  saveDiscordLink,
} from "@/lib/members/discord";
import { getAppUrl } from "@/lib/supabase/auth-server";

export async function GET(request: NextRequest) {
  const respond = (status: string) => {
    const response = NextResponse.redirect(
      new URL(`/dashboard?discord=${status}`, getAppUrl()),
      303,
    );
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  };
  const config = discordConfig();
  if (!config) return respond("unavailable");

  const jar = await cookies();
  const [state, verifier] = jar.get(discordCookie)?.value.split(".") ?? [];
  jar.delete({ name: discordCookie, path: discordCookiePath });
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  if (!state || !verifier || params.get("state") !== state)
    return respond("expired");
  if (!code) return respond("cancelled");

  const { profile, supabase } = await getMembershipAccess();
  try {
    const user = await discordUser(config, code, verifier);
    const link = await readDiscordLink(supabase, profile.id);
    if (link && link.discord_user_id !== user.id) return respond("other");
    if (!(await saveDiscordLink(profile.id, user))) return respond("duplicate");
    await joinDiscordServer(
      config,
      user.id,
      user.accessToken,
      profile.full_name?.trim().slice(0, 32) ?? "",
    );
    await grantMemberRole(config, user.id);
    return respond("linked");
  } catch (error) {
    console.error("Discord link failed", error);
    return respond("unavailable");
  }
}
