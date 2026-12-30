import { NextResponse, type NextRequest } from "next/server";
import { fetchMutation } from "convex/nextjs";
import { AUTH_JWT_COOKIE, AUTH_REFRESH_COOKIE } from "@convex-dev/auth/ssr";
import { api } from "@/convex/_generated/api";
import { anonymous, getAppUrl, privateResponse } from "@/lib/convex";

export async function POST(request: NextRequest) {
  const origin = getAppUrl();
  const requestOrigin = request.headers.get("origin");
  const sameOriginBrowser =
    (requestOrigin === null || requestOrigin === "null") &&
    request.headers.get("sec-fetch-site") === "same-origin";
  if (requestOrigin !== origin && !sameOriginBrowser)
    return new Response(null, { status: 403 });
  const refreshToken = request.cookies.get(AUTH_REFRESH_COOKIE)?.value;
  let failed = false;
  if (refreshToken) {
    try {
      await fetchMutation(api.auth.signOut, { refreshToken }, anonymous);
    } catch {
      failed = true;
    }
  }
  const response = privateResponse(
    NextResponse.redirect(
      new URL(failed ? "/dashboard?error=signout" : "/join", origin),
      303,
    ),
  );
  response.cookies.delete(AUTH_JWT_COOKIE);
  response.cookies.delete(AUTH_REFRESH_COOKIE);
  return response;
}
