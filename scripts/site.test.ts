import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, pageMetadata } from "@/lib/site";

describe("contentSecurityPolicy", () => {
  it("locks down framing, plugins and base URLs", () => {
    const policy = contentSecurityPolicy("'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("default-src 'self'");
  });

  it("allows only the embeds the site uses", () => {
    const frames = contentSecurityPolicy("'self'")
      .split("; ")
      .find((part) => part.startsWith("frame-src"));
    expect(frames).toBe(
      "frame-src https://calendar.google.com https://padlet.com https://docs.google.com",
    );
  });
});

describe("pageMetadata", () => {
  it("adds the site name to the social title", () => {
    const meta = pageMetadata({
      title: "Atlas",
      description: "d",
      path: "/atlas",
    });
    expect(meta.alternates?.canonical).toBe("/atlas");
    expect(meta.openGraph?.title).toBe("Atlas — Sapiens First");
  });
});
