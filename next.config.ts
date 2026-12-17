import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";
import { contentSecurityPolicy, site } from "./lib/site";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/learn", destination: site.docsUrl, permanent: false }];
  },
  async rewrites() {
    return [
      { source: "/action", destination: "/action/index.html" },
      {
        source: "/action/take-action",
        destination: "/action/take-action.html",
      },
      { source: "/action/more-info", destination: "/action/more-info.html" },
      {
        source: "/action/call-newsom",
        destination: "/action/call-newsom.html",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy("'self'"),
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default withBotId(nextConfig);
