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

test("fixture roles stay Planned, with no holders", () => {
  const draft = q1Draft();
  assert.ok(draft.roles.every((item) => item.status === "Planned"));
  assert.ok(draft.roles.every((item) => !item.assigned && !item.recently_assumed));
});

test("no holders: 92 fillable, 17 open, 75 roadmap, 32 circles", () => {
  const rows = readBuildOut();
  const roles = rows.filter((row) => row.type === "Role");
  const circles = rows.filter((row) => row.type === "Circle");
  assert.equal(roles.length, 92);
  assert.equal(circles.length, 32);
  assert.equal(roles.filter((row) => row.fill_state === "open").length, 17);
  assert.equal(roles.filter((row) => row.fill_state === "roadmap").length, 75);
  assert.equal(roles.filter((row) => row.fill_state === "filled").length, 0);
  assert.equal(saplingIds(rows).length, 0);
  assert.ok(circles.every((row) => row.fill_state === null));
});

test("Berkeley is optional and adds four fillable roles", () => {
  const rows = readBuildOut([], { berkeley: true });
  assert.equal(rows.filter((row) => row.type === "Role").length, 96);
  assert.equal(rows.filter((row) => row.type === "Circle").length, 33);
});

test("draft roles merge onto a live circle and role by title", () => {
  const rows = readBuildOut([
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
      ID: "G-SF",
      Name: "San Francisco Bay Area Chapter",
      Type: "Circle",
      Status: "Active",
      Purpose: "The bay.",
      "Parent Circle ID": "G-073",
    },
    {
      ID: "G-SFL",
      Name: "Chapter Lead",
      Type: "Role",
      Status: "Active",
      Purpose: "Lead the bay.",
      Accountabilities: "Hold the chapter.",
      "Parent Circle ID": "G-SF",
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
    (row) => row.title === "Chapter Lead" && row.region === "San Francisco",
  );
  assert.equal(lead?.id, "G-SFL");
  assert.equal(lead?.fill_state, "open");
  assert.equal(lead?.purpose, "Lead the bay.");
  assert.equal(lead?.recently_assumed, false);
  assert.equal(
    rows.some((row) => row.title === "Policy Director"),
    false,
  );
  const committee = rows.find((row) => row.id === "G-070");
  assert.equal(committee?.parent_circle_id, "G-001");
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
  assert.equal(fillMarks(rows)["G-SFL"], "open");
  assert.equal(saplingIds(rows).includes("G-071"), false);
  const chartLead = chart.find((row) => row.ID === "G-SFL");
  assert.equal(chartLead?.Status, "Planned");
  assert.equal(
    chart.find((row) => row.ID === "G-070")?.["Parent Circle ID"],
    "",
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
