import type { NextConfig } from "next";
import { site } from "./lib/site";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/learn", destination: site.docsUrl, permanent: false }];
  },
  async headers() {
    const site = {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
      ],
    };
    const members = [
      "/join",
      "/auth/:path*",
      "/onboarding/:path*",
      "/agreement/:path*",
      "/dashboard/:path*",
      "/atlas/me",
    ].map((source) => ({
      source,
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
      ],
    }));
    return [site, ...members];
  },
};

export default nextConfig;
