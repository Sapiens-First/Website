import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  contentSecurityPolicy,
  discordCommunity,
  localChapters,
} from "@/lib/site";

describe("local chapters", () => {
  it("lists Sacramento, the Bay Area, and Los Angeles from north to south", () => {
    expect(localChapters.map((chapter) => chapter.name)).toEqual([
      "Sacramento",
      "Bay Area",
      "Los Angeles",
    ]);
    const [sacramento, bayArea, losAngeles] = localChapters;
    expect(sacramento.y).toBeLessThan(bayArea.y);
    expect(bayArea.y).toBeLessThan(losAngeles.y);
    expect(bayArea.x).toBeLessThan(sacramento.x);
    expect(losAngeles.y).toBeGreaterThan(70);
  });

  it("sends join actions through the site’s Discord door", () => {
    expect(discordCommunity).toEqual({
      href: "/join",
      label: "Join on Discord",
    });
  });
});

describe("groups page", () => {
  it("drops the Padlet embed", () => {
    const page = readFileSync("app/(site)/groups/page.tsx", "utf8");
    const map = readFileSync("components/pages/chapter-map.tsx", "utf8");
    expect(`${page}\n${map}`).not.toMatch(/padlet|iframe/i);
    expect(page).toContain("localChapters");
    expect(page).toContain("discordCommunity");
    expect(contentSecurityPolicy("'self'")).not.toContain("padlet");
  });
});
