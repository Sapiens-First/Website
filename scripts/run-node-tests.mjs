/**
 * Run every *.test.ts file that imports node:test.
 *
 * Node 24 strips TypeScript types. lib/atlas/test-register.mjs resolves
 * extensionless relative imports to .ts for this process only. next build
 * does not load that hook.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const SKIP = new Set([
  "node_modules",
  ".next",
  ".git",
  "out",
  "build",
  "coverage",
]);

function collect(dir, found) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) collect(full, found);
    else if (name.endsWith(".test.ts")) found.push(full);
  }
  return found;
}

const root = process.cwd();
const files = collect(root, [])
  .filter((file) => readFileSync(file, "utf8").includes("node:test"))
  .map((file) => path.relative(root, file).split(path.sep).join("/"))
  .sort();

if (files.length === 0) {
  console.error("No *.test.ts file imports node:test.");
  process.exit(1);
}

const result = spawnSync(
  process.execPath,
  [
    "--experimental-strip-types",
    "--import",
    "./lib/atlas/test-register.mjs",
    "--test",
    ...files,
  ],
  { stdio: "inherit" },
);

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
