#!/usr/bin/env bash
# pr-merge-matches-review.sh <owner/repo> <reviewed_sha> <merge_sha_or_pr_number>
#
# Compare the reviewed head's diff against its merge base with main to the
# diff the merge actually introduced (merge commit vs its first parent).
# If the third argument is not on main (for example a rebased PR head),
# compare that head against its merge base with main instead.
# A pull request number is resolved to its merge commit when merged, else its head.
#
# Index lines and hunk offsets are ignored. Prints MATCH, or DIFFERS plus
# the differing lines.
set -euo pipefail

if [[ $# -ne 3 ]]; then
  echo "Usage: $0 <owner/repo> <reviewed_sha> <merge_sha_or_pr_number>" >&2
  exit 2
fi

REPO="$1"
REVIEWED="$2"
TARGET_ARG="$3"
API="https://api.github.com/repos/${REPO}"
UA="User-Agent: sapiens-first-pr-merge-matches-review"
AUTH_ARGS=()
if [[ -n "${GITHUB_TOKEN:-}" ]]; then
  AUTH_ARGS=(-H "Authorization: Bearer ${GITHUB_TOKEN}")
fi

gh_json() {
  curl -sS -f "${AUTH_ARGS[@]}" -H "Accept: application/vnd.github+json" -H "$UA" "$1"
}

gh_diff() {
  curl -sS -f "${AUTH_ARGS[@]}" -H "Accept: application/vnd.github.diff" -H "$UA" \
    "${API}/compare/${1}...${2}"
}

normalize_diff() {
  python3 -c '
import re, sys
for line in sys.stdin:
    if re.match(r"index [0-9a-f]+\.\.[0-9a-f]+", line):
        continue
    line = re.sub(r"^@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@", "@@", line)
    sys.stdout.write(line)
'
}

if [[ "$TARGET_ARG" =~ ^[0-9]+$ ]]; then
  pr_json="$(gh_json "${API}/pulls/${TARGET_ARG}")"
  TARGET="$(python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("merge_commit_sha") or d["head"]["sha"])' <<<"$pr_json")"
else
  TARGET="$TARGET_ARG"
fi

reviewed_cmp="$(gh_json "${API}/compare/main...${REVIEWED}")"
LEFT_BASE="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["merge_base_commit"]["sha"])' <<<"$reviewed_cmp")"

target_commit="$(gh_json "${API}/commits/${TARGET}")"
target_cmp="$(gh_json "${API}/compare/main...${TARGET}")"
TARGET_FULL="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["sha"])' <<<"$target_commit")"
TARGET_PARENT="$(python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["parents"][0]["sha"] if d.get("parents") else "")' <<<"$target_commit")"
TARGET_MERGE_BASE="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["merge_base_commit"]["sha"])' <<<"$target_cmp")"

if [[ -z "$TARGET_PARENT" ]]; then
  echo "Could not read parents for ${TARGET}" >&2
  exit 1
fi

if [[ "$TARGET_MERGE_BASE" == "$TARGET_FULL" ]]; then
  RIGHT_BASE="$TARGET_PARENT"
else
  RIGHT_BASE="$TARGET_MERGE_BASE"
fi

left_raw="$(gh_diff "$LEFT_BASE" "$REVIEWED")"
right_raw="$(gh_diff "$RIGHT_BASE" "$TARGET")"

left_norm="$(printf '%s\n' "$left_raw" | normalize_diff)"
right_norm="$(printf '%s\n' "$right_raw" | normalize_diff)"

if [[ "$left_norm" == "$right_norm" ]]; then
  echo "MATCH"
  exit 0
fi

echo "DIFFERS"
diff -u <(printf '%s\n' "$left_norm") <(printf '%s\n' "$right_norm") | sed '1,2d' || true
exit 1
