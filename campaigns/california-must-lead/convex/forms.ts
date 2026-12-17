/*
 * What the website calls through the Convex browser client (assets/js/site.js):
 *   mutations forms:addSignup, forms:addCall, forms:addReport  ->  { ok: true } or { ok: false, error }
 *   query     forms:approvedReports                             ->  live list for the Report an Action page
 * Same rules as the old apps-script/Code.gs. These are public: anyone can call them, as anyone could post the
 * old forms, so every argument is checked here.
 */
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const ACTION_TYPES = ["Lobby meeting", "Social media post", "LTE/op-ed", "Other"];
const MAX_DESCRIPTION = 600;
const OFFICES = { governor: "Governor", assembly: "Assembly", senate: "Senate" } as const;
const TIME_ZONE = "America/Los_Angeles";

type Result = { ok: true; duplicate?: boolean } | { ok: false; error: string };
const text = v.optional(v.string());

// Spam checks every form carries: a hidden "website" field bots tend to fill in, and how long after page load
// the form was sent (under 1.5 s is a bot). Both are dropped silently, reporting success.
const botArgs = { website: text, elapsed: v.number() };
function isBot(a: { website?: string; elapsed: number }) {
  return !!a.website || a.elapsed < 1500;
}

function clean(value: string | undefined, max: number): string {
  return String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}

/** A district number from the form, or null if it isn't a real district (1-80 Assembly, 1-40 Senate). */
function district(value: string | undefined, max: number): number | null {
  const n = parseInt(String(value ?? ""), 10);
  return Number.isInteger(n) && n >= 1 && n <= max ? n : null;
}

export const addSignup = mutation({
  args: { first: text, last: text, name: text, email: text, zip: text, assembly: text, senate: text,
    otherDistricts: text, page: text, ...botArgs },
  handler: async (ctx, a): Promise<Result> => {
    if (isBot(a)) return { ok: true };
    let first = clean(a.first, 60);
    let last = clean(a.last, 80);
    if (!first && !last && a.name) { // older form with a single name box: split at the first space
      const parts = clean(a.name, 140).split(/\s+/);
      first = parts.shift() ?? "";
      last = parts.join(" ");
    }
    const email = clean(a.email, 200).toLowerCase();
    const zip = clean(a.zip, 5);
    if (!first || !last) return { ok: false, error: "Please enter your first and last name." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Please enter a valid email." };
    if (!/^\d{5}$/.test(zip)) return { ok: false, error: "Please enter a 5-digit ZIP code." };

    // Mutations run as transactions, so two sign-ups with the same email at once can't both get in.
    const existing = await ctx.db.query("signups").withIndex("by_email", (q) => q.eq("email", email)).first();
    if (existing) return { ok: true, duplicate: true };

    let otherDistricts = clean(a.otherDistricts, 80);
    if (!/^[ADS0-9 ,;]*$/.test(otherDistricts)) otherDistricts = "";
    await ctx.db.insert("signups", {
      first, last, email, zip,
      assembly: district(a.assembly, 80),
      senate: district(a.senate, 40),
      otherDistricts,
      page: clean(a.page, 60),
    });
    return { ok: true };
  },
});

/** A logged call ("Done" / "I made this call", kind "call") or a tap on "Call now" (kind "click"). */
export const addCall = mutation({
  args: { kind: v.union(v.literal("call"), v.literal("click")), office: v.string(), district: text, official: text,
    ...botArgs },
  handler: async (ctx, a): Promise<Result> => {
    if (isBot(a)) return { ok: true };
    if (!Object.hasOwn(OFFICES, a.office)) return { ok: false, error: "Unknown office." };
    const office = OFFICES[a.office as keyof typeof OFFICES];
    let d: number | null = null;
    if (a.office !== "governor") {
      d = district(a.district, a.office === "assembly" ? 80 : 40);
      if (d === null) return { ok: false, error: "Unknown district." };
    }
    await ctx.db.insert("calls", { kind: a.kind, office, district: d, official: clean(a.official, 80) });
    return { ok: true };
  },
});

export const addReport = mutation({
  args: { zip: text, type: text, description: text, assembly: text, senate: text, ...botArgs },
  handler: async (ctx, a): Promise<Result> => {
    if (isBot(a)) return { ok: true };
    const zip = clean(a.zip, 5);
    const type = clean(a.type, 40);
    const description = clean(a.description, MAX_DESCRIPTION);
    if (!/^\d{5}$/.test(zip)) return { ok: false, error: "Please enter a 5-digit ZIP code." };
    if (!ACTION_TYPES.includes(type)) return { ok: false, error: "Please choose a type of action." };
    if (description.length < 10) return { ok: false, error: "Please add a sentence or two about how it went." };
    await ctx.db.insert("reports", {
      zip, type, description,
      assembly: district(a.assembly, 80),
      senate: district(a.senate, 40),
      approved: false,
    });
    return { ok: true };
  },
});

/**
 * Approved reports, newest first, for the Report an Action page. Never includes the ZIP code.
 * The page subscribes to this, so approving, editing, or unapproving a report shows up on open pages at once.
 */
export const approvedReports = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("reports").withIndex("by_approved", (q) => q.eq("approved", true)).order("desc").take(500);
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
    return rows.map((r) => ({
      date: day.format(new Date(r._creationTime)), // yyyy-mm-dd
      assembly: r.assembly,
      senate: r.senate,
      type: r.type,
      description: r.description,
    }));
  },
});
