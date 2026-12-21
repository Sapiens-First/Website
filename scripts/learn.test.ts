import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { learnPublic } from "@/lib/flags";
import { navGroups } from "@/lib/navigation";
import { siteRoutes } from "@/lib/routes";
import { site } from "@/lib/site";
import { config, isHiddenPath, proxy } from "../proxy";
import { sourceFiles } from "./test-utils";

const learnRoute = siteRoutes.find((route) => route.path === "/learn");

describe("learn and the handbook", () => {
  it("is listed in the registry for the menu and sitemap", () => {
    expect(learnRoute?.nav).toEqual({
      group: "Resources",
      label: "Learn",
      order: 0,
    });
    expect(learnRoute?.sitemap).toBeDefined();
    expect(learnRoute?.published).toBe(learnPublic);
  });

  it("appears in the menu and footer only while published", () => {
    const resources = navGroups.find((group) => group.title === "Resources");
    const hrefs = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    if (learnPublic) {
      expect(resources?.links).toContainEqual({
        label: "Learn",
        href: "/learn",
      });
      expect(hrefs).toContain("/learn");
    } else {
      expect(resources?.links).not.toContainEqual(
        expect.objectContaining({ href: "/learn" }),
      );
      expect(hrefs).not.toContain("/learn");
      expect(hrefs.join("\n")).not.toContain("docs.sapiensfirst.org");
    }
  });

  it("is not linked from pages or config", () => {
    const files = ["app", "components", "lib", "scripts"].flatMap((dir) =>
      sourceFiles(dir),
    );
    files.push("next.config.ts", "CODE_OF_CONDUCT.md");
    const handbook = /docs\.sapiensfirst\.org|["'`]\/learn["'`]/;
    const hits = files.filter((file) => {
      if (file === "scripts/learn.test.ts" || file === "lib/routes.ts") {
        return false;
      }
      return handbook.test(readFileSync(file, "utf8"));
    });
    expect(hits).toEqual([]);
  });

  it("returns 404 for the learn path and ignores other paths", async () => {
    expect(isHiddenPath("/learn")).toBe(!learnPublic);
    expect(isHiddenPath("/learn/")).toBe(!learnPublic);
    expect(isHiddenPath("/learn/guide")).toBe(!learnPublic);
    expect(isHiddenPath("/learning")).toBe(false);
    expect(isHiddenPath("/about")).toBe(false);
    expect(config.matcher).toEqual(
      expect.arrayContaining(["/learn", "/learn/:path*"]),
    );
    if (learnPublic) return;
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

  it("lists /learn in the sitemap only while published", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${site.url}/about`);
    expect(urls.some((url) => url.includes("/learn"))).toBe(learnPublic);
  });
});
