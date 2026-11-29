import assert from "node:assert/strict";
import test from "node:test";
import { readBuildOut } from "./build-out";
import {
  SUMMARY_TEMPLATES,
  buildLevelOptions,
  laterRoleCount,
  matchesOpenRole,
  sortOpenRoles,
  summaryFor,
  toOpenRoleItems,
  type BuildOutLikeRow,
  type OpenRoleFilters,
} from "./open-roles";

const emptyFilters: OpenRoleFilters = {
  cities: [],
  circles: [],
  levels: [],
  region: "All",
};

function row(
  partial: Partial<BuildOutLikeRow> & Pick<BuildOutLikeRow, "id" | "title" | "type">,
): BuildOutLikeRow {
  return {
    parent_circle_id: null,
    region: "NorCal",
    fill_state: partial.type === "Role" ? "open" : null,
    purpose: "A purpose.",
    accountabilities: "Do the work",
    recently_assumed: false,
    ...partial,
  };
}

test("the Q1 draft lists 24 open roles and hides filled and roadmap titles", () => {
  const rows = readBuildOut();
  const items = toOpenRoleItems(rows);
  assert.equal(items.length, 24);
  assert.equal(laterRoleCount(rows), 67);
  assert.equal(
    items.some((item) => item.title === "Chapter Lead" && item.place.includes("San Francisco")),
    false,
  );
  assert.equal(
    items.some((item) => item.purpose.startsWith("Lead the San Francisco")),
    false,
  );
  const levels = Object.fromEntries(
    buildLevelOptions(items).map((option) => [option.value, option.count]),
  );
  assert.deepEqual(levels, {
    Regional: 2,
    "Chapter lead": 14,
    "Chapter team": 3,
    Neighborhood: 5,
  });
  const regions = { NorCal: 0, SoCal: 0 };
  for (const item of items) {
    if (item.region === "NorCal" || item.region === "SoCal") regions[item.region] += 1;
  }
  assert.deepEqual(regions, { NorCal: 14, SoCal: 10 });
  const bay = items.filter((item) => item.place === "San Francisco Bay Area");
  assert.equal(bay.length, 8);
});

test("a new city derives place, level, and a template summary", () => {
  const rows = [
    row({
      id: "G-073",
      title: "California Chapters",
      type: "Circle",
      region: "California",
    }),
    row({
      id: "omega",
      title: "Omega Chapter",
      type: "Circle",
      parent_circle_id: "G-073",
      region: "SoCal",
    }),
    row({
      id: "omega-n",
      title: "Omega Neighborhood 1",
      type: "Circle",
      parent_circle_id: "omega",
      region: "SoCal",
    }),
    row({
      id: "omega-lead",
      title: "Chapter Lead",
      type: "Role",
      parent_circle_id: "omega",
      region: "SoCal",
      purpose: "Lead the Omega chapter and keep local activists engaged.",
    }),
    row({
      id: "omega-n-lead",
      title: "Neighborhood Lead",
      type: "Role",
      parent_circle_id: "omega-n",
      region: "SoCal",
    }),
    row({
      id: "omega-filled",
      title: "Hidden Lead",
      type: "Role",
      parent_circle_id: "omega",
      fill_state: "filled",
      region: "SoCal",
    }),
    row({
      id: "omega-later",
      title: "Later Lead",
      type: "Role",
      parent_circle_id: "omega",
      fill_state: "roadmap",
      region: "SoCal",
    }),
  ];
  const items = toOpenRoleItems(rows);
  assert.deepEqual(
    items.map((item) => item.title),
    ["Chapter Lead", "Neighborhood Lead"],
  );
  const lead = items[0];
  assert.equal(lead?.place, "Omega");
  assert.equal(lead?.level, "Chapter lead");
  assert.equal(lead?.summary, SUMMARY_TEMPLATES["Chapter Lead"]?.replaceAll("{place}", "Omega"));
  assert.equal(items[1]?.place, "Omega");
  assert.equal(items[1]?.level, "Neighborhood");
  assert.equal(laterRoleCount(rows), 1);
});

test("unknown titles fall back to the first sentence, trimmed at 80 characters", () => {
  const long = `${"Word ".repeat(30).trim()}. Next sentence.`;
  assert.equal(summaryFor("new-id", "Custom Role", "Omega", long).endsWith("…"), true);
  assert.ok(summaryFor("new-id", "Custom Role", "Omega", long).length <= 80);
  assert.equal(summaryFor("new-id", "Custom Role", "Omega", "Short purpose."), "Short purpose.");
});

test("filters AND across groups and OR within a group", () => {
  const items = sortOpenRoles(toOpenRoleItems(readBuildOut()));
  const norcalLeads = items.filter((item) =>
    matchesOpenRole(
      item,
      { ...emptyFilters, region: "NorCal", levels: ["Chapter lead"] },
      "",
    ),
  );
  assert.ok(norcalLeads.every((item) => item.region === "NorCal"));
  assert.ok(norcalLeads.every((item) => item.level === "Chapter lead"));
  const either = items.filter((item) =>
    matchesOpenRole(
      item,
      { ...emptyFilters, cities: ["Anaheim", "Fresno"] },
      "",
    ),
  );
  assert.deepEqual(
    [...new Set(either.map((item) => item.place))].sort(),
    ["Anaheim", "Fresno"],
  );
  const searched = items.filter((item) =>
    matchesOpenRole(item, { ...emptyFilters, region: "SoCal" }, "neighborhood"),
  );
  assert.equal(searched.length, 0);
});

test("sort puts regional roles before chapters, then place and level", () => {
  const sorted = sortOpenRoles(toOpenRoleItems(readBuildOut()));
  assert.deepEqual(sorted.slice(0, 2).map((item) => item.title), [
    "NorCal Support",
    "SoCal Support",
  ]);
  const chapters = sorted.filter((item) => item.level === "Chapter lead");
  const places = chapters.map((item) => item.place);
  assert.deepEqual(places, [...places].sort((a, b) => a.localeCompare(b)));
});
