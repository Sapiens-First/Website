import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { isValidElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import About from "@/app/(site)/about/page";
import Campaigns from "@/app/(site)/campaigns/page";
import Policy, { metadata as policyMetadata } from "@/app/(site)/_policy/page";
import sitemap from "@/app/sitemap";
import { SiteFooter } from "@/components/shared/site-footer";
import { navGroups, policyPublished, site } from "@/lib/site";

function text(node: ReactNode, found: string[] = []): string[] {
  if (typeof node === "string" || typeof node === "number") {
    found.push(String(node));
    return found;
  }
  if (Array.isArray(node)) {
    for (const child of node) text(child, found);
    return found;
  }
  if (!isValidElement(node)) return found;
  const props = node.props as Record<string, unknown>;
  for (const value of Object.values(props)) text(value as ReactNode, found);
  return found;
}

function hrefs(node: ReactNode, found: string[] = []): string[] {
  if (Array.isArray(node)) {
    for (const child of node) hrefs(child, found);
    return found;
  }
  if (!isValidElement(node)) return found;
  const props = node.props as Record<string, unknown>;
  if (typeof props.href === "string") found.push(props.href);
  for (const value of Object.values(props)) hrefs(value as ReactNode, found);
  return found;
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe("policy page", () => {
  it("stays out of the public routes", () => {
    expect(policyPublished).toBe(false);
    expect(existsSync("app/(site)/policy/page.tsx")).toBe(false);
    expect(existsSync("app/(site)/_policy/page.tsx")).toBe(true);
  });

  it("keeps the page ready to edit and publish", () => {
    expect(policyMetadata).toMatchObject({
      title: "Policy",
      alternates: { canonical: "/policy" },
    });
    expect(text(Policy())).toContain("A People's Agenda");
    expect(readFileSync("app/(site)/_policy/page.tsx", "utf8")).toContain(
      "Protect Humanity",
    );
  });

  it("leaves Policy out of the menu, footer and sitemap", () => {
    const links = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    expect(links).not.toContain("/policy");
    expect(hrefs(SiteFooter())).not.toContain("/policy");
    expect(sitemap().map((entry) => entry.url)).not.toContain(
      `${site.url}/policy`,
    );
  });

  it("does not link to Policy from other pages", () => {
    expect(hrefs(About())).not.toContain("/policy");
    const campaign = Campaigns();
    expect(hrefs(campaign)).not.toContain("/policy");
    const campaignText = text(campaign).join("");
    expect(campaignText).toContain("our policies. They");
    expect(campaignText).not.toContain("policies .");
    const mentions = ["app", "components", "lib", "proxy.ts", "next.config.ts"]
      .flatMap((path) =>
        statSync(path).isDirectory() ? sourceFiles(path) : [path],
      )
      .filter((file) => /["'`]\/policy["'`]/.test(readFileSync(file, "utf8")));
    expect(mentions.toSorted()).toEqual([
      "app/(site)/_policy/page.tsx",
      "app/(site)/about/page.tsx",
      "app/(site)/campaigns/page.tsx",
      "app/sitemap.ts",
      "lib/site.ts",
    ]);
    for (const file of mentions) {
      if (file === "app/(site)/_policy/page.tsx") continue;
      expect(readFileSync(file, "utf8")).toContain("policyPublished");
    }
  });
});
