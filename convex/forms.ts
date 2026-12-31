import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { currentMember } from "./model";
import { upsertSupporter } from "./supporters";

export const ACTION_TYPES = [
  "Lobby meeting",
  "Social media post",
  "LTE/op-ed",
  "Other",
];
const MAX_DESCRIPTION = 600;
const OFFICES = {
  governor: "Governor",
  assembly: "Assembly",
  senate: "Senate",
} as const;
const TIME_ZONE = "America/Los_Angeles";

type Result = { ok: true } | { ok: false; error: string };
type SignupResult =
  { ok: true; signupId?: Id<"signups"> } | { ok: false; error: string };
const text = v.optional(v.string());
const failure = v.object({ ok: v.literal(false), error: v.string() });

const botArgs = { website: text, elapsed: v.number() };
function isBot(a: { website?: string; elapsed: number }) {
  return !!a.website || a.elapsed < 1500;
}

function clean(value: string | undefined, max: number): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .trim()
    .slice(0, max);
}

function district(value: string | undefined, max: number): number | null {
  const n = parseInt(String(value ?? ""), 10);
  return Number.isInteger(n) && n >= 1 && n <= max ? n : null;
}

export const addSignup = mutation({
  args: {
    first: text,
    last: text,
    name: text,
    email: text,
    zip: text,
    assembly: text,
    senate: text,
    otherDistricts: text,
    page: text,
    ...botArgs,
  },
  returns: v.union(
    v.object({ ok: v.literal(true), signupId: v.optional(v.id("signups")) }),
    failure,
  ),
  handler: async (ctx, a): Promise<SignupResult> => {
    if (isBot(a)) return { ok: true };
    let first = clean(a.first, 60);
    let last = clean(a.last, 80);
    if (!first && !last && a.name) {
      const parts = clean(a.name, 140).split(/\s+/);
      first = parts.shift() ?? "";
      last = parts.join(" ");
    }
    const email = clean(a.email, 200).toLowerCase();
    const zip = clean(a.zip, 5);
    if (!first || !last)
      return { ok: false, error: "Please enter your first and last name." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return { ok: false, error: "Please enter a valid email." };
    if (!/^\d{5}$/.test(zip))
      return { ok: false, error: "Please enter a 5-digit ZIP code." };

    const member = await currentMember(ctx);
    const userId = member?.user.email === email ? member.user._id : undefined;
    const existing = await ctx.db
      .query("signups")
      .withIndex("by_email", (q) => q.eq("email", email))
      .first();
    if (existing) {
      if (userId && !existing.userId)
        await ctx.db.patch(existing._id, { userId });
      await upsertSupporter(ctx, { email, live: true });
      return { ok: true, signupId: existing._id };
    }

    let otherDistricts = clean(a.otherDistricts, 80);
    if (!/^[ADS0-9 ,;]*$/.test(otherDistricts)) otherDistricts = "";
    const signupId = await ctx.db.insert("signups", {
      first,
      last,
      email,
      zip,
      assembly: district(a.assembly, 80),
      senate: district(a.senate, 40),
      otherDistricts,
      page: clean(a.page, 60),
      ...(userId ? { userId } : {}),
    });
    await upsertSupporter(ctx, { email, live: true });
    return { ok: true, signupId };
  },
});

export const addCall = mutation({
  args: {
    kind: v.union(v.literal("call"), v.literal("click")),
    office: v.string(),
    district: text,
    official: text,
    signup: text,
    ...botArgs,
  },
  returns: v.union(v.object({ ok: v.literal(true) }), failure),
  handler: async (ctx, a): Promise<Result> => {
    if (isBot(a)) return { ok: true };
    if (!Object.hasOwn(OFFICES, a.office))
      return { ok: false, error: "Unknown office." };
    const office = OFFICES[a.office as keyof typeof OFFICES];
    let d: number | null = null;
    if (a.office !== "governor") {
      d = district(a.district, a.office === "assembly" ? 80 : 40);
      if (d === null) return { ok: false, error: "Unknown district." };
    }
    const signupId = a.signup ? ctx.db.normalizeId("signups", a.signup) : null;
    const signup = signupId ? await ctx.db.get(signupId) : null;
    const member = await currentMember(ctx);
    await ctx.db.insert("calls", {
      kind: a.kind,
      office,
      district: d,
      official: clean(a.official, 80),
      ...(signup ? { signupId: signup._id } : {}),
      ...(member ? { userId: member.user._id } : {}),
    });
    return { ok: true };
  },
});

export const addReport = mutation({
  args: {
    zip: text,
    type: text,
    description: text,
    assembly: text,
    senate: text,
    ...botArgs,
  },
  returns: v.union(v.object({ ok: v.literal(true) }), failure),
  handler: async (ctx, a): Promise<Result> => {
    if (isBot(a)) return { ok: true };
    const zip = clean(a.zip, 5);
    const type = clean(a.type, 40);
    const description = clean(a.description, MAX_DESCRIPTION);
    if (!/^\d{5}$/.test(zip))
      return { ok: false, error: "Please enter a 5-digit ZIP code." };
    if (!ACTION_TYPES.includes(type))
      return { ok: false, error: "Please choose a type of action." };
    if (description.length < 10)
      return {
        ok: false,
        error: "Please add a sentence or two about how it went.",
      };
    await ctx.db.insert("reports", {
      zip,
      type,
      description,
      assembly: district(a.assembly, 80),
      senate: district(a.senate, 40),
      approved: false,
    });
    return { ok: true };
  },
});

const approvedReport = v.object({
  date: v.string(),
  assembly: v.union(v.number(), v.null()),
  senate: v.union(v.number(), v.null()),
  type: v.string(),
  description: v.string(),
});

export const approvedReports = query({
  args: {},
  returns: v.array(approvedReport),
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("reports")
      .withIndex("by_approved", (q) => q.eq("approved", true))
      .order("desc")
      .take(500);
    const day = new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return rows.map((r) => ({
      date: day.format(new Date(r._creationTime)),
      assembly: r.assembly,
      senate: r.senate,
      type: r.type,
      description: r.description,
    }));
  },
});
