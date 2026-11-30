import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { links } from "./links";

const linkedFrom = [
  "components/redesign/campaign-sections.tsx",
  "app/(public)/groups/page.tsx",
  "app/(public)/campaigns/citizens-dividend/page.tsx",
];

test("the remaining public volunteer links use the on-site form", () => {
  assert.equal(links.volunteerPage.href, "/no-tech-kings/volunteer");
  assert.equal(links.volunteerPage.external, false);
  for (const file of linkedFrom) {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes("getInvolvedForm"), false, file);
    assert.equal(source.includes("volunteerForm"), false, file);
    assert.match(source, /volunteerPage\.href/);
  }
});

test("the volunteer page stays indexable and still redirects when the flag is off", () => {
  const source = readFileSync(
    "app/(public)/no-tech-kings/volunteer/page.tsx",
    "utf8",
  );
  assert.equal(source.includes("index: false"), false);
  assert.match(
    source,
    /if \(!volunteerFormLive\(\)\) redirect\(links\.getInvolvedForm\.href\)/,
  );
});
