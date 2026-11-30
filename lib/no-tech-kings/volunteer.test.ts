import assert from "node:assert/strict";
import test from "node:test";
import { priorityOpenRoles, sortOpenRoles } from "../atlas/open-roles";
import {
  GENERAL_HELP,
  GENERAL_HELP_LABEL,
  ROLE_HELP_LEAD,
  ROLE_HELP_URL,
  ROLE_LINK_TEXT,
  acceptVolunteer,
  atlasRoleId,
  openRoleItems,
  splitRolePicks,
  roleInterestChoices,
  selectedRoleIds,
  volunteerApplyPath,
  volunteerCopy,
  volunteerWritesEnabled,
} from "./volunteer";

test("role choices follow Atlas order and end with general help", () => {
  const items = openRoleItems();
  const choices = roleInterestChoices(items);
  const priority = priorityOpenRoles(items);
  const rest = sortOpenRoles(
    items.filter((item) => !priority.some((role) => role.id === item.id)),
  );
  assert.equal(items.length, 28);
  assert.equal(
    choices
      .filter((choice) => choice.group !== "general")
      .reduce((count, choice) => count + choice.ids.length, 0),
    28,
  );
  assert.deepEqual(
    choices
      .filter((choice) => choice.group === "priority")
      .map((choice) => [choice.id, choice.label]),
    priority.map((role) => [role.id, role.title]),
  );
  const labels = choices.map((choice) => choice.label);
  assert.equal(new Set(labels).size, labels.length);
  assert.equal(choices[0]?.label, "Berkeley Chapter Lead");
  assert.equal(choices.at(-1)?.id, GENERAL_HELP);
  assert.equal(choices.at(-1)?.label, GENERAL_HELP_LABEL);
  assert.equal(
    choices.some((choice) => choice.label === "Other"),
    false,
  );
  assert.equal(
    `${ROLE_HELP_LEAD}${ROLE_LINK_TEXT}.`,
    "You can pick more than one. See open roles and what they involve.",
  );
  assert.equal(ROLE_HELP_URL, "https://sapiensfirst.org/atlas#open");
  assert.equal(volunteerCopy.email, "What's your email?");
  assert.ok(rest.length > 0);
});

test("identical neighborhood titles collapse to the first role id", () => {
  const items = openRoleItems();
  const leads = sortOpenRoles(
    items.filter((item) => item.title === "San Francisco Neighborhood Lead"),
  );
  assert.equal(leads.length, 5);
  assert.deepEqual(
    leads.map((item) => item.circleTitle),
    [1, 2, 3, 4, 5].map((n) => `San Francisco Neighborhood ${n}`),
  );
  const choices = roleInterestChoices(items);
  const matches = choices.filter(
    (choice) => choice.label === "San Francisco Neighborhood Lead",
  );
  assert.equal(matches.length, 1);
  const choice = matches[0];
  assert.ok(choice);
  assert.equal(choice.id, leads[0]?.id);
  assert.deepEqual(
    choice.ids,
    leads.map((item) => item.id),
  );
  assert.equal(choice.label.includes("("), false);
  for (const id of choice.ids) {
    assert.deepEqual(selectedRoleIds(id, choices), [choice.id]);
  }
  assert.deepEqual(selectedRoleIds([choice.ids[2], choice.ids[4]], choices), [
    choice.id,
  ]);
});

test("role query accepts repeats, commas, and drops unknown ids", () => {
  const choices = roleInterestChoices(openRoleItems());
  assert.deepEqual(
    selectedRoleIds("q1-norcal-support, q1-socal-support", choices),
    ["q1-norcal-support", "q1-socal-support"],
  );
  assert.deepEqual(
    selectedRoleIds(["q1-norcal-support", "not-a-role", GENERAL_HELP], choices),
    ["q1-norcal-support", GENERAL_HELP],
  );
  assert.deepEqual(selectedRoleIds(undefined, choices), []);
  assert.equal(
    volunteerApplyPath("q1-norcal-support"),
    "/no-tech-kings/volunteer?role=q1-norcal-support",
  );
});

test("a dry run keeps role ids and does not write", () => {
  const choices = roleInterestChoices(openRoleItems());
  const form = new FormData();
  form.set("name", "Ada Lovelace");
  form.set("phone", "415-555-0100");
  form.set("email", "Ada@Example.com");
  form.append("join", "I want to host a gathering");
  form.append("role", "q1-norcal-support");
  form.append("role", GENERAL_HELP);
  form.append("role", "not-a-role");
  form.set("anything", "Hello");
  const result = acceptVolunteer(form, choices);
  assert.equal(result.ok, true);
  assert.equal(result.stored, false);
  assert.equal(volunteerWritesEnabled(), false);
  assert.deepEqual(result.roleIds, ["q1-norcal-support", null]);
  assert.equal(result.payload?.email, "ada@example.com");
  assert.deepEqual(result.payload?.roles, [
    { id: "q1-norcal-support", label: "NorCal Support" },
    { id: null, label: GENERAL_HELP_LABEL },
  ]);
  assert.deepEqual(result.payload?.joinIn, ["I want to host a gathering"]);
  assert.deepEqual(
    splitRolePicks(result.payload?.roles.map((role) => role.id) ?? []),
    { roleIds: [null], unmatchedRolePicks: ["q1-norcal-support"] },
  );
});

test("storage keeps live Atlas ids and fixture slugs apart", () => {
  assert.equal(atlasRoleId("q1-norcal-support"), null);
  assert.equal(atlasRoleId("G-010"), "G-010");
  assert.equal(atlasRoleId("general"), null);
  assert.deepEqual(
    splitRolePicks([
      "q1-norcal-support",
      "G-010",
      "general",
      "G-010",
      "  ",
      "q1-norcal-support",
      "not-a-role",
      "G-002",
      null,
      "has space",
    ]),
    {
      roleIds: ["G-010", "G-002", null],
      unmatchedRolePicks: ["q1-norcal-support", "not-a-role"],
    },
  );
  const many = Array.from({ length: 40 }, (_, index) => `q1-role-${index}`);
  const stored = splitRolePicks(many);
  assert.deepEqual(stored.roleIds, []);
  assert.equal(stored.unmatchedRolePicks.length, 30);
  assert.equal(stored.unmatchedRolePicks[0], "q1-role-0");
  assert.equal(stored.unmatchedRolePicks[29], "q1-role-29");
  const atlas = splitRolePicks(
    Array.from({ length: 40 }, (_, index) => `G-${index + 1}`),
  );
  assert.equal(atlas.roleIds.length, 30);
  assert.deepEqual(atlas.unmatchedRolePicks, []);
  assert.equal(atlas.roleIds[0], "G-1");
  assert.equal(atlas.roleIds[29], "G-30");
});
