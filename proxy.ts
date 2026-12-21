import { NextResponse, type NextRequest } from "next/server";
import { convexAuthNextjsProxy, privateResponse } from "@/lib/convex";
import {
  atlasPublic,
  campaignsPublic,
  contentSecurityPolicy,
} from "@/lib/site";

export function isHiddenPath(pathname: string) {
  return pathname === "/learn" || pathname.startsWith("/learn/");
}

const refreshSession = convexAuthNextjsProxy();

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isHiddenPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/__unpublished";
    return NextResponse.rewrite(url, { status: 404 });
  }
  if (
    !atlasPublic &&
    (pathname === "/atlas" || pathname.startsWith("/atlas/"))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/404";
    return NextResponse.rewrite(url);
  }
  if (
    !campaignsPublic &&
    (pathname === "/campaigns" || pathname.startsWith("/campaigns/"))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/404";
    return NextResponse.rewrite(url);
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
    {
      source: "/action/take-action",
      has: [{ type: "header", key: "next-action" }],
    },
  ],
};
