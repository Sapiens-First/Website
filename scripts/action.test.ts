import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

function colors(css: string) {
  return new Map(
    [...css.matchAll(/(--color-[\w-]+):\s*([^;]+);/g)].map(
      ([, name, value]) => [name, value.trim().toLowerCase()],
    ),
  );
}

const theme = colors(read("app/globals.css").split("[data-theme")[0]);
const styles = read("public/action/assets/css/style.css");
const [root, rules] = styles.split(/^}$/m);

describe("special session styles", () => {
  it("uses the Sapiens First color tokens with the same values", () => {
    const action = colors(root);
    expect(action.size).toBeGreaterThan(0);
    for (const [name, value] of action) {
      expect(theme.get(name), name).toBe(value);
    }
  });

  it("sets colors only through tokens", () => {
    expect(rules.match(/#[0-9a-f]{3,8}\b|rgba?\(/gi)).toBeNull();
  });

  it("loads the Sapiens First fonts on every page", () => {
    for (const page of ["index", "more-info", "take-action", "call-newsom"]) {
      const html = read(`public/action/${page}.html`);
      expect(html, page).toContain("family=Barlow+Condensed");
      expect(html, page).toContain("family=DM+Sans");
      expect(html, page).toContain('href="/action/assets/css/style.css"');
    }
  });
});
