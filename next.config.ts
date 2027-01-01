import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";
import { contentSecurityPolicy } from "./lib/csp";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [
      640, 750, 828, 1080, 1200, 1920, 2048, 2560, 2880, 3264, 3840,
    ],
  },
  async redirects() {
    return [
      { source: "/no-tech-kings", destination: "/action", permanent: false },
      {
        source: "/no-tech-kings/:path*",
        destination: "/action",
        permanent: false,
      },
      {
        source: "/brand/reference",
        destination: "/brand/agents",
        permanent: false,
      },
      { source: "/action/index.html", destination: "/action", permanent: true },
      {
        source: "/action/:page(take-action|more-info|call-newsom).html",
        destination: "/action/:page",
        permanent: true,
      },
      {
        source: "/action/assets/img/og-image.png",
        destination: "/assets/action/og-image.png",
        permanent: true,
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
