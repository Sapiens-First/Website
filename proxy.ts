import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthConfig, privateResponse } from "@/lib/supabase";
import {
  atlasPublic,
  campaignsPublic,
  contentSecurityPolicy,
} from "@/lib/site";

export function isHiddenPath(pathname: string) {
  return pathname === "/learn" || pathname.startsWith("/learn/");
}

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
  const { url, key, secure } = getAuthConfig();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookieOptions: { secure, sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        const previousCookies = response.cookies.getAll();
        const previousHeaders = response.headers;
        response = NextResponse.next({ request });
        previousCookies.forEach((cookie) => response.cookies.set(cookie));
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        for (const name of ["cache-control", "expires", "pragma"]) {
          const value = previousHeaders.get(name);
          if (value) response.headers.set(name, value);
        }
        Object.entries(headers).forEach(([name, value]) =>
          response.headers.set(name, value),
        );
      },
    },
  });
  await supabase.auth.getClaims();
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
    "/auth/:path*",
    "/onboarding/:path*",
    "/agreement/:path*",
    "/dashboard/:path*",
    "/atlas",
    "/atlas/:path*",
    "/campaigns",
    "/campaigns/:path*",
  ],
};
