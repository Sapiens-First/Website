import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { metadata as agentsMetadata } from "@/app/(site)/brand/agents/page";
import { metadata } from "@/app/(site)/brand/page";
import { GET } from "@/app/brand/agents.md/route";
import { GET as getSkill } from "@/app/brand/SKILL.md/route";
import sitemap from "@/app/sitemap";
import { BrandGuide } from "@/components/pages/brand";
import {
  layoutHeadline,
  parseHeadline,
} from "@/components/pages/brand-headline";
import { photos } from "@/components/pages/brand-photos";
import { BrandAgents } from "@/components/pages/brand-agents";
import { SiteFooter } from "@/components/shared/site-footer";
import {
  agentSections,
  brandMarkdown,
  brandSkill,
  checks,
  coreColors,
  feelings,
  formats,
  moods,
  openDecisions,
  phrases,
  prompts,
  registers,
  skillName,
  supportingColors,
  victories,
  workingColors,
} from "@/lib/brand";
import {
  colorRoles,
  contrast,
  editions,
  flameOrange,
  fromHsv,
  lookSearch,
  lookVars,
  palettes,
  parseLook,
  surprise,
  toHsv,
  version,
  type Colors,
} from "@/lib/brand-options";
import { siteRoutes } from "@/lib/routes";
import { navGroups } from "@/lib/site";
import nextConfig from "@/next.config";
import { sourceFiles } from "./test-utils";

const { font } = vi.hoisted(() => ({
  font: (variable: string) => () => ({ variable, className: variable }),
}));

vi.mock("next/font/google", () => ({
  Londrina_Solid: font("font-londrina-solid"),
}));

vi.mock("next/font/local", () => ({ default: font("font-sapiens-stencil") }));

vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => createElement("img", { alt }),
}));

const paths = ["/brand", "/brand/agents"];
const guide = renderToStaticMarkup(createElement(BrandGuide));
const agents = renderToStaticMarkup(createElement(BrandAgents));
const markdown = brandMarkdown();

const escaped = (text: string) =>
  renderToStaticMarkup(createElement("i", null, text)).slice(3, -4);

describe("brand guide", () => {
  it("keeps both pages out of search, menus and the sitemap", () => {
    expect(metadata).toMatchObject({
      title: "Brand guidelines",
      robots: { index: false, follow: false },
      alternates: { canonical: "/brand" },
    });
    expect(agentsMetadata).toMatchObject({
      robots: { index: false, follow: false },
      alternates: { canonical: "/brand/agents" },
    });
    const links = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    const footer = renderToStaticMarkup(createElement(SiteFooter));
    for (const path of paths) {
      const route = siteRoutes.find((item) => item.path === path);
      expect(route).toMatchObject({ path, published: true });
      expect(route?.nav).toBeUndefined();
      expect(route?.sitemap).toBeUndefined();
      expect(links).not.toContain(path);
      expect(footer).not.toContain(`href="${path}"`);
    }
    expect(sitemap().some((entry) => entry.url.includes("/brand"))).toBe(false);
  });

  it("is not linked from other pages", () => {
    const mentions = ["app", "components", "lib"]
      .flatMap((path) => sourceFiles(path))
      .filter((file) => /["'`]\/brand["'`]/.test(readFileSync(file, "utf8")));
    expect(mentions.toSorted()).toEqual([
      "app/(site)/brand/page.tsx",
      "components/pages/brand-agents.tsx",
      "lib/routes.ts",
    ]);
  });

  it("gives every contents link one matching section", () => {
    const ids = [...guide.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    const anchors = [...guide.matchAll(/href="#([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(anchors.length).toBeGreaterThan(20);
    for (const anchor of anchors) expect(ids).toContain(anchor);
    expect(guide.match(/<h1/g)).toHaveLength(1);
  });

  it("shows every color, mood, register, format and check", () => {
    for (const { name } of palettes) expect(guide).toContain(name);
    for (const { name, job } of colorRoles) {
      expect(guide).toContain(name);
      expect(markdown).toContain(job);
    }
    for (const mood of moods) {
      expect(guide).toContain(`id="${mood.id}"`);
      expect(markdown).toContain(mood.use);
    }
    for (const register of registers)
      expect(guide).toContain(escaped(register.sample));
    for (const format of formats) {
      expect(guide).toContain(`id="${format.id}"`);
      for (const rule of format.rules) {
        expect(markdown).toContain(rule);
        expect(guide).not.toContain(escaped(rule));
      }
    }
    for (const check of checks) expect(guide).toContain(escaped(check.title));
  });

  it("opens with a slideshow of the suggested version", () => {
    expect(version).toBe("v2027-01-01");
    expect(guide).toContain(version);
    const slides = guide.match(/aria-label="\d+ of \d+: /g) ?? [];
    expect(slides.length).toBeGreaterThan(7);
    expect(slides.length).toBeLessThan(13);
    expect(guide.indexOf('id="slideshow"')).toBeLessThan(
      guide.indexOf('id="glance"'),
    );
    expect(guide).toContain("pro-human");
    expect(guide).toContain("put humans");
    for (const phrase of phrases)
      expect(markdown).toContain(phrase.replaceAll("|", ""));
  });

  it("belongs to whoever picks it up", () => {
    expect(guide).toContain("https://github.com/Sapiens-First/Website");
    for (const text of [guide, agents, markdown])
      expect(text).not.toMatch(/ask Rohan|until Rohan|Rohan says/i);
  });

  it("names a source for what it says about license plate cameras", () => {
    expect(guide).toContain("https://www.eff.org/node/112623");
  });

  it("credits every photo", () => {
    expect(guide).toContain("not Sapiens First members");
    for (const photo of Object.values(photos)) {
      expect(guide).toContain(escaped(photo.credit));
      expect(guide).toContain(escaped(photo.scene));
      expect(photo.source).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
      );
      expect(photo.alt).not.toBe("");
    }
  });

  it("opens every picture on the page full screen", () => {
    expect(guide).not.toContain(">undefined<");
    const captions = guide.match(/<figcaption/g)?.length ?? 0;
    const openers = new Set(
      [...guide.matchAll(/aria-label="Open ([^"]+) full screen"/g)].map(
        (match) => match[1],
      ),
    );
    expect(openers.size).toBe(captions);
    expect(captions).toBeGreaterThan(45);
  });

  it("links a source for every past win it claims", () => {
    for (const { year, source, link } of victories) {
      expect(guide).toContain(`href="${link}"`);
      expect(guide).toContain(source);
      expect(markdown).toContain(`| ${year}, `);
      expect(markdown).toContain(link);
    }
    for (const { name, how } of feelings) {
      expect(markdown).toContain(name);
      expect(markdown).toContain(how);
      expect(guide).not.toContain(escaped(how));
    }
    expect(guide).not.toContain("$100 million");
  });

  it("keeps agent detail off the page for people", () => {
    for (const detail of ["VIS-01", "VOX-01", "ED-01", "memo-lint", "ffmpeg"]) {
      expect(guide).not.toContain(detail);
      expect(markdown).toContain(detail);
    }
    expect(guide).toContain('href="/brand/agents"');
  });
});

describe("brand instructions for agents", () => {
  it("serves the same sections as a page and as Markdown", async () => {
    const response = GET();
    expect(response.headers.get("Content-Type")).toContain("text/markdown");
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    expect(await response.text()).toBe(markdown);
    for (const section of agentSections) {
      expect(agents).toContain(`id="${section.id}"`);
      expect(markdown).toContain(`## ${section.title}`);
    }
    for (const prompt of prompts) {
      expect(agents).toContain(escaped(prompt.body));
      expect(markdown).toContain(prompt.body);
    }
  });

  it("serves the skill and keeps the copy in the repository current", async () => {
    const response = getSkill();
    expect(response.headers.get("Content-Disposition")).toContain("SKILL.md");
    const skill = await response.text();
    expect(skill).toBe(brandSkill());
    expect(skill).toMatch(
      /^---\nname: sapiens-first-brand\ndescription: .+\n---\n/,
    );
    expect(agents).toContain('href="/brand/SKILL.md"');
    await expect(skill).toMatchFileSnapshot(
      `../.claude/skills/${skillName}/SKILL.md`,
    );
  });

  it("writes tables with the same number of cells in every row", () => {
    for (const section of agentSections)
      for (const block of section.blocks)
        if (block.kind === "table")
          for (const row of block.rows)
            expect(row, section.title).toHaveLength(block.head.length);
  });

  it("matches the color tokens the site uses", () => {
    const css = readFileSync("app/globals.css", "utf8").toLowerCase();
    for (const color of [...coreColors, ...supportingColors, ...workingColors])
      if (color.name !== "Flame")
        expect(css).toContain(
          `--color-${color.token}: ${color.hex.toLowerCase()};`,
        );
  });

  it("leaves open decisions open", () => {
    expect(openDecisions.map((decision) => decision.name)).toEqual([
      "Generated images",
      "Animation length",
      "Serial comma",
      "AI disclosure line",
    ]);
    expect(markdown).toContain("Neither is signed off");
    expect(markdown).toContain("do not ship a generated image");
  });

  it("sends the old reference address to the agent page", async () => {
    expect(await nextConfig.redirects?.()).toContainEqual({
      source: "/brand/reference",
      destination: "/brand/agents",
      permanent: false,
    });
  });
});

const sequence = (start: number) => {
  let seed = start;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
};

describe("brand versions and colors", () => {
  it("reads the version and the colors from the address", () => {
    expect(parseLook("")).toEqual({
      edition: "new",
      colors: palettes[0].colors,
    });
    expect(parseLook("?v=old")).toEqual({
      edition: "old",
      colors: editions.old.colors,
    });
    for (const search of ["?colors=FF0000", "?colors=red-red-red-red-red-red"])
      expect(parseLook(search).colors).toEqual(palettes[0].colors);
    for (const { colors } of palettes)
      for (const edition of ["new", "old"] as const)
        expect(parseLook(lookSearch({ edition, colors }))).toEqual({
          edition,
          colors,
        });
    expect(lookSearch(parseLook(""))).toBe("");
  });

  it("turns a color into wheel values and back", () => {
    for (const { colors } of palettes)
      for (const color of Object.values(colors))
        expect(fromHsv(toHsv(color))).toBe(color);
    expect(fromHsv([0, 1, 1])).toBe("#FF0000");
    expect(fromHsv([120, 1, 1])).toBe("#00FF00");
    expect(fromHsv([240, 1, 1])).toBe("#0000FF");
  });

  it("keeps text readable on whatever colors someone picks", () => {
    const random = sequence(20270101);
    const looks: readonly Colors[] = [
      ...palettes.map(({ colors }) => colors),
      ...Array.from({ length: 200 }, () => surprise(random)),
    ];
    for (const colors of looks) {
      const vars = lookVars({ edition: "new", colors });
      for (const name of [
        ...colorRoles.map(({ id }) => id).filter((id) => id !== "logo"),
        "pale",
        "slab",
      ])
        expect(
          contrast(`${vars[`--${name}`]}`, `${vars[`--on-${name}`]}`),
          `${name} ${vars[`--${name}`]}`,
        ).toBeGreaterThan(4.4);
      expect(contrast(colors.paper, `${vars["--emphasis"]}`)).toBeGreaterThan(
        4.4,
      );
    }
  });

  it("colors the logo, and uses the text color where it would disappear", () => {
    const vars = lookVars(parseLook(""));
    expect(vars["--flame-on-lead"]).toBe(flameOrange);
    expect(vars["--flame-on-fight"]).toBe(vars["--on-fight"]);
    const picked = parseLook(
      "?colors=FAFF1C-FF6FE1-FF1A0C-2199A3-000000-FFF6EA-000000",
    );
    expect(picked.colors.logo).toBe("#000000");
    expect(lookVars(picked)["--flame-on-lead"]).toBe("#000000");
    expect(lookVars(picked)["--flame-on-dark"]).toBe("#FFFFFF");
    const blue = lookVars(
      parseLook("?colors=FAFF1C-FF6FE1-FF1A0C-2199A3-000000-FFF6EA-577DCD"),
    );
    expect(blue["--flame-on-highlight"]).toBe("#577DCD");
  });

  it("still reads links from before the logo had a color", () => {
    expect(
      parseLook("?colors=00FF00-FF6FE1-FF1A0C-2199A3-000000-FFF6EA").colors,
    ).toMatchObject({ lead: "#00FF00", logo: flameOrange });
  });

  it("tells agents the suggested version and every palette", () => {
    expect(markdown).toContain(`Use ${version} for new posters`);
    expect(markdown).toContain("The colors are not final");
    for (const { font } of Object.values(editions))
      expect(markdown).toContain(font);
    for (const { name, colors } of palettes) {
      expect(markdown).toContain(`| ${name} |`);
      for (const color of Object.values(colors))
        expect(markdown).toContain(color);
    }
  });

  it("reads marks and forced breaks in a headline", () => {
    expect(
      parseHeadline("We |are [not yours]").map((word) => [
        word.text,
        word.mark,
        word.starts,
      ]),
    ).toEqual([
      ["We", false, false],
      ["are", false, true],
      ["not", true, false],
      ["yours", true, false],
    ]);
  });

  it("fills the room with a headline and never spills out of it", () => {
    const room = { space: 0.2, cap: 0.72, width: 800, height: 500 };
    for (const build of ["even", "wall"] as const)
      for (const text of ["Freeze", "We are not your [test subjects]"]) {
        const words = parseHeadline(text);
        const widths = words.map((word) => word.text.length * 0.5);
        const { lines, height } = layoutHeadline({
          ...room,
          words,
          widths,
          build,
        });
        expect(lines.flatMap((line) => line.words)).toEqual(words);
        expect(height).toBeLessThanOrEqual(room.height + 0.01);
        const wide = lines.map(
          (line) =>
            line.size *
            (line.words.reduce((sum, word) => sum + word.text.length / 2, 0) +
              room.space * (line.words.length - 1)),
        );
        expect(Math.max(...wide)).toBeLessThanOrEqual(room.width + 0.01);
        expect(
          Math.max(height / room.height, Math.max(...wide) / room.width),
        ).toBeGreaterThan(0.85);
      }
  });

  it("breaks a headline only where it is told to", () => {
    const words = parseHeadline("Our town. |Our power. |Our call.");
    const { lines } = layoutHeadline({
      words,
      widths: words.map((word) => word.text.length * 0.5),
      space: 0.2,
      cap: 0.72,
      width: 300,
      height: 900,
      build: "even",
    });
    expect(
      lines.map((line) => line.words.map((word) => word.text).join(" ")),
    ).toEqual(["Our town.", "Our power.", "Our call."]);
  });
});
