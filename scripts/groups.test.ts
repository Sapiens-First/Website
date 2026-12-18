import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  contentSecurityPolicy,
  discordCommunity,
  localChapters,
} from "@/lib/site";

describe("local chapters", () => {
  it("pins Sacramento, the Bay Area, and Los Angeles inside California on the US map", () => {
    expect(localChapters.map((chapter) => chapter.name)).toEqual([
      "Sacramento",
      "Bay Area",
      "Los Angeles",
    ]);
    const [sacramento, bayArea, losAngeles] = localChapters;
    expect(sacramento.y).toBeLessThan(bayArea.y);
    expect(bayArea.y).toBeLessThan(losAngeles.y);
    expect(bayArea.x).toBeLessThan(sacramento.x);
    for (const chapter of localChapters) {
      expect(chapter.x).toBeLessThan(15);
      expect(chapter.y).toBeGreaterThan(25);
      expect(chapter.y).toBeLessThan(70);
    }
  });

  it("sends join actions through the site’s Discord door", () => {
    expect(discordCommunity).toEqual({ href: "/join" });
  });
});

describe("groups page", () => {
  const page = readFileSync("app/(site)/groups/page.tsx", "utf8");
  const map = readFileSync("components/pages/chapter-map.tsx", "utf8");
  const css = readFileSync("components/pages/chapter-map.module.css", "utf8");

  it("drops the Padlet embed", () => {
    expect(`${page}\n${map}`).not.toMatch(/padlet|iframe/i);
    expect(map).toContain("localChapters");
    expect(page).toContain("discordCommunity");
    expect(contentSecurityPolicy("'self'")).not.toContain("padlet");
  });

  it("shows the whole country and invites people to make a chapter", () => {
    expect(css).toContain("/assets/usa.svg");
    expect(page).not.toContain("localChapters.map");
    expect(page).toContain("Make a chapter");
  });
});
