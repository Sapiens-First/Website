import { readFileSync } from "node:fs";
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

describe("action open graph image", () => {
  const pages = [
    "index.html",
    "more-info.html",
    "take-action.html",
    "call-newsom.html",
  ];

  it("names Becerra on the shared thumbnail", () => {
    const svg = readFileSync("public/action/assets/img/og-image.svg", "utf8");
    expect(svg).toContain("BECERRA: CALL A");
    expect(svg).toContain("SPECIAL SESSION");
    expect(svg).toContain('>ON <tspan fill="#f6b13a">AI SAFETY</tspan>');
    expect(svg).toContain("Pass the bills and freeze frontier AI. Call today.");
    expect(svg).not.toMatch(/newsom/i);
    expect(svg).not.toContain("Governor's AI safety plan");
    expect(svg).toContain('viewBox="0 0 1200 630"');
  });

  it("points every action page at that thumbnail", () => {
    for (const page of pages) {
      const html = readFileSync(`public/action/${page}`, "utf8");
      expect(html).toContain(
        'property="og:image" content="https://sapiensfirst.org/action/assets/img/og-image.png"',
      );
      expect(html).toContain(
        'name="twitter:card" content="summary_large_image"',
      );
      expect(html).not.toMatch(/<title>[^<]*newsom/i);
      expect(html).not.toMatch(/og:title" content="[^"]*newsom/i);
      expect(html).not.toMatch(/og:description" content="[^"]*newsom/i);
    }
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
