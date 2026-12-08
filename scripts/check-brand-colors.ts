import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SCAN_DIRS = ["app", "components", "lib"];
const SCAN_FILES = ["proxy.ts", "instrumentation-client.ts"];
const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "out",
  "build",
  "coverage",
]);
const SOURCE_FILE = /\.(?:css|tsx|ts)$/;
const PALETTE_FILE = "app/globals.css";
const ALLOWLIST_FILE = "scripts/brand-color-allowlist.json";
const ENTRY_KEYS = ["path", "reason", "colors"];
const KNOWN_KEYS = ["path", "color", "reason"];
const ROOT_KEYS = ["description", "entries", "knownIssues"];

export type BrandColorFinding = {
  file: string;
  line: number;
  column: number;
  source: string;
  color: string;
  known: boolean;
  reason: string | null;
};

export type ColorLiteral = {
  index: number;
  source: string;
  color: string;
};

type AllowEntry = {
  re: RegExp;
  colors: Set<string> | null;
};

type KnownIssue = {
  path: string;
  color: string;
  reason: string;
};

type Allowlist = {
  entries: AllowEntry[];
  knownIssues: KnownIssue[];
};

function roundKey(value: number): string {
  const rounded = Math.round(value * 10000) / 10000;
  if (Object.is(rounded, -0)) return "0";
  return String(rounded);
}

function hexByte(value: number): string {
  const byte = Math.max(0, Math.min(255, Math.round(value)));
  return byte.toString(16).padStart(2, "0");
}

function canonicalChannels(
  red: number,
  green: number,
  blue: number,
  alpha: number,
): string {
  const rgb = `#${hexByte(red)}${hexByte(green)}${hexByte(blue)}`;
  if (alpha >= 1 - 1e-4) return rgb;
  const alphaByte = Math.max(0, Math.min(255, Math.round(alpha * 255)));
  return `${rgb}${alphaByte.toString(16).padStart(2, "0")}`;
}

function parseChannel(token: string): number | null {
  if (token.endsWith("%")) {
    const value = Number(token.slice(0, -1));
    if (!Number.isFinite(value)) return null;
    return (value / 100) * 255;
  }
  const value = Number(token);
  if (!Number.isFinite(value)) return null;
  return value;
}

function parseAlpha(token: string): number | null {
  if (token.endsWith("%")) {
    const value = Number(token.slice(0, -1));
    if (!Number.isFinite(value)) return null;
    return value / 100;
  }
  const value = Number(token);
  if (!Number.isFinite(value)) return null;
  return value;
}

function parseScaled(token: string, percentOf: number): number | null {
  if (token.toLowerCase() === "none") return 0;
  if (token.endsWith("%")) {
    const value = Number(token.slice(0, -1));
    if (!Number.isFinite(value)) return null;
    return (value / 100) * percentOf;
  }
  const value = Number(token);
  if (!Number.isFinite(value)) return null;
  return value;
}

function parseHue(token: string): number | null {
  if (token.toLowerCase() === "none") return 0;
  const match =
    /^(-?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+))(deg|rad|grad|turn)?$/i.exec(token);
  if (!match) return null;
  const value = Number(match[1]);
  if (!Number.isFinite(value)) return null;
  const unit = (match[2] ?? "deg").toLowerCase();
  const degrees =
    unit === "turn"
      ? value * 360
      : unit === "rad"
        ? (value * 180) / Math.PI
        : unit === "grad"
          ? value * 0.9
          : value;
  return ((degrees % 360) + 360) % 360;
}

export function canonicalColor(token: string): string | null {
  const hex =
    /^#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})$/.exec(
      token,
    );
  if (hex) {
    const body = token.slice(1).toLowerCase();
    const expanded =
      body.length === 3 || body.length === 4
        ? [...body].map((char) => char + char).join("")
        : body;
    const red = Number.parseInt(expanded.slice(0, 2), 16);
    const green = Number.parseInt(expanded.slice(2, 4), 16);
    const blue = Number.parseInt(expanded.slice(4, 6), 16);
    const alpha =
      expanded.length === 8
        ? Number.parseInt(expanded.slice(6, 8), 16) / 255
        : 1;
    return canonicalChannels(red, green, blue, alpha);
  }

  const rgb =
    /^rgba?\(\s*([0-9.]+%?)\s*(?:,\s*|\s+)([0-9.]+%?)\s*(?:,\s*|\s+)([0-9.]+%?)(?:\s*(?:,|\/)\s*([0-9.]+%?))?\s*\)$/i.exec(
      token,
    );
  if (rgb) {
    const red = parseChannel(rgb[1] ?? "");
    const green = parseChannel(rgb[2] ?? "");
    const blue = parseChannel(rgb[3] ?? "");
    const alpha = rgb[4] === undefined ? 1 : parseAlpha(rgb[4]);
    if (red === null || green === null || blue === null || alpha === null) {
      return null;
    }
    return canonicalChannels(red, green, blue, alpha);
  }

  const oklch = /^oklch\(\s*([^)]*?)\s*\)$/i.exec(token);
  if (!oklch) return null;
  const body = (oklch[1] ?? "").trim();
  if (/\b(?:from|var)\b/i.test(body)) return null;
  const pieces = body.split("/");
  if (pieces.length > 2) return null;
  const coords = (pieces[0] ?? "").trim();
  const alphaRaw = pieces[1]?.trim();
  const parts = coords.split(/[\s,]+/).filter((part) => part.length > 0);
  if (parts.length !== 3) return null;
  const lightness = parseScaled(parts[0] ?? "", 1);
  const chroma = parseScaled(parts[1] ?? "", 0.4);
  const hue = parseHue(parts[2] ?? "");
  const alpha =
    alphaRaw === undefined || alphaRaw.length === 0 ? 1 : parseAlpha(alphaRaw);
  if (lightness === null || chroma === null || hue === null || alpha === null) {
    return null;
  }
  const base = `oklch(${roundKey(lightness)} ${roundKey(chroma)} ${roundKey(hue)}`;
  if (alpha >= 1 - 1e-4) return `${base})`;
  return `${base} / ${roundKey(alpha)})`;
}

function isSvgPaintId(text: string, index: number): boolean {
  const prefix = text.slice(Math.max(0, index - 8), index);
  return /url\(\s*['"]?$/.test(prefix);
}

function colorCalls(text: string): { index: number; source: string }[] {
  const found: { index: number; source: string }[] = [];
  const pattern = /\b(?:rgba?|oklch)\(/gi;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    const open = start + match[0].length - 1;
    let depth = 1;
    let end = -1;
    for (let index = open + 1; index < text.length; index += 1) {
      const char = text[index];
      if (char === "(") depth += 1;
      else if (char === ")") {
        depth -= 1;
        if (depth === 0) {
          end = index;
          break;
        }
      }
    }
    if (end === -1) continue;
    found.push({ index: start, source: text.slice(start, end + 1) });
  }
  return found;
}

export function colorLiterals(text: string): ColorLiteral[] {
  const matches: ColorLiteral[] = [];
  const hex =
    /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9A-Za-z_])/g;
  for (const match of text.matchAll(hex)) {
    const index = match.index ?? 0;
    if (isSvgPaintId(text, index)) continue;
    const source = match[0];
    const color = canonicalColor(source);
    if (color) matches.push({ index, source, color });
  }
  for (const call of colorCalls(text)) {
    const color = canonicalColor(call.source);
    if (!color) continue;
    matches.push({ index: call.index, source: call.source, color });
  }
  matches.sort((a, b) => a.index - b.index);
  return matches;
}

function themeBodies(css: string): string {
  const chunks: string[] = [];
  for (const match of css.matchAll(/@theme\b/g)) {
    const start = match.index ?? 0;
    const brace = css.indexOf("{", start);
    if (brace === -1) continue;
    let depth = 0;
    for (let index = brace; index < css.length; index += 1) {
      const char = css[index];
      if (char === "{") depth += 1;
      else if (char === "}") {
        depth -= 1;
        if (depth === 0) {
          chunks.push(css.slice(brace + 1, index));
          break;
        }
      }
    }
  }
  return chunks.join("\n");
}

export function paletteFromTheme(css: string): Set<string> {
  const colors = new Set<string>();
  for (const literal of colorLiterals(themeBodies(css))) {
    colors.add(literal.color);
  }
  return colors;
}

function globToRegExp(glob: string): RegExp {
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
    const char = glob[index] ?? "";
    source += /[\\^$+?.()|[\]{}]/.test(char) ? `\\${char}` : char;
    index += 1;
  }
  return new RegExp(`^${source}$`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertKeys(
  value: Record<string, unknown>,
  allowed: string[],
  label: string,
) {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      throw new Error(`${label} has unknown key ${key}.`);
    }
  }
}

function readPath(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${label} path must be a non-empty string.`);
  }
  if (value.startsWith("/") || value.split("/").includes("..")) {
    throw new Error(`${label} path must be repo-relative: ${value}`);
  }
  return value;
}

function readReason(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${label} reason must be a non-empty string.`);
  }
  return value;
}

function readColor(value: unknown, label: string): string {
  if (typeof value !== "string") {
    throw new Error(
      `${label} has a color that is not a hex, rgb, or oklch value.`,
    );
  }
  const color = canonicalColor(value);
  if (color === null) {
    throw new Error(
      `${label} has a color that is not a hex, rgb, or oklch value.`,
    );
  }
  return color;
}

function readColors(value: unknown, label: string): Set<string> | null {
  if (value === undefined) return null;
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(
      `${label} colors must be a non-empty array. Omit colors to allow every off-palette color in the matched files.`,
    );
  }
  return new Set(value.map((color) => readColor(color, label)));
}

export function parseAllowlist(text: string): Allowlist {
  let raw: unknown;
  try {
    raw = JSON.parse(text) as unknown;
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
    const entryPath = readPath(entry.path, label);
    readReason(entry.reason, label);
    return {
      re: globToRegExp(entryPath),
      colors: readColors(entry.colors, label),
    };
  });

  const knownIssues = raw.knownIssues.map((issue, index) => {
    const label = `Allowlist knownIssues[${index}]`;
    if (!isRecord(issue)) throw new Error(`${label} must be an object.`);
    assertKeys(issue, KNOWN_KEYS, label);
    return {
      path: readPath(issue.path, label),
      color: readColor(issue.color, label),
      reason: readReason(issue.reason, label),
    };
  });

  return { entries, knownIssues };
}

function readText(file: string): string {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${file}: ${message}`);
  }
}

function existsDir(file: string): boolean {
  try {
    return statSync(file).isDirectory();
  } catch {
    return false;
  }
}

function existsFile(file: string): boolean {
  try {
    return statSync(file).isFile();
  } catch {
    return false;
  }
}

function collectFiles(root: string): string[] {
  const files: string[] = [];
  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && SOURCE_FILE.test(entry.name)) files.push(full);
    }
  }
  for (const rel of SCAN_FILES) {
    const full = path.join(root, rel);
    if (existsFile(full)) files.push(full);
  }
  for (const rel of SCAN_DIRS) {
    const full = path.join(root, rel);
    if (existsDir(full)) walk(full);
  }
  return files;
}

function lineAndColumn(
  text: string,
  index: number,
): { line: number; column: number } {
  const before = text.slice(0, index);
  const line = before.split("\n").length;
  const column = index - before.lastIndexOf("\n");
  return { line, column };
}

function isAllowed(
  file: string,
  color: string,
  entries: AllowEntry[],
): boolean {
  return entries.some((entry) => {
    if (!entry.re.test(file)) return false;
    if (entry.colors === null) return true;
    return entry.colors.has(color);
  });
}

export function scanBrandColors(root: string): {
  palette: string[];
  findings: BrandColorFinding[];
} {
  const palette = paletteFromTheme(readText(path.join(root, PALETTE_FILE)));
  if (palette.size === 0) {
    throw new Error(`${PALETTE_FILE} @theme has no hex, rgb, or oklch colors.`);
  }
  const allowlist = parseAllowlist(readText(path.join(root, ALLOWLIST_FILE)));
  const findings: BrandColorFinding[] = [];

  for (const file of collectFiles(root)) {
    const text = readFileSync(file, "utf8");
    const relative = path.relative(root, file).split(path.sep).join("/");
    for (const literal of colorLiterals(text)) {
      if (palette.has(literal.color)) continue;
      if (isAllowed(relative, literal.color, allowlist.entries)) continue;
      const known =
        allowlist.knownIssues.find(
          (issue) => issue.path === relative && issue.color === literal.color,
        ) ?? null;
      const position = lineAndColumn(text, literal.index);
      findings.push({
        file: relative,
        line: position.line,
        column: position.column,
        source: literal.source,
        color: literal.color,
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

function colorText(finding: BrandColorFinding): string {
  if (finding.source.toLowerCase() === finding.color) return finding.color;
  return `${finding.color} (written as ${finding.source})`;
}

function findingMessage(finding: BrandColorFinding): string {
  const color = colorText(finding);
  if (finding.known) {
    return `${color} is off-palette and left unchanged. ${finding.reason}`;
  }
  return `${color} is off-palette.`;
}

function workflowValue(value: string): string {
  return value
    .replaceAll("%", "%25")
    .replaceAll("\r", "%0D")
    .replaceAll("\n", "%0A");
}

function annotation(finding: BrandColorFinding): string {
  const title = finding.known ? "Known issue" : "Off-palette color";
  return `::warning file=${finding.file},line=${finding.line},col=${finding.column},title=${title}::${workflowValue(findingMessage(finding))}`;
}

export function formatReport(findings: BrandColorFinding[]): string {
  const known = findings.filter((finding) => finding.known);
  const other = findings.filter((finding) => !finding.known);
  const lines: string[] = [];
  if (known.length > 0) {
    lines.push("KNOWN ISSUES");
    for (const finding of known) lines.push(annotation(finding));
  }
  if (other.length > 0) {
    if (lines.length > 0) lines.push("");
    for (const finding of other) lines.push(annotation(finding));
  }
  lines.push(
    `${findings.length} warning(s): ${known.length} known issue(s), ${other.length} other off-palette color(s).`,
  );
  return `${lines.join("\n")}\n`;
}

export function exitCode(findingCount: number, strict: boolean): number {
  return strict && findingCount > 0 ? 1 : 0;
}

function readArgs(argv: string[]): { root: string; strict: boolean } {
  let root = process.cwd();
  let strict = false;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--strict") {
      strict = true;
      continue;
    }
    if (arg === "--root") {
      const value = argv[index + 1];
      if (!value) {
        throw new Error(
          "Usage: node scripts/check-brand-colors.ts [--strict] [--root dir]",
        );
      }
      root = path.resolve(value);
      index += 1;
      continue;
    }
    throw new Error(
      "Usage: node scripts/check-brand-colors.ts [--strict] [--root dir]",
    );
  }
  return { root, strict };
}

function ranAsCli(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return import.meta.url === pathToFileURL(path.resolve(entry)).href;
}

if (ranAsCli()) {
  try {
    const { root, strict } = readArgs(process.argv.slice(2));
    if (!statSync(root).isDirectory()) {
      throw new Error(`Not a directory: ${root}`);
    }
    const { findings } = scanBrandColors(root);
    process.stdout.write(formatReport(findings));
    process.exit(exitCode(findings.length, strict));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
}
