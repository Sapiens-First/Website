import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { SAVE_FAILED } from "./volunteer";
import {
  catchVolunteerSubmit,
  volunteerFailureState,
  volunteerFallbackLink,
} from "./volunteer-fallback";

test("a thrown volunteer submit becomes the Google Form fallback", async () => {
  const failure = await catchVolunteerSubmit(async () => {
    throw new Error("network");
  });
  const expected = volunteerFailureState();
  assert.deepEqual(failure, expected);
  assert.equal(expected.message, SAVE_FAILED);
  assert.equal(expected.fallback, true);
  assert.match(
    volunteerFallbackLink.href,
    /^https:\/\/docs\.google\.com\/forms\//,
  );
  assert.equal(volunteerFallbackLink.label, "Use the Google Form");
  assert.equal(JSON.stringify(failure).includes("network"), false);
});

test("the form posts the server action and the action hides thrown errors", () => {
  const form = readFileSync(
    "components/no-tech-kings/VolunteerForm.tsx",
    "utf8",
  );
  assert.match(form, /useActionState\(submitVolunteer, empty\)/);
  const action = readFileSync(
    "app/(public)/no-tech-kings/volunteer/actions.ts",
    "utf8",
  );
  assert.match(action, /submit_volunteer: unexpected failure/);
  assert.equal(action.includes("error.message"), false);
  const boundary = readFileSync("app/(public)/no-tech-kings/error.tsx", "utf8");
  assert.match(boundary, /retry/);
  assert.match(boundary, /reset/);
  assert.match(boundary, /volunteerFallbackLink\.href/);
});

test("a successful volunteer submit is returned unchanged", async () => {
  const saved = { saved: true, message: "" };
  assert.deepEqual(await catchVolunteerSubmit(async () => saved), saved);
});
