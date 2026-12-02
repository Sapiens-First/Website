import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { readBuildOut, roleDisplayTitle } from "../atlas/build-out";
import { buildStatusOptions, priorityOpenRoles } from "../atlas/open-roles";
import { q1Draft } from "../atlas/q1-draft";
import {
  openRoleItems,
  roleInterestChoices,
  selectedRoleIds,
} from "./volunteer";

const LEAD_ID = "q1-city-berkeley-chapter-lead";
const PUBLIC_LINE =
  "San Francisco Bay Area Chapter Lead: open (interim lead in place)";

test("the first public opening is San Francisco Bay Area Chapter Lead and keeps its id", () => {
  const items = openRoleItems();
  const listed = priorityOpenRoles(items);
  const lead = items.find((item) => item.id === LEAD_ID);
  const choices = roleInterestChoices(items);
  const rows = readBuildOut([], { berkeley: true });
  const row = rows.find((item) => item.id === LEAD_ID);
  const draft = q1Draft({ berkeley: true });

  assert.equal(listed[0]?.id, LEAD_ID);
  assert.equal(listed[0]?.title, "San Francisco Bay Area Chapter Lead");
  assert.equal(lead?.outgoing, true);
  assert.equal(lead?.level, "Chapter lead");
  assert.equal(row?.title, "Chapter Lead");
  assert.equal(row?.city, "Berkeley");
  assert.equal(row?.fill_state, "filled");
  assert.equal(row?.outgoing, true);
  assert.equal(
    roleDisplayTitle("Chapter Lead", "Berkeley"),
    "San Francisco Bay Area Chapter Lead",
  );
  assert.equal(
    roleDisplayTitle("Community Lead", "Berkeley"),
    "Berkeley Community Lead",
  );
  assert.equal(choices[0]?.id, LEAD_ID);
  assert.equal(choices[0]?.group, "priority");
  assert.equal(choices[0]?.label, PUBLIC_LINE);
  assert.deepEqual(selectedRoleIds(LEAD_ID, choices), [LEAD_ID]);
  assert.equal(
    choices.some((choice) => choice.label.includes("Berkeley Chapter Lead")),
    false,
  );
  assert.equal(
    choices.some((choice) => choice.label.includes("Rohan")),
    false,
  );
  assert.equal(JSON.stringify(row).includes("Rohan"), false);
  assert.equal(JSON.stringify(lead).includes("Rohan"), false);
  assert.deepEqual(
    buildStatusOptions(items).map((option) => option.value),
    ["Open", "open (interim lead in place)"],
  );
  for (const id of [
    "q1-city-berkeley-campaigns-lead",
    "q1-city-berkeley-community-lead",
    "q1-city-berkeley-empowerment-lead",
  ]) {
    assert.equal(
      rows.some((item) => item.id === id),
      true,
      id,
    );
  }
  assert.equal(
    draft.circles.find((circle) => circle.liveId === "G-074")?.title,
    "San Francisco Bay Area Chapter",
  );
  assert.equal(
    draft.circles.find((circle) => circle.id === "q1-city-berkeley")?.title,
    "Berkeley Chapter",
  );
  const pill = readFileSync(
    new URL("../../components/atlas/open-roles/RoleRow.tsx", import.meta.url),
    "utf8",
  );
  assert.match(pill, /INTERIM_LEAD_STATUS/);
  assert.doesNotMatch(pill, /Replacement wanted/);
});
