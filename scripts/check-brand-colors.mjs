/**
 * Warn-only check for hex colors outside the brand palette.
 *
 * The palette is every hex value in docs/brand-colors.md. That is the
 * Palette C table plus the four colors in the paragraph under it.
 * Comparison ignores case. #fff and #ffffff are the same color, and the
 * same expansion applies to every 3-digit hex. A match that continues into
 * an identifier is ignored, so #declaration is not read as #dec.
 *
 * rgba() and color-mix() are not covered. A color written only with those
 * functions, and no hex literal, is invisible to this scan. A hex literal
 * nested inside color-mix() is still reported.
 *
 * scripts/brand-color-allowlist.json lists expected exceptions by file or
 * glob, each with a reason. knownIssues are still reported. They are labeled
 * KNOWN ISSUE and the source colors are left unchanged.
 *
 * The process exits 0 after a finished scan, including when it finds
 * off-palette colors. Findings are GitHub Actions ::warning annotations.
 * A missing palette file or a broken allowlist exits 1.
 *
 * Reproduce the fixture: node --test scripts/check-brand-colors.test.mjs
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "out",
  "build",
  "coverage",
]);

const ENTRY_KEYS = ["path", "reason", "colors"];
const KNOWN_KEYS = ["path", "color", "reason"];
const ROOT_KEYS = ["description", "entries", "knownIssues"];

function hexPattern() {
  return /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9A-Za-z_])/g;
}

function hexToken(token) {
  return /^#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})$/.test(
    token,
  );
}

export function canonicalHex(token) {
  const body = token.slice(1).toLowerCase();
  const expanded =
    body.length === 3 || body.length === 4
      ? [...body].map((char) => char + char).join("")
      : body;
  return `#${expanded}`;
}

function globToRegExp(glob) {
  let source = "";
  let index = 0;
  while (index < glob.length) {
    if (glob.startsWith("**/", index)) {
      source += "(?:.*/)?";
      index += 3;
      continue;
    }
    if (glob.startsWith("**", index)) {
      source += ".*";
      index += 2;
      continue;
    }
    if (glob[index] === "*") {
      source += "[^/]*";
      index += 1;
      continue;
    }
    const char = glob[index];
    source += /[\\^$+?.()|[\]{}]/.test(char) ? `\\${char}` : char;
    index += 1;
  }
  return new RegExp(`^${source}$`);
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertKeys(value, allowed, label) {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      throw new Error(`${label} has unknown key ${key}.`);
    }
  }
}

function readPath(value, label) {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${label} path must be a non-empty string.`);
  }
  if (value.startsWith("/") || value.split("/").includes("..")) {
    throw new Error(`${label} path must be repo-relative: ${value}`);
  }
  return value;
}

function readReason(value, label) {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${label} reason must be a non-empty string.`);
  }
  return value;
}

function readColors(value, label) {
  if (value === undefined) return null;
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(
      `${label} colors must be a non-empty array. Omit colors to allow every off-palette hex in the matched files.`,
    );
  }
  const colors = new Set();
  for (const color of value) {
    if (typeof color !== "string" || !hexToken(color)) {
      throw new Error(`${label} has a color that is not a hex value.`);
    }
    colors.add(canonicalHex(color));
  }
  return colors;
}

function parseAllowlist(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`scripts/brand-color-allowlist.json: ${message}`);
  }
  if (!isRecord(raw)) throw new Error("Allowlist must be a JSON object.");
  assertKeys(raw, ROOT_KEYS, "Allowlist");
  if (raw.description !== undefined && typeof raw.description !== "string") {
    throw new Error("Allowlist description must be a string.");
  }
  if (!Array.isArray(raw.entries)) {
    throw new Error("Allowlist entries must be an array.");
  }
  if (!Array.isArray(raw.knownIssues)) {
    throw new Error("Allowlist knownIssues must be an array.");
  }

  const entries = raw.entries.map((entry, index) => {
    const label = `Allowlist entries[${index}]`;
    if (!isRecord(entry)) throw new Error(`${label} must be an object.`);
    assertKeys(entry, ENTRY_KEYS, label);
    return {
      path: readPath(entry.path, label),
      reason: readReason(entry.reason, label),
      colors: readColors(entry.colors, label),
      re: globToRegExp(readPath(entry.path, label)),
    };
  });

  const knownIssues = raw.knownIssues.map((issue, index) => {
    const label = `Allowlist knownIssues[${index}]`;
    if (!isRecord(issue)) throw new Error(`${label} must be an object.`);
    assertKeys(issue, KNOWN_KEYS, label);
    if (typeof issue.color !== "string" || !hexToken(issue.color)) {
      throw new Error(`${label} color must be a hex value.`);
    }
    return {
      path: readPath(issue.path, label),
      color: canonicalHex(issue.color),
      reason: readReason(issue.reason, label),
    };
  });

  return { entries, knownIssues };
}

function loadPalette(markdown) {
  const colors = new Set();
  for (const match of markdown.matchAll(hexPattern())) {
    colors.add(canonicalHex(match[0]));
  }
  if (colors.size === 0) {
    throw new Error("docs/brand-colors.md has no hex colors.");
  }
  return colors;
}

function collectFiles(root) {
  const files = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && /\.(?:css|tsx|ts)$/.test(entry.name)) {
        files.push(full);
      }
    }
  }
  walk(root);
  return files;
}

function lineAndColumn(text, index) {
  const before = text.slice(0, index);
  const line = before.split("\n").length;
  const column = index - before.lastIndexOf("\n");
  return { line, column };
}

function isAllowed(file, color, entries) {
  return entries.some((entry) => {
    if (!entry.re.test(file)) return false;
    if (entry.colors === null) return true;
    return entry.colors.has(color);
  });
}

function knownIssue(file, color, knownIssues) {
  return (
    knownIssues.find((issue) => issue.path === file && issue.color === color) ??
    null
  );
}

export function scanBrandColors(root) {
  const docPath = path.join(root, "docs/brand-colors.md");
  const allowPath = path.join(root, "scripts/brand-color-allowlist.json");
  const palette = loadPalette(readFileSync(docPath, "utf8"));
  const allowlist = parseAllowlist(readFileSync(allowPath, "utf8"));
  const findings = [];

  for (const file of collectFiles(root)) {
    const text = readFileSync(file, "utf8");
    const relative = path.relative(root, file).split(path.sep).join("/");
    for (const match of text.matchAll(hexPattern())) {
      const source = match[0];
      const color = canonicalHex(source);
      if (palette.has(color)) continue;
      if (isAllowed(relative, color, allowlist.entries)) continue;
      const known = knownIssue(relative, color, allowlist.knownIssues);
      const position = lineAndColumn(text, match.index ?? 0);
      findings.push({
        file: relative,
        line: position.line,
        column: position.column,
        source,
        color,
        known: known !== null,
        reason: known ? known.reason : null,
      });
    }
  }

  findings.sort(
    (a, b) =>
      a.file.localeCompare(b.file) ||
      a.line - b.line ||
      a.column - b.column ||
      a.color.localeCompare(b.color),
  );

  return { palette: [...palette].sort(), findings };
}

function colorText(finding) {
  if (finding.source.toLowerCase() === finding.color) return finding.color;
  return `${finding.color} (written as ${finding.source})`;
}

function findingMessage(finding) {
  const color = colorText(finding);
  if (finding.known) {
    return `${color} is off-palette and left unchanged. ${finding.reason}`;
  }
  return `${color} is off-palette.`;
}

function workflowValue(value) {
  return value
    .replaceAll("%", "%25")
    .replaceAll("\r", "%0D")
    .replaceAll("\n", "%0A");
}

function annotation(finding) {
  const title = finding.known ? "KNOWN ISSUE" : "Off-palette hex";
  return `::warning file=${finding.file},line=${finding.line},col=${finding.column},title=${title}::${workflowValue(findingMessage(finding))}`;
}

export function formatReport(findings) {
  const known = findings.filter((finding) => finding.known);
  const other = findings.filter((finding) => !finding.known);
  const lines = [];
  if (known.length > 0) {
    lines.push("KNOWN ISSUES");
    for (const finding of known) lines.push(annotation(finding));
  }
  if (other.length > 0) {
    if (lines.length > 0) lines.push("");
    for (const finding of other) lines.push(annotation(finding));
  }
  lines.push(
    `${known.length} known issue(s), ${other.length} other off-palette hex color(s).`,
  );
  return `${lines.join("\n")}\n`;
}

function readRoot(argv) {
  if (argv.length === 0) return process.cwd();
  if (argv.length === 2 && argv[0] === "--root") return path.resolve(argv[1]);
  throw new Error("Usage: node scripts/check-brand-colors.mjs [--root dir]");
}

function ranAsCli() {
  const entry = process.argv[1];
  if (!entry) return false;
  return import.meta.url === pathToFileURL(path.resolve(entry)).href;
}

if (ranAsCli()) {
  try {
    const root = readRoot(process.argv.slice(2));
    if (!statSync(root).isDirectory()) {
      throw new Error(`Not a directory: ${root}`);
    }
    const { findings } = scanBrandColors(root);
    process.stdout.write(formatReport(findings));
    process.exit(0);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
}
