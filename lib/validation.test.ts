import assert from "node:assert/strict";
import test from "node:test";
import { isStructuredField, readText } from "./validation";

test("readText strips NUL, zero-width, and bidi controls before the length check", () => {
  assert.equal(readText("Ada\u0000 Lovelace", 120), "Ada Lovelace");
  assert.equal(readText("A\u200B\u200C\u200D\uFEFF", 10), "A");
  assert.equal(readText("go\u202Aleft\u202C\u2066x\u2069", 20), "goleftx");
  assert.equal(readText(`${"a".repeat(120)}\u200B`, 120), "a".repeat(120));
  assert.equal(readText("a".repeat(121), 120), null);
  assert.equal(readText(null, 10), "");
  assert.equal(isStructuredField(["Ada"]), true);
  assert.equal(isStructuredField({ name: "Ada" }), true);
  assert.equal(readText(["Ada"], 10), null);
  assert.equal(readText({ name: "Ada" }, 10), null);
});
