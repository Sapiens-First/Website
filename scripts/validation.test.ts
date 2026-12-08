import { describe, expect, it } from "vitest";
import { readEmail, readText } from "@/lib/validation";

describe("readEmail", () => {
  it("accepts and trims a valid address", () => {
    expect(readEmail("  ada@example.org ")).toBe("ada@example.org");
  });

  it.each([
    null,
    undefined,
    "",
    "no-at.org",
    "a@b",
    "a b@c.org",
    ["a@b.org"],
    { email: "a@b.org" },
  ])("rejects %j", (value) => expect(readEmail(value)).toBeNull());

  it("rejects addresses longer than 254 characters", () => {
    expect(readEmail(`${"a".repeat(250)}@b.org`)).toBeNull();
  });
});

describe("readText", () => {
  it("returns an empty string for missing values", () => {
    expect(readText(null, 10)).toBe("");
    expect(readText(undefined, 10)).toBe("");
  });

  it("strips hidden characters and trims", () => {
    expect(readText(" a​b‮ ", 10)).toBe("ab");
  });

  it("rejects text over the limit and non-strings", () => {
    expect(readText("abcdef", 5)).toBeNull();
    expect(readText(42, 5)).toBeNull();
    expect(readText(["a"], 5)).toBeNull();
  });
});
