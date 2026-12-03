import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const repoRoot = path.resolve(import.meta.dirname, "..");
const script = path.join(repoRoot, "scripts/check-brand-colors.mjs");

const MAIN_REPORT = `KNOWN ISSUES
::warning file=app/(public)/circle/page.tsx,line=184,col=59,title=KNOWN ISSUE::#777777 (written as #777) is off-palette and left unchanged. Circle page gray.
::warning file=app/(public)/circle/page.tsx,line=187,col=47,title=KNOWN ISSUE::#777777 (written as #777) is off-palette and left unchanged. Circle page gray.
::warning file=lib/atlas/circles.ts,line=108,col=32,title=KNOWN ISSUE::#c99a00 is off-palette and left unchanged. Atlas anchor stroke.
3 known issue(s), 0 other off-palette hex color(s).
`;

function run(args, cwd = repoRoot) {
  return spawnSync(process.execPath, [script, ...args], {
    cwd,
    encoding: "utf8",
  });
}

test("main tree warns on exactly the three known off-palette hex colors", () => {
  const result = run([]);
  assert.equal(result.status, 0);
  assert.equal(result.stderr, "");
  assert.equal(result.stdout, MAIN_REPORT);
});

test("an added off-palette hex warns and the process still exits 0", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "brand-colors-"));
  fs.mkdirSync(path.join(dir, "docs"));
  fs.mkdirSync(path.join(dir, "scripts"));
  fs.mkdirSync(path.join(dir, "sample"));
  fs.writeFileSync(path.join(dir, "docs/brand-colors.md"), "Paper #FFFDF5\n");
  fs.writeFileSync(
    path.join(dir, "scripts/brand-color-allowlist.json"),
    JSON.stringify({
      entries: [
        {
          path: "sample/swatch.ts",
          colors: ["#ffffff", "#000000"],
          reason: "White and black",
        },
      ],
      knownIssues: [],
    }),
  );
  fs.writeFileSync(
    path.join(dir, "sample/swatch.ts"),
    [
      'export const paper = "#FFFDF5";',
      'export const white = "#fff";',
      'export const black = "#000";',
      'export const id = "#declaration";',
      'export const channels = "rgba(18, 52, 86, 0.4)";',
      'export const mix = "color-mix(in srgb, red 40%, blue)";',
      'export const stray = "#123456";',
      "",
    ].join("\n"),
  );

  const result = run(["--root", dir]);
  assert.equal(result.status, 0, result.stderr);
  const warnings = result.stdout
    .split("\n")
    .filter((line) => line.startsWith("::warning"));
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /file=sample\/swatch\.ts,/);
  assert.match(warnings[0], /title=Off-palette hex::#123456 is off-palette\./);
  assert.match(
    result.stdout,
    /0 known issue\(s\), 1 other off-palette hex color\(s\)\./,
  );
  assert.doesNotMatch(result.stdout, /KNOWN ISSUES/);
});

test("a broken allowlist exits 1", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "brand-colors-bad-"));
  fs.mkdirSync(path.join(dir, "docs"));
  fs.mkdirSync(path.join(dir, "scripts"));
  fs.writeFileSync(path.join(dir, "docs/brand-colors.md"), "#FFFDF5\n");
  fs.writeFileSync(path.join(dir, "scripts/brand-color-allowlist.json"), "{");
  const result = run(["--root", dir]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /brand-color-allowlist/);
});
