import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, navGroups, pageMetadata } from "@/lib/site";

describe("contentSecurityPolicy", () => {
  it("locks down framing, plugins and base URLs", () => {
    const policy = contentSecurityPolicy("'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("default-src 'self'");
  });

  it("lets the special session page reach Convex and its fonts", () => {
    const policy = contentSecurityPolicy("'self'");
    expect(policy).toContain(
      "connect-src 'self' https://deafening-lobster-487.convex.cloud wss://deafening-lobster-487.convex.cloud",
    );
    expect(policy).toContain("https://fonts.googleapis.com");
    expect(policy).toContain("https://fonts.gstatic.com");
    expect(policy).not.toContain("wary-curlew-825");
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

describe("navGroups", () => {
  it("lists Join Discord at /join once in the menu", () => {
    const involved = navGroups.find((group) => group.title === "Get Involved");
    expect(involved?.links).toContainEqual({
      label: "Join Discord",
      href: "/join",
    });
    const hrefs = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    expect(hrefs.filter((href) => href === "/join")).toEqual(["/join"]);
    expect(hrefs).toContain("/action");
    expect(hrefs).not.toContain("/no-tech-kings/volunteer");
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
