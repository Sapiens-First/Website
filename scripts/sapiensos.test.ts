import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { navGroups } from "@/lib/navigation";
import { visitTree } from "./test-utils";

const removedApp = /sapiens[\s_-]?os/i;

describe("removed learning app", () => {
  it("is absent from the menu", () => {
    const hrefs = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    expect(hrefs).not.toContain("/app");
    expect(
      navGroups
        .flatMap((group) => group.links.map((link) => link.label))
        .join("\n"),
    ).not.toMatch(removedApp);
  });

  it("is absent from pages, copy, sitemap and downloads", () => {
    expect(sitemap().map((entry) => new URL(entry.url).pathname)).not.toContain(
      "/app",
    );

    const hits: string[] = [];
    const visit = (dir: string) => {
      visitTree(dir, (path, name, isDirectory) => {
        if (removedApp.test(name)) hits.push(path);
        if (isDirectory) return;
        if (!/\.(tsx?|jsx?|md|json|css|svg|html|txt|xml)$/.test(name)) {
          return;
        }
        if (removedApp.test(readFileSync(path, "utf8"))) hits.push(path);
      });
    };
    for (const root of ["app", "components", "lib", "docs", "public"]) {
      visit(root);
    }
    expect(hits).toEqual([]);
  });
});
