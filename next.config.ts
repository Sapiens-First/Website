import type { NextConfig } from "next";
import { withBotId } from "botid/next/config";
import { contentSecurityPolicy, site } from "./lib/site";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/learn", destination: site.docsUrl, permanent: false },
      { source: "/events", destination: "/calendar", permanent: true },
      { source: "/events.html", destination: "/calendar", permanent: true },
      { source: "/start-a-circle", destination: "/circle", permanent: true },
      {
        source: "/start-a-circle.html",
        destination: "/circle",
        permanent: true,
      },
      { source: "/about/careers", destination: "/careers", permanent: true },
      {
        source: "/about/careers.html",
        destination: "/careers",
        permanent: true,
      },
      { source: "/about/approach", destination: "/about", permanent: true },
      {
        source: "/about/approach.html",
        destination: "/about",
        permanent: true,
      },
      { source: "/about/vision", destination: "/about", permanent: true },
      { source: "/about/vision.html", destination: "/about", permanent: true },
      { source: "/guide", destination: "/learn", permanent: true },
      { source: "/guide.html", destination: "/learn", permanent: true },
      {
        source: "/fellowship-app",
        destination: "/fellowship",
        permanent: true,
      },
      {
        source: "/fellowship-app.html",
        destination: "/fellowship",
        permanent: true,
      },
      { source: "/act", destination: "/join", permanent: true },
      { source: "/act.html", destination: "/join", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/atlas.html", destination: "/atlas", permanent: true },
      { source: "/campaigns.html", destination: "/campaigns", permanent: true },
      { source: "/careers.html", destination: "/careers", permanent: true },
      {
        source: "/careers/builder.html",
        destination: "/careers/builder",
        permanent: true,
      },
      { source: "/circle.html", destination: "/circle", permanent: true },
      { source: "/donate.html", destination: "/donate", permanent: true },
      {
        source: "/fellowship.html",
        destination: "/fellowship",
        permanent: true,
      },
      {
        source: "/human-charter.html",
        destination: "/human-charter",
        permanent: true,
      },
      { source: "/join.html", destination: "/join", permanent: true },
      { source: "/learn.html", destination: "/learn", permanent: true },
      {
        source: "/membership.html",
        destination: "/membership",
        permanent: true,
      },
      { source: "/policy.html", destination: "/policy", permanent: true },
      { source: "/privacy.html", destination: "/privacy", permanent: true },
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
