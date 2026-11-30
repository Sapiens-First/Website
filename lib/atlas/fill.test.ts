import assert from "node:assert/strict";
import test from "node:test";
import {
  chartGovernance,
  fillMarks,
  readBuildOut,
  saplingIds,
} from "./build-out";
import {
  assumedWithin,
  atlasPreviewExtras,
  deriveFillState,
  type FillRole,
} from "./fill";
import { q1Draft } from "./q1-draft";

function role(partial: Partial<FillRole> & Pick<FillRole, "id">): FillRole {
  return {
    status: "Active",
    assigned: false,
    parentRoleId: null,
    entry: false,
    ...partial,
  };
}

test("a current Active assignment is filled", () => {
  const lead = role({ id: "lead", assigned: true, entry: true });
  assert.equal(deriveFillState(lead, new Map([[lead.id, lead]])), "filled");
});

test("an entry role with no assignment is open", () => {
  const lead = role({ id: "lead", entry: true, status: "Planned" });
  assert.equal(deriveFillState(lead, new Map([[lead.id, lead]])), "open");
});

test("a child stays on the roadmap until its parent is filled", () => {
  const lead = role({ id: "lead", entry: true, status: "Planned" });
  const child = role({ id: "child", parentRoleId: "lead", status: "Planned" });
  const roles = new Map([
    [lead.id, lead],
    [child.id, child],
  ]);
  assert.equal(deriveFillState(child, roles), "roadmap");
  lead.assigned = true;
  lead.status = "Active";
  assert.equal(deriveFillState(child, roles), "open");
});

test("only the San Francisco chapter lead is held, and it has no name", () => {
  const draft = q1Draft();
  const held = draft.roles.filter((item) => item.assigned);
  assert.equal(held.length, 1);
  assert.equal(held[0]?.title, "Chapter Lead");
  assert.equal(held[0]?.status, "Active");
  assert.match(held[0]?.purpose ?? "", /San Francisco/);
  assert.equal(held[0]?.recently_assumed, false);
  assert.ok(!("holder" in held[0]!));
  assert.ok(
    draft.roles
      .filter((item) => item !== held[0])
      .every((item) => item.status === "Planned" && !item.assigned),
  );
});

test("Governance counts: 92 fillable, 24 open, 1 filled, 67 roadmap, 33 circles", () => {
  const rows = readBuildOut();
  const roles = rows.filter((row) => row.type === "Role");
  const circles = rows.filter((row) => row.type === "Circle");
  const root = rows.find((row) => row.id === "G-083");
  assert.equal(roles.length, 92);
  assert.equal(circles.length, 33);
  assert.equal(root?.title, "California No Tech Kings");
  assert.equal(root?.type, "Circle");
  assert.equal(root?.parent_circle_id, null);
  assert.equal(
    rows.filter((row) => row.type === "Role" && row.parent_circle_id === "G-083")
      .length,
    0,
  );
  assert.equal(rows.find((row) => row.id === "G-070")?.parent_circle_id, "G-083");
  assert.equal(rows.find((row) => row.id === "G-073")?.parent_circle_id, "G-083");
  assert.equal(roles.filter((row) => row.fill_state === "open").length, 24);
  assert.equal(roles.filter((row) => row.fill_state === "roadmap").length, 67);
  assert.equal(roles.filter((row) => row.fill_state === "filled").length, 1);
  assert.equal(saplingIds(rows).length, 0);
  assert.ok(circles.every((row) => row.fill_state === null));
  const sfLead = roles.find((row) =>
    row.purpose.startsWith("Lead the San Francisco chapter"),
  );
  assert.equal(sfLead?.fill_state, "filled");
  const sacLead = roles.find((row) =>
    row.purpose.startsWith("Lead the Sacramento chapter"),
  );
  assert.equal(sacLead?.fill_state, "open");
  assert.equal(
    roles.find(
      (row) =>
        row.title === "Community Lead" && row.purpose.includes("San Francisco"),
    )?.fill_state,
    "open",
  );
  assert.equal(
    roles.find(
      (row) =>
        row.title === "Neighborhood Lead" &&
        row.purpose.includes("San Francisco"),
    )?.fill_state,
    "open",
  );
  assert.equal(
    roles.find(
      (row) =>
        row.title === "Neighborhood Co-lead" &&
        row.purpose.includes("San Francisco"),
    )?.fill_state,
    "roadmap",
  );
  assert.equal(
    roles.find(
      (row) =>
        row.title === "Community Lead" && row.purpose.includes("Los Angeles"),
    )?.fill_state,
    "roadmap",
  );
  assert.equal(
    roles.some((row) => row.purpose.includes("Draft wording")),
    false,
  );
  assert.equal(
    roles.some((row) => row.title === "NorCal Support"),
    true,
  );
});

test("a public Redacted label does not fill Sacramento", () => {
  const rows = readBuildOut([
    {
      ID: "G-076",
      Name: "Sacramento Chapter",
      Type: "Circle",
      Status: "Active",
      Purpose: "",
      "Parent Circle ID": "G-073",
    },
    {
      ID: "G-077",
      Name: "Chapter Lead",
      Type: "Role",
      Status: "Active",
      Purpose: "Lead Sacramento.",
      Accountabilities: "",
      "Parent Circle ID": "G-076",
      Assignee: "Redacted",
    },
  ]);
  assert.equal(rows.find((row) => row.id === "G-077")?.fill_state, "open");
});

test("Berkeley is optional and adds four fillable roles", () => {
  const rows = readBuildOut([], { berkeley: true });
  assert.equal(rows.filter((row) => row.type === "Role").length, 96);
  assert.equal(rows.filter((row) => row.type === "Circle").length, 34);
  const lead = rows.find((row) => row.id === "q1-city-berkeley-chapter-lead");
  assert.equal(lead?.outgoing, true);
  assert.equal(lead?.fill_state, "filled");
  assert.equal(lead?.city, "Berkeley");
  assert.equal(lead?.region, "NorCal");
  assert.equal(
    rows.filter((row) => row.outgoing).map((row) => row.id).join(","),
    "q1-city-berkeley-chapter-lead",
  );
  const plain = readBuildOut();
  assert.ok(
    plain
      .filter((row) => row.type === "Role")
      .every((row) => row.outgoing === false),
  );
});

test("draft roles merge onto a live circle and role by title", () => {
  const rows = readBuildOut([
    {
      ID: "G-083",
      Name: "California No Tech Kings",
      Type: "Circle",
      Status: "Active",
      Purpose: "The California campaign.",
      "Parent Circle ID": "G-001",
    },
    {
      ID: "G-070",
      Name: "CA State Committee",
      Type: "Circle",
      Status: "Active",
      Purpose: "Lead California.",
      "Parent Circle ID": "G-001",
    },
    {
      ID: "G-073",
      Name: "California Chapters",
      Type: "Circle",
      Status: "Active",
      Purpose: "",
      "Parent Circle ID": "G-001",
    },
    {
      ID: "G-074",
      Name: "San Francisco Bay Area Chapter",
      Type: "Circle",
      Status: "Active",
      Purpose: "The bay.",
      "Parent Circle ID": "G-073",
    },
    {
      ID: "G-075",
      Name: "Chapter Lead",
      Type: "Role",
      Status: "Active",
      Purpose: "Lead the bay.",
      Accountabilities: "Hold the chapter.",
      "Parent Circle ID": "G-074",
      Assignee: "Redacted",
    },
    {
      ID: "G-071",
      Name: "Policy Director",
      Type: "Role",
      Status: "Active",
      Purpose: "State policy.",
      Accountabilities: "Track policy.",
      "Parent Circle ID": "G-070",
    },
  ]);
  const lead = rows.find(
    (row) => row.id === "G-075",
  );
  assert.equal(lead?.title, "Chapter Lead");
  assert.equal(lead?.fill_state, "filled");
  assert.equal(lead?.purpose, "Lead the bay.");
  assert.equal(lead?.recently_assumed, false);
  assert.equal(lead?.parent_circle_id, "G-074");
  const root = rows.find((row) => row.id === "G-083");
  assert.equal(root?.purpose, "The California campaign.");
  assert.equal(root?.parent_circle_id, null);
  assert.equal(
    rows.some((row) => row.title === "Policy Director"),
    false,
  );
  const committee = rows.find((row) => row.id === "G-070");
  assert.equal(committee?.parent_circle_id, "G-083");
  const chart = chartGovernance(rows, [
    {
      ID: "G-071",
      Name: "Policy Director",
      Type: "Role",
      Status: "Active",
      Purpose: "State policy.",
      Accountabilities: "Track policy.",
      "Parent Circle ID": "G-070",
    },
  ]);
  const staff = chart.find((row) => row.ID === "G-071");
  assert.equal(staff?.Name, "Policy Director");
  assert.equal(staff?.["Person name"], undefined);
  assert.equal(fillMarks(rows)["G-071"], undefined);
  assert.equal(fillMarks(rows)["G-075"], "filled");
  assert.equal(saplingIds(rows).includes("G-071"), false);
  const chartLead = chart.find((row) => row.ID === "G-075");
  assert.equal(chartLead?.Status, "Planned");
  assert.equal(chartLead?.Name, "San Francisco Chapter Lead");
  assert.equal(chartLead?.["Person name"], undefined);
  assert.equal(
    chart.find((row) => row.ID === "G-070")?.["Parent Circle ID"],
    "G-083",
  );
  assert.equal(
    chart.find((row) => row.ID === "G-083")?.["Parent Circle ID"],
    "",
  );
  assert.equal(
    chart.find((row) => row.ID === "G-074")?.["Parent Circle ID"],
    "G-073",
  );
});

test("a sapling is only the past 14 days, and only a build-out flag", () => {
  assert.equal(assumedWithin("2026-11-20", "2026-11-28"), true);
  assert.equal(assumedWithin("2026-11-14", "2026-11-28"), true);
  assert.equal(assumedWithin("2026-11-13", "2026-11-28"), false);
  assert.equal(assumedWithin("2026-11-29", "2026-11-28"), false);
  const rows = readBuildOut();
  rows[rows.length - 1] = {
    ...rows[rows.length - 1],
    type: "Role",
    recently_assumed: true,
  };
  assert.deepEqual(saplingIds(rows), [rows[rows.length - 1].id]);
});

test("preview extras stay off production", () => {
  assert.equal(atlasPreviewExtras("production"), false);
  assert.equal(atlasPreviewExtras("preview"), true);
  assert.equal(atlasPreviewExtras("development"), true);
  assert.equal(atlasPreviewExtras(undefined), true);
});
