import { spawnSync } from "node:child_process";
import {
  chmodSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const SCRIPT = "scripts/pr-merge-matches-review.sh";
const WORKFLOW = ".github/workflows/staff-auto-merge.yml";
const REVIEWED = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const MERGE = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const LEFT_BASE = "cccccccccccccccccccccccccccccccccccccccc";
const PARENT = "dddddddddddddddddddddddddddddddddddddddd";
const OTHER_BASE = "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";

const dirs: string[] = [];

afterEach(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
  dirs.length = 0;
});

function patch(path: string, body: string, index = "1111111..2222222") {
  return [
    `diff --git a/${path} b/${path}`,
    `index ${index} 100644`,
    `--- a/${path}`,
    `+++ b/${path}`,
    "@@ -1,1 +1,2 @@",
    " keep",
    `+${body}`,
    "",
  ].join("\n");
}

function fakeGithub(options: {
  leftDiff: string;
  rightDiff: string;
  onMain?: boolean;
  fail?: boolean;
  tokenLog?: string;
}) {
  const dir = mkdtempSync(join(tmpdir(), "pr-merge-"));
  dirs.push(dir);
  const curl = join(dir, "curl");
  const onMain = options.onMain !== false;
  writeFileSync(
    curl,
    `#!/usr/bin/env bash
set -euo pipefail
url=""
accept=""
auth=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    -H)
      if [[ "$2" == Accept:* ]]; then accept="$2"; fi
      if [[ "$2" == Authorization:* ]]; then auth="$2"; fi
      shift 2
      ;;
    -sS|-f) shift ;;
    *) url="$1"; shift ;;
  esac
done
if [[ -n "${options.tokenLog ?? ""}" ]]; then
  printf '%s\\n' "$auth" >> "${options.tokenLog ?? ""}"
fi
if [[ "${options.fail ? "1" : "0"}" == "1" ]]; then
  echo "curl failed" >&2
  exit 22
fi
if [[ "$url" == *"/pulls/39" ]]; then
  printf '%s\\n' '{"merge_commit_sha":"${MERGE}","head":{"sha":"${REVIEWED}"}}'
  exit 0
fi
if [[ "$url" == *"/compare/main...${REVIEWED}" && "$accept" == *github+json* ]]; then
  printf '%s\\n' '{"merge_base_commit":{"sha":"${LEFT_BASE}"}}'
  exit 0
fi
if [[ "$url" == *"/commits/${MERGE}" ]]; then
  printf '%s\\n' '{"sha":"${MERGE}","parents":[{"sha":"${PARENT}"}]}'
  exit 0
fi
if [[ "$url" == *"/compare/main...${MERGE}" && "$accept" == *github+json* ]]; then
  printf '%s\\n' '{"merge_base_commit":{"sha":"${onMain ? MERGE : OTHER_BASE}"}}'
  exit 0
fi
if [[ "$url" == *"/compare/${LEFT_BASE}...${REVIEWED}" && "$accept" == *github.diff* ]]; then
  cat <<'EOF'
${options.leftDiff}
EOF
  exit 0
fi
right_base="${onMain ? PARENT : OTHER_BASE}"
if [[ "$url" == *"/compare/\${right_base}...${MERGE}" && "$accept" == *github.diff* ]]; then
  cat <<'EOF'
${options.rightDiff}
EOF
  exit 0
fi
echo "unexpected $url $accept" >&2
exit 22
`,
  );
  chmodSync(curl, 0o755);
  return dir;
}

function runScript(
  binDir: string,
  args: string[],
  env: Record<string, string | undefined> = {},
) {
  return spawnSync("bash", [SCRIPT, ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: `${binDir}:${process.env.PATH ?? ""}`,
      GITHUB_TOKEN: env.GITHUB_TOKEN,
    },
  });
}

describe("pr-merge-matches-review", () => {
  it("prints usage and exits 2 when arguments are missing", () => {
    const result = spawnSync("bash", [SCRIPT], { encoding: "utf8" });
    expect(result.status).toBe(2);
    expect(result.stderr).toContain(
      "Usage: scripts/pr-merge-matches-review.sh <owner/repo> <reviewed_sha> <merge_sha_or_pr_number>",
    );
  });

  it("prints MATCH when the reviewed diff matches the squash commit", () => {
    const diff = patch("README.md", "hello");
    const result = runScript(fakeGithub({ leftDiff: diff, rightDiff: diff }), [
      "Sapiens-First/Website",
      REVIEWED,
      MERGE,
    ]);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe("MATCH");
  });

  it("ignores index lines and hunk offsets when comparing diffs", () => {
    const left = patch("README.md", "hello", "1111111..2222222").replace(
      "@@ -1,1 +1,2 @@",
      "@@ -10,1 +20,2 @@",
    );
    const right = patch("README.md", "hello", "3333333..4444444");
    const result = runScript(fakeGithub({ leftDiff: left, rightDiff: right }), [
      "Sapiens-First/Website",
      REVIEWED,
      MERGE,
    ]);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe("MATCH");
  });

  it("prints DIFFERS when the squash commit changed different lines", () => {
    const result = runScript(
      fakeGithub({
        leftDiff: patch("README.md", "reviewed"),
        rightDiff: patch("README.md", "merged"),
      }),
      ["Sapiens-First/Website", REVIEWED, MERGE],
    );
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("DIFFERS");
    expect(result.stdout).toContain("reviewed");
    expect(result.stdout).toContain("merged");
  });

  it("resolves a pull request number to its merge commit", () => {
    const diff = patch("README.md", "hello");
    const result = runScript(fakeGithub({ leftDiff: diff, rightDiff: diff }), [
      "Sapiens-First/Website",
      REVIEWED,
      "39",
    ]);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe("MATCH");
  });

  it("compares against the merge base when the target is not on main", () => {
    const diff = patch("README.md", "hello");
    const result = runScript(
      fakeGithub({ leftDiff: diff, rightDiff: diff, onMain: false }),
      ["Sapiens-First/Website", REVIEWED, MERGE],
    );
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe("MATCH");
  });

  it("sends the GitHub token when GITHUB_TOKEN is set", () => {
    const dir = mkdtempSync(join(tmpdir(), "pr-merge-token-"));
    dirs.push(dir);
    const tokenLog = join(dir, "auth.log");
    writeFileSync(tokenLog, "");
    const diff = patch("README.md", "hello");
    const result = runScript(
      fakeGithub({ leftDiff: diff, rightDiff: diff, tokenLog }),
      ["Sapiens-First/Website", REVIEWED, MERGE],
      { GITHUB_TOKEN: "test-token" },
    );
    expect(result.status).toBe(0);
    expect(readFileSync(tokenLog, "utf8")).toContain(
      "Authorization: Bearer test-token",
    );
  });

  it("exits non-zero without DIFFERS when the GitHub API call fails", () => {
    const result = runScript(
      fakeGithub({
        leftDiff: patch("README.md", "hello"),
        rightDiff: patch("README.md", "hello"),
        fail: true,
      }),
      ["Sapiens-First/Website", REVIEWED, MERGE],
    );
    expect(result.status).toBe(2);
    expect(result.stdout).not.toContain("DIFFERS");
  });

  it("wires the check into staff auto-merge and treats DIFFERS separately", () => {
    const workflow = readFileSync(WORKFLOW, "utf8");
    expect(workflow).toContain("actions/checkout@v4");
    expect(workflow).toContain("ref: main");
    expect(workflow).toContain(
      'scripts/pr-merge-matches-review.sh "${REPO}" "${head_sha}" "${merge_sha}"',
    );
    expect(workflow).toContain("GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}");
    expect(workflow).toContain('"${rc}" -eq 1 && "${output}" == DIFFERS*');
    expect(workflow).toContain(
      "merged-diff verification failed to run (exit ${rc}); diff not verified.",
    );
    expect(workflow).toContain("STAFF");
    expect(workflow).toContain("REQUIRED_CHECK");
    expect(workflow).toContain("HOLD_LABELS");
    expect(workflow).toContain("pr.head.sha !== headSha");
  });
});
