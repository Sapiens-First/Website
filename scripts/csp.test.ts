import { describe, expect, it } from "vitest";
import { contentSecurityPolicy } from "@/lib/csp";

describe("contentSecurityPolicy", () => {
  it("locks down framing, plugins and base URLs", () => {
    const policy = contentSecurityPolicy("'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("default-src 'self'");
  });

  it("keeps connections to our origin and Convex, and fonts on our origin", () => {
    const policy = contentSecurityPolicy("'self'");
    expect(policy).toContain(
      "connect-src 'self' https://test.convex.cloud wss://test.convex.cloud;",
    );
    expect(policy).toContain("font-src 'self';");
    expect(policy).not.toContain("supabase");
    expect(policy).not.toContain("fonts.googleapis.com");
  });

  it("allows a local Convex deployment over HTTP and WS", () => {
    const previous = process.env.NEXT_PUBLIC_CONVEX_URL;
    process.env.NEXT_PUBLIC_CONVEX_URL = "http://127.0.0.1:3210";
    try {
      expect(contentSecurityPolicy("'self'")).toContain(
        "connect-src 'self' http://127.0.0.1:3210 ws://127.0.0.1:3210;",
      );
    } finally {
      process.env.NEXT_PUBLIC_CONVEX_URL = previous;
    }
  });

  it("allows only the embeds the site uses", () => {
    const frames = contentSecurityPolicy("'self'")
      .split("; ")
      .find((part) => part.startsWith("frame-src"));
    expect(frames).toBe(
      "frame-src https://calendar.google.com https://docs.google.com",
    );
  });
});
