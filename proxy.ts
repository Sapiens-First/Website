import { NextResponse, type NextRequest } from "next/server";
import { AUTH_JWT_COOKIE, AUTH_REFRESH_COOKIE } from "@convex-dev/auth/ssr";
import { contentSecurityPolicy } from "@/lib/csp";
import { convexAuthNextjsProxy, privateResponse } from "@/lib/convex";
import { hiddenRoute } from "@/lib/routes";

export function isHiddenPath(pathname: string) {
  return hiddenRoute(pathname) !== undefined;
}

const refreshSession = convexAuthNextjsProxy();

function rewriteHidden(
  request: NextRequest,
  rewrite: string,
  status: number | undefined,
) {
  const url = request.nextUrl.clone();
  url.pathname = rewrite;
  return status === undefined
    ? NextResponse.rewrite(url)
    : NextResponse.rewrite(url, { status });
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hidden = hiddenRoute(pathname);
  if (hidden?.when === "signed-out") {
    const signedOut =
      !request.cookies.has(AUTH_JWT_COOKIE) &&
      !request.cookies.has(AUTH_REFRESH_COOKIE);
    if (signedOut) {
      const response = rewriteHidden(request, hidden.rewrite, hidden.status);
      response.headers.set("X-Frame-Options", "DENY");
      response.headers.set(
        "Content-Security-Policy",
        contentSecurityPolicy("'none'"),
      );
      return privateResponse(response);
    }
  } else if (hidden) {
    return rewriteHidden(request, hidden.rewrite, hidden.status);
  }
  if (pathname === "/atlas") return NextResponse.next();
  if (pathname === "/campaigns" || pathname.startsWith("/campaigns/"))
    return NextResponse.next();
  const response = await refreshSession(request);
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set(
    "Content-Security-Policy",
    contentSecurityPolicy("'none'"),
  );
  return privateResponse(response);
}

export const config = {
  matcher: [
    "/learn",
    "/learn/:path*",
    "/join",
    "/auth/header",
    "/auth/discord/:path*",
    "/onboarding/:path*",
    "/agreement/:path*",
    "/dashboard/:path*",
    "/atlas",
    "/atlas/:path*",
    "/campaigns",
    "/campaigns/:path*",
    "/action/progress",
    {
      source: "/action/take-action",
      has: [{ type: "header", key: "next-action" }],
    },
  ],
};
