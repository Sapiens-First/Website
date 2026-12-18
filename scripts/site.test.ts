import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { config, isHiddenPath, proxy } from "../proxy";
import {
  actionCall,
  contentSecurityPolicy,
  navGroups,
  pageMetadata,
  site,
} from "@/lib/site";

const removedApp = /sapiens[\s_-]?os/i;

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
    expect(hrefs).not.toContain("/no-tech-kings");
    expect(hrefs).not.toContain("/app");
    expect(hrefs.filter((href) => href.startsWith("/atlas"))).toEqual([]);
    expect(
      navGroups
        .flatMap((group) => group.links.map((link) => link.label))
        .join("\n"),
    ).not.toMatch(removedApp);
  });
});

describe("removed learning app", () => {
  it("is absent from pages, copy, sitemap and downloads", async () => {
    expect(sitemap().map((entry) => new URL(entry.url).pathname)).not.toContain(
      "/app",
    );

    const hits: string[] = [];
    const visit = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = `${dir}/${entry.name}`;
        if (removedApp.test(entry.name)) hits.push(full);
        if (entry.isDirectory()) {
          visit(full);
          continue;
        }
        if (!/\.(tsx?|jsx?|md|json|css|svg|html|txt|xml)$/.test(entry.name)) {
          continue;
        }
        if (removedApp.test(readFileSync(full, "utf8"))) hits.push(full);
      }
    };
    for (const root of ["app", "components", "lib", "docs", "public"]) {
      visit(root);
    }
    expect(hits).toEqual([]);
  });
});

describe("unpublished atlas", () => {
  function sourceFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      if (entry.name === "atlas") return [];
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return sourceFiles(path);
      return entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")
        ? [path]
        : [];
    });
  }

  it("is omitted from search results and rewritten to the site 404", async () => {
    const paths = sitemap().map((entry) => new URL(entry.url).pathname);
    expect(paths.filter((path) => path.startsWith("/atlas"))).toEqual([]);
    expect(robots()).toEqual({
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: ["/atlas", "/campaigns"],
      },
      sitemap: `${site.url}/sitemap.xml`,
    });
    const hidden = await Promise.all(
      ["/atlas", "/atlas/me", "/atlas/nope"].map((path) =>
        proxy(new NextRequest(`https://sapiensfirst.org${path}`)),
      ),
    );
    for (const response of hidden) {
      expect(response.headers.get("x-middleware-rewrite")).toBe(
        "https://sapiensfirst.org/404",
      );
    }
  });

  it("is not linked from public pages or shared chrome", () => {
    const link = /href\s*[:=]\s*[{"'`]\/atlas/;
    const linked = ["app", "components"]
      .flatMap(sourceFiles)
      .filter((path) => link.test(readFileSync(path, "utf8")));
    expect(linked).toEqual([]);
  });
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

describe("learn and the handbook", () => {
  it("stays out of the menu and footer", () => {
    const resources = navGroups.find((group) => group.title === "Resources");
    expect(resources?.links.map((link) => link.label)).toEqual(["Privacy"]);
    const hrefs = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    expect(hrefs).not.toContain("/learn");
    expect(hrefs.join("\n")).not.toContain("docs.sapiensfirst.org");
  });

  it("is not linked from pages or config", () => {
    const files = ["app", "components", "lib", "scripts"].flatMap(sourceFiles);
    files.push("next.config.ts", "CODE_OF_CONDUCT.md");
    const handbook = /docs\.sapiensfirst\.org|["'`]\/learn["'`]/;
    const hits = files.filter((file) => {
      if (file.replaceAll("\\", "/") === "scripts/site.test.ts") return false;
      return handbook.test(readFileSync(file, "utf8"));
    });
    expect(hits).toEqual([]);
  });

  it("returns 404 for the learn path and ignores other paths", async () => {
    expect(isHiddenPath("/learn")).toBe(true);
    expect(isHiddenPath("/learn/")).toBe(true);
    expect(isHiddenPath("/learn/guide")).toBe(true);
    expect(isHiddenPath("/learning")).toBe(false);
    expect(isHiddenPath("/about")).toBe(false);
    expect(config.matcher).toEqual(
      expect.arrayContaining(["/learn", "/learn/:path*"]),
    );
    for (const path of ["/learn", "/learn/", "/learn/guide"]) {
      const response = await proxy(
        new NextRequest(`https://sapiensfirst.org${path}`),
      );
      expect(response.status).toBe(404);
      expect(response.headers.get("x-middleware-rewrite")).toMatch(
        /\/__unpublished\/?$/,
      );
    }
  });

  it("leaves /learn out of the sitemap", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${site.url}/about`);
    expect(urls.some((url) => url.includes("/learn"))).toBe(false);
  });
});

describe("action open graph image", () => {
  it("names Becerra on the shared thumbnail", () => {
    const svg = readFileSync("public/assets/action/og-image.svg", "utf8");
    expect(svg).toContain("BECERRA: CALL A");
    expect(svg).toContain("SPECIAL SESSION");
    expect(svg).toContain('>ON <tspan fill="#f6b13a">AI SAFETY</tspan>');
    expect(svg).toContain("Pass the bills and freeze frontier AI. Call today.");
    expect(svg).not.toMatch(/newsom/i);
    expect(svg).not.toContain("Governor's AI safety plan");
    expect(svg).toContain('viewBox="0 0 1200 630"');
  });

  it("shares every action page with that thumbnail and a large card", async () => {
    expect(
      readFileSync("public/assets/action/og-image.png").length,
    ).toBeGreaterThan(0);
    const layout = await import("@/app/(site)/action/layout");
    expect(layout.metadata.twitter).toEqual({ card: "summary_large_image" });
    const pages = await Promise.all([
      import("@/app/(site)/action/page"),
      import("@/app/(site)/action/more-info/page"),
      import("@/app/(site)/action/take-action/page"),
      import("@/app/(site)/action/call-newsom/page"),
    ]);
    for (const { metadata } of pages) {
      expect(JSON.stringify(metadata.title)).not.toMatch(/newsom/i);
      const { title, description } = metadata.openGraph ?? {};
      expect(JSON.stringify({ title, description })).not.toMatch(/newsom/i);
      expect(metadata.description).not.toMatch(/newsom/i);
      expect(metadata.openGraph?.images).toBe("/assets/action/og-image.png");
    }
  });
});

describe("actionCall", () => {
  it("sends the current campaign call to action to the special session", () => {
    expect(actionCall.href).toBe("/action");
    expect(actionCall.label).toBe("Take action");
    expect(actionCall.prompt).toContain("Becerra");
    expect(actionCall.prompt).toContain("special session");
    expect(actionCall.prompt).toContain("freeze frontier AI");
    expect(actionCall.shortPrompt).toContain("Becerra");
    expect(actionCall.shortPrompt.length).toBeLessThan(
      actionCall.prompt.length,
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
