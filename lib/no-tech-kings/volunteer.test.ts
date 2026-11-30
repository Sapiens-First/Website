import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { readBuildOut } from "../atlas/build-out";
import type { AtlasRow } from "../atlas/model";
import {
  priorityOpenRoles,
  sortOpenRoles,
  toOpenRoleItems,
} from "../atlas/open-roles";
import {
  addressKey,
  hashClientIp,
  ipHashForWrite,
  issueOpenedToken,
  MAX_FILL_MS,
  reviewSubmission,
  submissionSecrets,
} from "./volunteer-guard";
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
  volunteerFormLive,
  volunteerPayload,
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

function readyForm() {
  const form = new FormData();
  form.set("name", "Ada Lovelace");
  form.set("phone", "415-555-0100");
  form.set("email", "ada@example.com");
  form.append("join", "I want to host a gathering");
  form.set("opened", String(Date.now() - 5000));
  return form;
}

test("field limits reject oversized or mistyped input", () => {
  const choices = roleInterestChoices(openRoleItems());
  const tooLong = readyForm();
  tooLong.set("name", "A".repeat(121));
  assert.equal(volunteerPayload(tooLong, choices).ok, false);
  const badPhone = readyForm();
  badPhone.set("phone", "call-me");
  assert.equal(volunteerPayload(badPhone, choices).ok, false);
  const badEmail = readyForm();
  badEmail.set("email", "not-an-email");
  assert.equal(volunteerPayload(badEmail, choices).ok, false);
  const longNote = readyForm();
  longNote.set("anything", "x".repeat(2001));
  assert.equal(volunteerPayload(longNote, choices).ok, false);
  const longOther = readyForm();
  longOther.set("joinOther", "y".repeat(161));
  assert.equal(volunteerPayload(longOther, choices).ok, false);
  const unknownJoin = readyForm();
  unknownJoin.delete("join");
  unknownJoin.append("join", "<script>");
  assert.equal(volunteerPayload(unknownJoin, choices).ok, false);
});

test("a file upload in a text field is rejected", () => {
  const choices = roleInterestChoices(openRoleItems());
  const form = readyForm();
  form.append("role", new Blob(["nope"]), "note.txt");
  const parsed = volunteerPayload(form, choices);
  assert.equal(parsed.ok, false);
  if (parsed.ok) return;
  assert.equal(parsed.message, "Check your answers.");
});

test("duplicate join choices are stored once", () => {
  const choices = roleInterestChoices(openRoleItems());
  const form = readyForm();
  form.append("join", "I want to host a gathering");
  form.append("join", "I want to join a working group");
  const parsed = volunteerPayload(form, choices);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.deepEqual(parsed.payload.joinIn, [
    "I want to host a gathering",
    "I want to join a working group",
  ]);
});

const secret = "test-secret";

function signed(now: number, age: number) {
  return issueOpenedToken(now - age, secret);
}

test("a honeypot is ignored and the signed fill time is checked", () => {
  const now = 1_700_000_000_000;
  const filled = new FormData();
  filled.set("company", "Acme");
  filled.set("opened", signed(now, 10_000));
  assert.equal(reviewSubmission(filled, now, secret), "honeypot");
  const fast = new FormData();
  fast.set("opened", signed(now, 500));
  assert.equal(reviewSubmission(fast, now, secret), "too-fast");
  const missing = new FormData();
  assert.equal(reviewSubmission(missing, now, secret), "too-fast");
  const forged = new FormData();
  forged.set("opened", `${now - 10_000}.${"ab".repeat(32)}`);
  assert.equal(reviewSubmission(forged, now, secret), "too-fast");
  const unsigned = new FormData();
  assert.equal(reviewSubmission(unsigned, now), "ok");
  const ok = new FormData();
  ok.set("company", "  ");
  ok.set("opened", signed(now, 4000));
  assert.equal(reviewSubmission(ok, now, secret), "ok");
  const stale = new FormData();
  stale.set("opened", signed(now, MAX_FILL_MS + 1));
  assert.equal(reviewSubmission(stale, now, secret), "expired");
  const fresh = new FormData();
  fresh.set("opened", issueOpenedToken(now, secret));
  assert.notEqual(fresh.get("opened"), issueOpenedToken(now + 5, secret));
  const stamp = String(now - 4000);
  const mac = createHmac("sha256", secret).update(stamp).digest("hex");
  assert.equal(issueOpenedToken(now - 4000, secret), `${stamp}.${mac}`);
});

test("production fails closed when the fill-time secret is missing", () => {
  for (const secret of [undefined, "", "   "]) {
    const plan = submissionSecrets("production", secret);
    assert.equal(plan.fillTime, "closed");
    if (plan.fillTime !== "closed") continue;
    assert.equal(
      plan.log,
      "submit_volunteer: VOLUNTEER_FORM_SECRET is not set",
    );
    assert.equal(plan.log.includes("secret-value"), false);
  }
  assert.equal(submissionSecrets("preview", "").fillTime, "skip");
  assert.equal(submissionSecrets("development", undefined).fillTime, "skip");
  assert.equal(submissionSecrets(undefined, undefined).fillTime, "skip");
  assert.equal(
    submissionSecrets("production", "secret-value").fillTime,
    "check",
  );
});

test("production fails closed when the ip hash secret is missing", () => {
  for (const secret of [undefined, "", "   "]) {
    const plan = submissionSecrets("production", secret);
    assert.equal(plan.ipHash, "closed");
    if (plan.ipHash !== "closed") continue;
    assert.equal(
      plan.log,
      "submit_volunteer: VOLUNTEER_FORM_SECRET is not set",
    );
  }
  const skipped = submissionSecrets("preview", "");
  assert.equal(skipped.ipHash, "skip");
  assert.equal("secret" in skipped, false);
  const ready = submissionSecrets("production", "secret-value");
  assert.equal(ready.ipHash, "hash");
  if (ready.ipHash !== "hash") return;
  assert.equal(ready.secret, "secret-value");
  assert.equal(hashClientIp(ready.secret, "203.0.113.8")?.length, 64);
});

test("ipv6 addresses hash by their 64-bit prefix", () => {
  const left = hashClientIp(secret, "2001:db8:85a3:1::1");
  const right = hashClientIp(secret, "2001:db8:85a3:1:ffff::9");
  const other = hashClientIp(secret, "2001:db8:85a3:2::1");
  assert.equal(left, right);
  assert.notEqual(left, other);
  assert.equal(addressKey("2001:db8:85a3:1::1"), "2001:db8:85a3:1");
  assert.equal(addressKey("::ffff:203.0.113.8"), "203.0.113.8");
  assert.equal(left?.includes(":"), false);
});

test("production refuses a null ip hash", () => {
  const refused = ipHashForWrite({
    env: "production",
    secret,
    forwardedFor: null,
  });
  assert.equal(refused.kind, "refused");
  const omitted = ipHashForWrite({
    env: "preview",
    secret,
    forwardedFor: null,
  });
  assert.equal(omitted.kind, "omit");
  const hashed = ipHashForWrite({
    env: "production",
    secret,
    forwardedFor: "203.0.113.8",
  });
  assert.equal(hashed.kind, "hash");
});

test("the ip hash uses the first hop and never returns the address", () => {
  const hash = hashClientIp(secret, "203.0.113.8, 10.0.0.1");
  assert.equal(hash?.length, 64);
  assert.match(hash ?? "", /^[0-9a-f]+$/);
  assert.equal(hash?.includes("203.0.113.8"), false);
  assert.equal(hashClientIp(undefined, "203.0.113.8"), null);
  assert.equal(hashClientIp(secret, null), null);
  assert.equal(hashClientIp(secret, "203.0.113.8"), hash);
});

test("the form flag is off until VOLUNTEER_WRITES is on", () => {
  assert.equal(volunteerFormLive(undefined), false);
  assert.equal(volunteerFormLive("off"), false);
  assert.equal(volunteerFormLive("on"), true);
  assert.equal(volunteerWritesEnabled("production", "on"), true);
  assert.equal(volunteerWritesEnabled("production", undefined), false);
  assert.equal(volunteerWritesEnabled("preview", "on"), false);
  assert.equal(volunteerWritesEnabled("development", "on"), false);
  assert.equal(volunteerWritesEnabled(undefined, "on"), false);
});

function atlasRow(
  row: Partial<AtlasRow> & Pick<AtlasRow, "ID" | "Name" | "Type">,
): AtlasRow {
  return {
    Purpose: "",
    Status: "Active",
    Accountabilities: "",
    "Parent Circle ID": "",
    ...row,
  };
}

test("fixture roles map onto the live G- ids Governance named", () => {
  const circles = [
    ["G-070", "CA State Committee"],
    ["G-074", "San Francisco Bay Area Chapter"],
    ["G-076", "Sacramento Chapter"],
    ["G-200", "Los Angeles Chapter"],
    ["G-201", "San Jose Chapter"],
    ["G-202", "Long Beach Chapter"],
    ["G-203", "Oakland Chapter"],
  ] as const;
  const roles = [
    ["G-084", "NorCal Support", "G-070"],
    ["G-085", "SoCal Support", "G-070"],
    ["G-086", "Community Lead", "G-074"],
    ["G-087", "Empowerment Lead", "G-074"],
    ["G-088", "Campaigns Lead", "G-074"],
    ["G-090", "Chapter Lead", "G-200"],
    ["G-092", "Chapter Lead", "G-201"],
    ["G-094", "Chapter Lead", "G-202"],
    ["G-096", "Chapter Lead", "G-203"],
    ["G-077", "Chapter Lead", "G-076"],
  ] as const;
  const live: AtlasRow[] = [
    ...circles.map(([ID, Name]) => atlasRow({ ID, Name, Type: "Circle" })),
    ...roles.map(([ID, Name, parent]) =>
      atlasRow({ ID, Name, Type: "Role", "Parent Circle ID": parent }),
    ),
  ];
  const byId = new Map(
    toOpenRoleItems(readBuildOut(live, { berkeley: true })).map((item) => [
      item.id,
      item,
    ]),
  );
  assert.equal(byId.get("G-077")?.title, "Sacramento Chapter Lead");
  assert.equal(byId.get("G-084")?.title, "NorCal Support");
  assert.equal(byId.get("G-085")?.title, "SoCal Support");
  assert.equal(byId.get("G-086")?.title, "San Francisco Community Lead");
  assert.equal(byId.get("G-087")?.title, "San Francisco Empowerment Lead");
  assert.equal(byId.get("G-088")?.title, "San Francisco Campaigns Lead");
  assert.equal(byId.get("G-090")?.title, "Los Angeles Chapter Lead");
  assert.equal(byId.get("G-092")?.title, "San Jose Chapter Lead");
  assert.equal(byId.get("G-094")?.title, "Long Beach Chapter Lead");
  assert.equal(byId.get("G-096")?.title, "Oakland Chapter Lead");
  assert.equal(byId.has("q1-city-berkeley-chapter-lead"), true);
  assert.equal(
    [...byId.keys()].some(
      (id) => id.startsWith("G-") && id.includes("berkeley"),
    ),
    false,
  );
});
