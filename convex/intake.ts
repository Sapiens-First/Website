import { ConvexError, v } from "convex/values";
import { mutation } from "./_generated/server";
import { campaignId, interestTopic } from "./schema";
import { upsertSupporter } from "./supporters";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailOf(value: string) {
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !emailPattern.test(email)) return null;
  return email;
}

function textOf(value: string | undefined, max: number) {
  if (value === undefined) return "";
  const text = value
    .replace(/[\u0000\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g, "")
    .trim();
  if (text.length > max) return null;
  return text;
}

export const registerInterest = mutation({
  args: { topic: interestTopic, email: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const email = emailOf(args.email);
    if (!email) throw new ConvexError({ code: "INVALID_EMAIL" });
    const existing = await ctx.db
      .query("interests")
      .withIndex("by_interest_email", (q) =>
        q.eq("interest", args.topic).eq("email", email),
      )
      .unique();
    if (existing) {
      await upsertSupporter(ctx, { email, live: true });
      return null;
    }
    await ctx.db.insert("interests", {
      interest: args.topic,
      email,
      createdAt: Date.now(),
    });
    await upsertSupporter(ctx, { email, live: true });
    return null;
  },
});

export const signCampaign = mutation({
  args: {
    campaign: campaignId,
    email: v.string(),
    name: v.optional(v.string()),
    zip: v.optional(v.string()),
    phone: v.optional(v.string()),
    agreed: v.boolean(),
    updates: v.boolean(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (args.agreed !== true)
      throw new ConvexError({ code: "AGREEMENT_REQUIRED" });
    const email = emailOf(args.email);
    const name = textOf(args.name, 120);
    const zip = textOf(args.zip, 20);
    const phone = textOf(args.phone, 30);
    if (!email || name === null || zip === null || phone === null)
      throw new ConvexError({ code: "INVALID_DETAILS" });
    const existing = await ctx.db
      .query("signatures")
      .withIndex("by_campaign_email", (q) =>
        q.eq("campaignId", args.campaign).eq("email", email),
      )
      .unique();
    if (existing) {
      await upsertSupporter(ctx, { email, live: false });
      return null;
    }
    await ctx.db.insert("signatures", {
      legacyId: crypto.randomUUID(),
      campaignId: args.campaign,
      email,
      ...(name ? { name } : {}),
      ...(zip ? { zip } : {}),
      ...(phone ? { phone } : {}),
      emailUpdates: args.updates,
      signedAt: Date.now(),
    });
    await upsertSupporter(ctx, { email, live: args.updates });
    return null;
  },
});
