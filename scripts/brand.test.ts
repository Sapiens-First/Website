import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path/posix";
import { isValidElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { metadata } from "@/app/(site)/brand/page";
import { BrandGuide } from "@/components/pages/brand";
import { SiteFooter } from "@/components/shared/site-footer";
import { navGroups, site } from "@/lib/site";
import { siteRoutes } from "@/lib/routes";
import sitemap from "@/app/sitemap";

vi.mock("next/font/google", () => ({
  Merriweather: () => ({
    variable: "font-merriweather",
    className: "font-merriweather",
  }),
}));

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
  const props = node.props as { children?: ReactNode };
  if (typeof node.type === "function") {
    try {
      text(
        (node.type as (props: { children?: ReactNode }) => ReactNode)(props),
        found,
      );
      return found;
    } catch {
      text(props.children, found);
      return found;
    }
  }
  text(props.children, found);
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

describe("brand preview", () => {
  it("is a noindex review page", () => {
    expect(metadata).toMatchObject({
      title: "Brand guidelines",
      robots: { index: false, follow: false },
      alternates: { canonical: "/brand" },
    });
  });

  it("stays out of the menu, footer and sitemap", () => {
    const route = siteRoutes.find((item) => item.path === "/brand");
    expect(route).toMatchObject({ path: "/brand", published: true });
    expect(route?.nav).toBeUndefined();
    expect(route?.sitemap).toBeUndefined();
    const links = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    expect(links).not.toContain("/brand");
    expect(hrefs(SiteFooter())).not.toContain("/brand");
    expect(sitemap().map((entry) => entry.url)).not.toContain(
      `${site.url}/brand`,
    );
  });

  it("is not linked from other pages", () => {
    const mentions = ["app", "components", "lib"]
      .flatMap((path) => sourceFiles(path))
      .filter((file) => /["'`]\/brand["'`]/.test(readFileSync(file, "utf8")));
    expect(mentions.toSorted()).toEqual([
      "app/(site)/brand/page.tsx",
      "lib/routes.ts",
    ]);
  });

  it("shows the approved marks and the open sign-offs", () => {
    const copy = text(BrandGuide()).join("\n");
    expect(copy).toContain("#CD551D");
    expect(copy).toContain(
      "actually it's @sapiensfirsthq that's i believe the source of truth but whatever that's a later decision",
    );
    expect(copy).toContain("Merriweather, Georgia, 'Times New Roman', serif.");
    expect(copy).toContain("Fight for our future.");
    expect(copy).toContain(
      "To combat this, major powers must cooperate to lead the development of safe superintelligence.",
    );
    expect(copy).toContain(
      "The words and the face are Rohan's. AI helps us edit.",
    );
    expect(copy).toContain("Parked for later");
    expect(copy).toContain("VIS-01");
    expect(copy).toContain("VOX-01");
    expect(copy).toContain("ED-01");
    expect(copy).toContain("1 email + 4 calls · about 10 minutes.");
  });
});
