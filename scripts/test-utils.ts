import { readdirSync } from "node:fs";
import { join } from "node:path";

export function sourceFiles(
  dir: string,
  skipDirs: readonly string[] = [],
): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (skipDirs.includes(entry.name)) return [];
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path, skipDirs);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

export function visitTree(
  dir: string,
  visit: (path: string, name: string, isDirectory: boolean) => void,
) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    visit(path, entry.name, entry.isDirectory());
    if (entry.isDirectory()) visitTree(path, visit);
  }
}
