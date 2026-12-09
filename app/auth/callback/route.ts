import { NextResponse, type NextRequest } from "next/server";
import {
  googleConfig,
  googleCookie,
  googleCookiePath,
  googleIdToken,
} from "@/lib/members/google";
import { ensureProfile, memberReturnPath } from "@/lib/members/access";
import {
  createAuthSupabaseClient,
  getAppUrl,
  privateResponse,
} from "@/lib/supabase";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const origin = getAppUrl();
  const jar = await cookies();
  const next = memberReturnPath(jar.get("member-return")?.value);
  jar.delete("member-return");
  const respond = (path: string) => {
    const destination = path.startsWith("/join?")
      ? `${path}&next=${encodeURIComponent(next)}`
      : path;
    return privateResponse(
      NextResponse.redirect(new URL(destination, origin), 303),
    );
  };
  const config = googleConfig();
  if (!config) return respond("/join?error=signin");
  const [state, nonce] = jar.get(googleCookie)?.value.split(".") ?? [];
  jar.delete({ name: googleCookie, path: googleCookiePath });
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  if (
    !state ||
    !nonce ||
    params.get("state") !== state ||
    !code ||
    params.has("error")
  )
    return respond("/join?error=callback");

  const supabase = await createAuthSupabaseClient();
  try {
    const token = await googleIdToken(config, code);
    const { error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token,
      nonce,
    });
    if (error) return respond("/join?error=callback");
  } catch {
    return respond("/join?error=callback");
  }
  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) return respond("/join?error=callback");
  try {
    await ensureProfile(supabase, data.user.id);
  } catch {
    return respond("/join?error=profile");
  }
  return respond(`/onboarding?next=${encodeURIComponent(next)}`);
}
