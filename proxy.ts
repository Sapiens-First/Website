import { NextResponse, type NextRequest } from "next/server";
import { contentSecurityPolicy } from "@/lib/csp";
import { convexAuthNextjsProxy, privateResponse } from "@/lib/convex";
import { hiddenRoute } from "@/lib/routes";

export function isHiddenPath(pathname: string) {
  return hiddenRoute(pathname) !== undefined;
}

const refreshSession = convexAuthNextjsProxy();

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hidden = hiddenRoute(pathname);
  if (hidden) {
    const url = request.nextUrl.clone();
    url.pathname = hidden.rewrite;
    return hidden.status === undefined
      ? NextResponse.rewrite(url)
      : NextResponse.rewrite(url, { status: hidden.status });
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
    "/validate-email",
    "/reset-password",
    "/auth/header",
    "/auth/discord/:path*",
    "/onboarding/:path*",
    "/agreement/:path*",
    "/dashboard/:path*",
    "/atlas",
    "/atlas/:path*",
    "/campaigns",
    "/campaigns/:path*",
    {
      source: "/action/take-action",
      has: [{ type: "header", key: "next-action" }],
    },
  ],
};
