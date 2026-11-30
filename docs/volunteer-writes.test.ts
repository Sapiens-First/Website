import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("the volunteer runbook names the kill switch, rollback, and daily line", () => {
  const text = readFileSync("docs/volunteer-writes.md", "utf8");
  assert.match(text, /unset `VOLUNTEER_WRITES`/i);
  assert.match(text, /redeploy Production/i);
  assert.match(text, /dpl_6vLqiiAK423BZkQ88sJNxr2wvxHh/);
  assert.match(text, /dpl_7mtdpQFkHx5yxMy2ciKVnTBUcH4t/);
  assert.match(text, /drops the Atlas Apply links/);
  assert.match(text, /SQL downgrade, run last/);
  assert.match(text, /refuses to run unless/);
  assert.match(text, /100 rows in 24 hours/);
  assert.match(text, /no cron in this repo/);
});
