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

  it("allows only the embeds the site uses", () => {
    const frames = contentSecurityPolicy("'self'")
      .split("; ")
      .find((part) => part.startsWith("frame-src"));
    expect(frames).toBe(
      "frame-src https://calendar.google.com https://docs.google.com",
    );
  });
});
