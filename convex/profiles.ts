import { ConvexError, v } from "convex/values";
import type { WithoutSystemFields } from "convex/server";
import { mutation, query } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { currentMember, requireMember } from "./model";
import { upsertSupporter } from "./supporters";
import {
  AGREEMENT_VERSION,
  isProfileComplete,
  validateProfile,
} from "../lib/members/profile";

const nullableText = v.union(v.string(), v.null());

const memberResult = v.object({
  id: v.string(),
  email: nullableText,
  suggestedName: nullableText,
  image: nullableText,
  profile: v.object({
    full_name: nullableText,
    country_code: nullableText,
    postal_code: nullableText,
    phone: nullableText,
    city: nullableText,
    region: nullableText,
    address: nullableText,
    agreement_version: nullableText,
  }),
});

function snakeProfile(profile: Doc<"profiles">) {
  return {
    full_name: profile.fullName ?? null,
    country_code: profile.countryCode ?? null,
    postal_code: profile.postalCode ?? null,
    phone: profile.phone ?? null,
    city: profile.city ?? null,
    region: profile.region ?? null,
    address: profile.address ?? null,
    agreement_version: profile.agreementVersion ?? null,
  };
}

function present(user: Doc<"users">, profile: Doc<"profiles">) {
  return {
    id: profile.legacyId,
    email: profile.primaryEmail ?? null,
    suggestedName: user.name ?? null,
    image: user.image ?? null,
    profile: snakeProfile(profile),
  };
}

function optional(value: string) {
  return value ? value : undefined;
}

export const current = query({
  args: {},
  returns: v.union(memberResult, v.null()),
  handler: async (ctx) => {
    const member = await currentMember(ctx);
    if (!member) return null;
    return present(member.user, member.profile);
  },
});

export const save = mutation({
  args: {
    values: v.object({
      full_name: v.string(),
      country_code: v.string(),
      postal_code: v.string(),
      phone: v.string(),
      city: v.string(),
      region: v.string(),
      address: v.string(),
    }),
  },
  returns: memberResult,
  handler: async (ctx, args) => {
    const { user, profile } = await requireMember(ctx);
    const checked = validateProfile(args.values);
    if (Object.keys(checked.errors).length > 0)
      throw new ConvexError({ code: "INVALID_PROFILE" });
    const values = checked.values;
    const next: WithoutSystemFields<Doc<"profiles">> = {
      userId: profile.userId,
      legacyId: profile.legacyId,
      createdAt: profile.createdAt,
      updatedAt: Date.now(),
      primaryEmail: profile.primaryEmail,
      agreementVersion: profile.agreementVersion,
      agreementAcceptedAt: profile.agreementAcceptedAt,
      fullName: optional(values.full_name),
      countryCode: optional(values.country_code),
      postalCode: optional(values.postal_code),
      phone: optional(values.phone),
      city: optional(values.city),
      region: optional(values.region),
      address: optional(values.address),
    };
    await ctx.db.replace(profile._id, next);
    const saved = await ctx.db.get(profile._id);
    if (!saved) throw new ConvexError({ code: "UNAUTHENTICATED" });
    const email = saved.primaryEmail ?? user.email;
    if (email) await upsertSupporter(ctx, { email, live: false });
    return present(user, saved);
  },
});

export const acceptAgreement = mutation({
  args: { version: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (args.version !== AGREEMENT_VERSION)
      throw new ConvexError({ code: "INVALID_VERSION" });
    const { profile } = await requireMember(ctx);
    if (!isProfileComplete(snakeProfile(profile)))
      throw new ConvexError({ code: "PROFILE_INCOMPLETE" });
    if (profile.agreementVersion === AGREEMENT_VERSION) return null;
    const now = Date.now();
    await ctx.db.patch(profile._id, {
      agreementVersion: AGREEMENT_VERSION,
      agreementAcceptedAt: now,
      updatedAt: now,
    });
    return null;
  },
});

export const badge = query({
  args: {},
  returns: v.union(
    v.object({
      image: nullableText,
      initial: v.string(),
    }),
    v.null(),
  ),
  handler: async (ctx) => {
    const member = await currentMember(ctx);
    if (!member) return null;
    const name = member.profile.fullName ?? member.user.name ?? "";
    const image = member.user.image;
    return {
      image: image?.startsWith("https://") ? image : null,
      initial: name.trim().charAt(0).toUpperCase() || "S",
    };
  },
});
