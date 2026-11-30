import assert from "node:assert/strict";
import test from "node:test";
import { priorityOpenRoles, sortOpenRoles } from "../atlas/open-roles";
import {
  GENERAL_HELP,
  GENERAL_HELP_LABEL,
  ROLE_HELP,
  acceptVolunteer,
  openRoleItems,
  roleInterestChoices,
  selectedRoleIds,
  volunteerApplyPath,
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
  assert.equal(choices.length, 29);
  assert.deepEqual(
    choices.slice(0, 8).map((choice) => [choice.id, choice.label]),
    priority.map((role) => [role.id, role.title]),
  );
  assert.deepEqual(
    choices.slice(8, 28).map((choice) => [choice.id, choice.label]),
    rest.map((role) => [role.id, role.title]),
  );
  assert.equal(choices[0]?.label, "Berkeley Chapter Lead");
  assert.equal(choices.at(-1)?.id, GENERAL_HELP);
  assert.equal(choices.at(-1)?.label, GENERAL_HELP_LABEL);
  assert.equal(
    choices.some((choice) => choice.label === "Other"),
    false,
  );
  assert.equal(
    ROLE_HELP,
    "You can pick more than one. See open roles and what they involve: https://sapiensfirst.org/atlas#open",
  );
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
});
