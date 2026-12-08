import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  canonicalColor,
  colorLiterals,
  exitCode,
  formatReport,
  paletteFromTheme,
  parseAllowlist,
  scanBrandColors,
} from "./check-brand-colors";

function color(token: string): string {
  const value = canonicalColor(token);
  if (value === null) throw new Error(token);
  return value;
}

describe("paletteFromTheme", () => {
  it("reads hex, rgb, and oklch tokens from @theme only", () => {
    const css = `
      @theme static {
        --color-paper: #FFF;
        --color-ink: rgb(24 37 31 / 5%);
        --color-glow: oklch(70% 0.15 30deg);
      }
      @theme inline {
        --shadow: 0 0 18px color-mix(in oklch, var(--color-paper) 70%, transparent);
      }
      :root { --ember: #d8401f; --other: oklch(0.2 0.1 10); }
    `;
    const palette = paletteFromTheme(css);
    expect(palette).toEqual(
      new Set([
        color("#fff"),
        color("rgb(24 37 31 / 0.05)"),
        color("oklch(0.7 0.15 30)"),
      ]),
    );
    expect(palette.has(color("#d8401f"))).toBe(false);
    expect(palette.has(color("oklch(0.2 0.1 10)"))).toBe(false);
  });

  it("reads the live @theme palette and ignores later overrides", () => {
    const css = readFileSync(
      fileURLToPath(new URL("../app/globals.css", import.meta.url)),
      "utf8",
    );
    const palette = paletteFromTheme(css);
    expect(palette.has(color("#fffdf5"))).toBe(true);
    expect(palette.has(color("#ffffff"))).toBe(true);
    expect(palette.has(color("rgb(24 37 31 / 0.05)"))).toBe(true);
    expect(palette.has(color("#5865f2"))).toBe(true);
    expect(palette.has(color("#070707"))).toBe(false);
    expect(palette.has(color("#fff2e0"))).toBe(false);
    expect(palette.has(color("#d8401f"))).toBe(false);
  });
});

describe("colorLiterals", () => {
  it("canonicalizes hex, rgb, and oklch spellings", () => {
    expect(color("#fff")).toBe(color("#ffffff"));
    expect(color("#ffff")).toBe(color("#fff"));
    expect(color("rgb(255, 255, 255)")).toBe(color("#FFF"));
    expect(color("rgb(100% 100% 100%)")).toBe(color("#ffffff"));
    expect(color("rgb(24 37 31 / 5%)")).toBe(color("rgb(24 37 31 / 0.05)"));
    expect(color("oklch(70% 0.15 30)")).toBe(color("oklch(0.7 0.15 30deg)"));
    expect(color("#fffdf5")).not.toBe(color("rgba(255, 253, 245, 0.76)"));
  });

  it("skips identifiers, svg paint ids, and color-mix", () => {
    const found = colorLiterals(
      [
        'const id = "#declaration";',
        'const ref = "url(#fade)";',
        'const ink = "#abc";',
        'const mix = "color-mix(in oklch, var(--c) 70%, transparent)";',
        'const glow = "oklch(0.7 0.15 30 / 50%)";',
        "const curve = cubic-bezier(0.22, 1, 0.36, 1);",
      ].join("\n"),
    );
    expect(found.map((literal) => literal.source)).toEqual([
      "#abc",
      "oklch(0.7 0.15 30 / 50%)",
    ]);
    expect(found[1]?.color).toBe("oklch(0.7 0.15 30 / 0.5)");
  });
});

describe("parseAllowlist", () => {
  it("rejects a broken allowlist", () => {
    expect(() => parseAllowlist("{")).toThrow(/brand-color-allowlist/);
  });
});

describe("scanBrandColors", () => {
  it("warns on off-palette literals and stays green unless --strict", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "brand-colors-"));
    try {
      mkdirSync(path.join(dir, "app"));
      mkdirSync(path.join(dir, "components"));
      mkdirSync(path.join(dir, "scripts"));
      writeFileSync(
        path.join(dir, "app/globals.css"),
        "@theme static { --color-paper: #FFFDF5; }\n:root { color: #d8401f; }\n",
      );
      writeFileSync(
        path.join(dir, "scripts/brand-color-allowlist.json"),
        JSON.stringify({
          entries: [
            {
              path: "components/swatch.tsx",
              colors: ["#ffffff"],
              reason: "White",
            },
          ],
          knownIssues: [],
        }),
      );
      writeFileSync(
        path.join(dir, "components/swatch.tsx"),
        [
          'export const paper = "#FFFDF5";',
          'export const white = "#fff";',
          'export const id = "#declaration";',
          'export const ref = "url(#fade)";',
          'export const mix = "color-mix(in oklch, var(--color-paper) 70%, transparent)";',
          'export const stray = "#123456";',
          "",
        ].join("\n"),
      );

      const { findings } = scanBrandColors(dir);
      expect(
        findings.map((finding) => `${finding.file}:${finding.color}`),
      ).toEqual([
        `app/globals.css:${color("#d8401f")}`,
        `components/swatch.tsx:${color("#123456")}`,
      ]);
      const report = formatReport(findings);
      expect(report).toContain("::warning file=components/swatch.tsx");
      expect(report).toContain(
        "2 warning(s): 0 known issue(s), 2 other off-palette color(s).",
      );
      expect(exitCode(findings.length, false)).toBe(0);
      expect(exitCode(findings.length, true)).toBe(1);
      expect(exitCode(0, true)).toBe(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
