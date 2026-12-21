import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { actionCall, pageMetadata } from "@/lib/site";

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
