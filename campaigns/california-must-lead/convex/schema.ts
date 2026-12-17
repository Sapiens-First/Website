/*
 * The database. Each table stands in for a tab of the old Google Sheet. Every row also gets
 * _creationTime (when it arrived) from Convex, which replaces the sheet's Timestamp column.
 */
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// A district number (1-80 Assembly, 1-40 Senate), or null when unknown / not applicable.
const district = v.union(v.number(), v.null());

export default defineSchema({
  // Email sign-ups. Assembly/Senate hold the district covering most of the ZIP; if the ZIP crosses district
  // lines, otherDistricts lists the rest (e.g. "AD 42, 44; SD 27"). One row per email.
  signups: defineTable({
    first: v.string(),
    last: v.string(),
    email: v.string(), // lower-cased
    zip: v.string(),
    assembly: district,
    senate: district,
    otherDistricts: v.string(),
    page: v.string(),
  }).index("by_email", ["email"]),

  // The old Calls and Call Clicks tabs in one table. kind "call" = someone clicked Done / "I made this call";
  // kind "click" = someone tapped Call now, the phone number, or opened the email. Nothing about the person is stored.
  calls: defineTable({
    kind: v.union(v.literal("call"), v.literal("click")),
    office: v.union(v.literal("Governor"), v.literal("Assembly"), v.literal("Senate")),
    district, // null for the Governor
    official: v.string(),
  }).index("by_kind", ["kind"]),

  // Action reports from the (currently hidden) Report an Action page. Shown on the site only once approved.
  reports: defineTable({
    zip: v.string(),
    assembly: district,
    senate: district,
    type: v.string(),
    description: v.string(),
    approved: v.boolean(),
  }).index("by_approved", ["approved"]),
});
