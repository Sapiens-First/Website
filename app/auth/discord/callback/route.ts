import { fetchAction } from "convex/nextjs";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { api } from "@/convex/_generated/api";
import { getAppUrl, privateResponse, signedIn } from "@/lib/convex";
import { getMembershipAccess } from "@/lib/members/access";
import {
  discordConfig,
  discordCookie,
  discordCookiePath,
} from "@/lib/members/discord";

export async function GET(request: NextRequest) {
  const respond = (status: string) =>
    privateResponse(
      NextResponse.redirect(
        new URL(`/dashboard?discord=${status}`, getAppUrl()),
        303,
      ),
    );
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

  await getMembershipAccess();
  try {
    return respond(
      await fetchAction(
        api.discord.finishLink,
        { code, verifier, redirectUri: config.callback },
        await signedIn(),
      ),
    );
  } catch (error) {
    console.error("Discord link failed", error);
    return respond("unavailable");
  }
}
