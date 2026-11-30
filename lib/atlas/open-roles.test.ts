import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { readBuildOut, roleDisplayTitle } from "./build-out";
import {
  PRIORITY_ROLE_LIMIT,
  SUMMARY_TEMPLATES,
  buildLevelOptions,
  laterRoleCount,
  matchesOpenRole,
  openRolesExpanded,
  openRolesHash,
  priorityOpenRoles,
  sortOpenRoles,
  summaryFor,
  toOpenRoleItems,
  type BuildOutLikeRow,
  type OpenRoleFilters,
  type OpenRoleItem,
} from "./open-roles";

const emptyFilters: OpenRoleFilters = {
  cities: [],
  circles: [],
  levels: [],
  statuses: [],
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

test("display titles put the city first and leave non-city roles alone", () => {
  const items = toOpenRoleItems(readBuildOut());
  assert.equal(
    items.find((item) => item.place === "Oakland" && item.level === "Chapter lead")
      ?.title,
    "Oakland Chapter Lead",
  );
  const neighborhoods = items.filter(
    (item) => item.title === "San Francisco Neighborhood Lead",
  );
  assert.equal(neighborhoods.length, 5);
  assert.ok(
    neighborhoods.every((item) => item.place === "San Francisco Bay Area"),
  );
  assert.equal(
    items.find((item) => item.id === "q1-norcal-support")?.title,
    "NorCal Support",
  );
  assert.equal(roleDisplayTitle("Chapter Lead", "Omega"), "Omega Chapter Lead");
  assert.equal(roleDisplayTitle("NorCal Support", null), "NorCal Support");
  assert.equal(
    roleDisplayTitle("Omega Chapter Lead", "Omega"),
    "Omega Chapter Lead",
  );
});

test("an outgoing filled role is listed and carries no person name", () => {
  const rows = readBuildOut([], { berkeley: true });
  const lead = rows.find((row) => row.id === "q1-city-berkeley-chapter-lead");
  assert.equal(lead?.title, "Chapter Lead");
  assert.equal(lead?.city, "Berkeley");
  assert.equal(lead?.fill_state, "filled");
  assert.equal(lead?.outgoing, true);
  assert.equal(JSON.stringify(lead).includes("name"), false);
  const items = toOpenRoleItems(rows);
  const shown = items.find((item) => item.id === lead?.id);
  assert.equal(shown?.title, "Berkeley Chapter Lead");
  assert.equal(shown?.outgoing, true);
  assert.equal(shown?.place, "Berkeley");
  assert.equal(shown?.level, "Chapter lead");
  const hidden = rows.filter(
    (row) => row.type === "Role" && row.fill_state === "filled" && !row.outgoing,
  );
  assert.ok(hidden.length > 0);
  for (const row of hidden) {
    assert.equal(
      items.some((item) => item.id === row.id),
      false,
    );
  }
  const replacements = items.filter((item) =>
    matchesOpenRole(
      item,
      { ...emptyFilters, statuses: ["Replacement wanted"] },
      "",
    ),
  );
  assert.deepEqual(
    replacements.map((item) => item.title),
    ["Berkeley Chapter Lead"],
  );
  const openOnly = items.filter((item) =>
    matchesOpenRole(item, { ...emptyFilters, statuses: ["Open"] }, ""),
  );
  assert.equal(openOnly.length, items.length - 1);
  assert.ok(openOnly.every((item) => !item.outgoing));
  const byName = items.filter((item) =>
    matchesOpenRole(item, emptyFilters, "replacement"),
  );
  assert.equal(byName.length, 1);
});

test("priority follows the role id list and renumbers when Berkeley is absent", () => {
  const withBerkeley = readBuildOut([], { berkeley: true });
  const listed = priorityOpenRoles(toOpenRoleItems(withBerkeley));
  assert.deepEqual(
    listed.map((item) => [item.priority, item.id, item.title]),
    [
      [1, "q1-city-berkeley-chapter-lead", "Berkeley Chapter Lead"],
      [2, "q1-norcal-support", "NorCal Support"],
      [3, "q1-socal-support", "SoCal Support"],
      [4, "q1-city-los-angeles-chapter-lead", "Los Angeles Chapter Lead"],
      [5, "q1-city-san-diego-chapter-lead", "San Diego Chapter Lead"],
      [6, "q1-city-san-jose-chapter-lead", "San Jose Chapter Lead"],
      [7, "q1-city-sacramento-chapter-lead", "Sacramento Chapter Lead"],
      [8, "q1-city-fresno-chapter-lead", "Fresno Chapter Lead"],
    ],
  );
  assert.equal(
    withBerkeley.filter((row) => row.priority != null).length,
    listed.length,
  );
  assert.equal(
    withBerkeley.find((row) => row.id === "q1-city-oakland-chapter-lead")
      ?.priority,
    undefined,
  );
  const withoutBerkeley = readBuildOut();
  assert.equal(
    withoutBerkeley.find((row) => row.id === "q1-city-berkeley-chapter-lead"),
    undefined,
  );
  assert.deepEqual(
    priorityOpenRoles(toOpenRoleItems(withoutBerkeley)).map((item) => [
      item.priority,
      item.id,
    ]),
    [
      [1, "q1-norcal-support"],
      [2, "q1-socal-support"],
      [3, "q1-city-los-angeles-chapter-lead"],
      [4, "q1-city-san-diego-chapter-lead"],
      [5, "q1-city-san-jose-chapter-lead"],
      [6, "q1-city-sacramento-chapter-lead"],
      [7, "q1-city-fresno-chapter-lead"],
    ],
  );
  const extra = Array.from({ length: 10 }, (_, index) => ({
    priority: index + 1,
    title: `Role ${index}`,
  })) as OpenRoleItem[];
  assert.equal(priorityOpenRoles(extra).length, PRIORITY_ROLE_LIMIT);
});

test("the open roles hash records the expanded list", () => {
  assert.equal(openRolesHash(false), "#open");
  assert.equal(openRolesHash(true), "#open/all");
  assert.equal(openRolesExpanded("#open"), false);
  assert.equal(openRolesExpanded("#open/all"), true);
  assert.equal(openRolesExpanded("#open/all/extra"), true);
  assert.equal(openRolesExpanded("#buildout/chart"), false);
  assert.equal(openRolesExpanded(""), false);
});

test("production shows Open roles and keeps the build-out behind preview", () => {
  const source = readFileSync(
    join(
      dirname(fileURLToPath(import.meta.url)),
      "../../components/atlas/AtlasExplorer.tsx",
    ),
    "utf8",
  );
  assert.match(source, /!preview && parsed\.view === "buildout"/);
  assert.match(source, /view === "open" \|\| \(preview && view === "buildout"\)/);
  assert.doesNotMatch(
    source,
    /parsed\.view === "open" \|\| parsed\.view === "buildout"/,
  );
  assert.doesNotMatch(source, /preview && \(view === "open" \|\| view === "buildout"\)/);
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
