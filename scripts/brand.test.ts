import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path/posix";
import { isValidElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { metadata } from "@/app/(site)/brand/page";
import { metadata as referenceMetadata } from "@/app/(site)/brand/reference/page";
import { BrandGuide } from "@/components/pages/brand";
import { BrandReference } from "@/components/pages/brand-reference";
import { SiteFooter } from "@/components/shared/site-footer";
import { navGroups } from "@/lib/site";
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

function copyOf(node: ReactNode) {
  return text(node).join("\n");
}

describe("brand guide", () => {
  const guide = copyOf(BrandGuide());
  const reference = copyOf(BrandReference());

  it("is a noindex page, with a noindex reference", () => {
    expect(metadata).toMatchObject({
      title: "Brand guidelines",
      robots: { index: false, follow: false },
      alternates: { canonical: "/brand" },
    });
    expect(referenceMetadata).toMatchObject({
      title: "Brand reference",
      robots: { index: false, follow: false },
      alternates: { canonical: "/brand/reference" },
    });
  });

  it("stays out of the menu, footer and sitemap", () => {
    for (const path of ["/brand", "/brand/reference"]) {
      const route = siteRoutes.find((item) => item.path === path);
      expect(route).toMatchObject({ path, published: true });
      expect(route?.nav).toBeUndefined();
      expect(route?.sitemap).toBeUndefined();
    }
    const links = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    expect(links).not.toContain("/brand");
    expect(links).not.toContain("/brand/reference");
    const footer = hrefs(SiteFooter());
    expect(footer).not.toContain("/brand");
    expect(footer).not.toContain("/brand/reference");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls.some((url) => url.includes("/brand"))).toBe(false);
  });

  it("is not linked from other pages", () => {
    const mentions = ["app", "components", "lib"]
      .flatMap((path) => sourceFiles(path))
      .filter((file) => /["'`]\/brand["'`]/.test(readFileSync(file, "utf8")));
    expect(mentions.toSorted()).toEqual([
      "app/(site)/brand/page.tsx",
      "components/pages/brand-reference.tsx",
      "lib/routes.ts",
    ]);
    expect(hrefs(BrandGuide())).toContain("/brand/reference");
  });

  it("stands alone in five sections", () => {
    const headings = [
      "Brand in 60 seconds",
      "Look",
      "Sound",
      "Make something",
      "Downloads and AI prompts",
    ];
    let at = -1;
    for (const heading of headings) {
      const next = guide.indexOf(heading, at + 1);
      expect(next).toBeGreaterThan(at);
      at = next;
    }
    expect(guide).toContain("Public-facing");
    expect(guide).toContain("Pretty simple, with more metrics and impact.");
    expect(guide).toContain("This guide and internal docs.");
    expect(guide).toContain("Make an Instagram post");
    expect(guide).toContain("1080×1080");
    expect(guide).toContain("Five questions before you publish");
    expect(guide).not.toContain("VIS-01");
    expect(guide).not.toContain("VOX-01");
    expect(guide).not.toContain("ED-01");
    expect(guide).not.toContain("memo-lint");
    expect(guide).not.toContain("ffmpeg");
    expect(guide).not.toContain("#F8F3EB");
    expect(guide).not.toContain("sapiensfirsthq");
    expect(guide).not.toContain(
      "actually it's @sapiensfirsthq that's i believe the source of truth but whatever that's a later decision",
    );
  });

  it("keeps generated images unresolved", () => {
    expect(guide).not.toContain("Candid documentary photo");
    expect(guide).not.toContain(
      "real, diverse, everyday people acting together",
    );
    expect(guide).toContain("realistic people");
    expect(guide).toContain("abstract images only");
    expect(guide).toContain("Neither is signed off");
    expect(guide).toContain("Do not treat either as the rule");
    expect(guide).not.toContain("Use abstract images only");
  });

  it("does not choose a motion ceiling", () => {
    expect(guide).toContain("caps a move at 250ms");
    expect(guide).toContain("entrance up to 400ms");
    expect(guide).toContain("does not choose between 250ms and 400ms");
    expect(guide).not.toContain("Motion only answers the user, in 150–250ms");
  });

  it("keeps the doc title ink and the section headings red", () => {
    expect(guide).toContain("the title is ink");
    expect(guide).toContain("Section headings are red");
    expect(guide).toContain("Red is not the title");
    expect(guide).toContain("never the title");
    expect(guide).not.toContain("H1 in docs");
    expect(guide).not.toContain("H1 in Docs");
  });

  it("marks the serial comma and the disclosure line as open", () => {
    expect(guide).toContain(
      "Leaving the serial comma out of new copy is a proposal, not a rule.",
    );
    expect(guide).not.toContain("No serial comma in new copy");
    expect(guide).toContain("This sentence is not a required line:");
    expect(guide).toContain(
      "The words and the face are Rohan's. AI helps us edit.",
    );
  });

  it("does not model the doom line it tells people to avoid", () => {
    expect(guide).toContain("too late");
    expect(guide).not.toContain("is too late");
    expect(guide).not.toContain(
      "Waiting until that loop is out of human hands",
    );
    expect(guide).toContain("Fight for our future.");
  });

  it("moves codes, retired colors, memo-lint and ffmpeg to the reference", () => {
    expect(reference).toContain("VIS-01");
    expect(reference).toContain("VOX-01");
    expect(reference).toContain("ED-01");
    expect(reference).toContain("#F8F3EB");
    expect(reference).toContain("#E1561F");
    expect(reference).toContain("memo-lint");
    expect(reference).toContain("ffmpeg");
    expect(reference).not.toContain("Candid documentary photo");
    expect(reference).not.toContain("sapiensfirsthq");
    expect(reference).toContain("The document title is 22pt bold ink");
    expect(reference).toContain("Red is not the title");
  });
});
