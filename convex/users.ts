import { ConvexError, v } from "convex/values";
import { vGoogleProfile } from "@convex-dev/auth/methods/google/server";
import { internalMutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { components } from "./_generated/api";
import { blank, profileByUser } from "./model";
import { upsertSupporter } from "./supporters";

const method = v.object({
  name: v.literal("google"),
  profile: vGoogleProfile,
});

const emailPasswordMethod = v.object({
  name: v.literal("emailPassword"),
  profile: v.object({}),
});

function emailOf(profile: { email?: string; emailVerified: boolean }) {
  if (!profile.emailVerified || !profile.email) return undefined;
  return profile.email.trim().toLowerCase();
}

async function usersWithEmail(ctx: MutationCtx, email: string) {
  return await ctx.db
    .query("users")
    .withIndex("by_email", (q) => q.eq("email", email))
    .take(2);
}

async function syncEmail(
  ctx: MutationCtx,
  user: Doc<"users">,
  email: string | undefined,
) {
  if (!email || user.email === email) return;
  const holders = await usersWithEmail(ctx, email);
  if (holders.some((holder) => holder._id !== user._id)) return;
  const previous = user.email;
  const member = await profileByUser(ctx, user._id);
  const previousPrimary = member?.primaryEmail;
  await ctx.db.patch(user._id, { email });
  if (member && previousPrimary !== email)
    await ctx.db.patch(member._id, { primaryEmail: email });
  await upsertSupporter(ctx, { email, live: false });
  if (previous) await upsertSupporter(ctx, { email: previous, live: false });
  if (
    previousPrimary &&
    previousPrimary !== email &&
    previousPrimary !== previous
  )
    await upsertSupporter(ctx, { email: previousPrimary, live: false });
}

export const createGoogleUser = internalMutation({
  args: { method },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const profile = args.method.profile;
    const email = emailOf(profile);
    const bySubject = await ctx.db
      .query("users")
      .withIndex("by_googleSubject", (q) => q.eq("googleSubject", profile.id))
      .unique();
    const byEmail = email ? await usersWithEmail(ctx, email) : [];
    const existing = bySubject ?? (byEmail.length === 1 ? byEmail[0] : null);
    if (existing) {
      const name = blank(profile.name);
      const image = blank(profile.picture);
      await ctx.db.patch(existing._id, {
        googleSubject: profile.id,
        ...(name && !existing.name ? { name } : {}),
        ...(image ? { image } : {}),
      });
      await syncEmail(ctx, existing, email);
      const saved = await ctx.db.get(existing._id);
      if (saved?.email)
        await upsertSupporter(ctx, { email: saved.email, live: false });
      return existing._id;
    }
    const now = Date.now();
    const legacyId = crypto.randomUUID();
    const freeEmail = email && byEmail.length === 0 ? email : undefined;
    const userId = await ctx.db.insert("users", {
      legacyId,
      googleSubject: profile.id,
      ...(freeEmail ? { email: freeEmail } : {}),
      ...(blank(profile.name) ? { name: blank(profile.name) } : {}),
      ...(blank(profile.picture) ? { image: blank(profile.picture) } : {}),
    });
    await ctx.db.insert("profiles", {
      userId,
      legacyId,
      ...(freeEmail ? { primaryEmail: freeEmail } : {}),
      createdAt: now,
      updatedAt: now,
    });
    if (freeEmail)
      await upsertSupporter(ctx, { email: freeEmail, live: false });
    return userId;
  },
});

export const onGoogleSignIn = internalMutation({
  args: { method, userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) throw new ConvexError({ code: "UNAUTHENTICATED" });
    if (!user.googleSubject)
      await ctx.db.patch(user._id, { googleSubject: args.method.profile.id });
    await syncEmail(ctx, user, emailOf(args.method.profile));
    return null;
  },
});

async function createMember(ctx: MutationCtx) {
  const now = Date.now();
  const legacyId = crypto.randomUUID();
  const userId = await ctx.db.insert("users", { legacyId });
  await ctx.db.insert("profiles", {
    userId,
    legacyId,
    createdAt: now,
    updatedAt: now,
  });
  return userId;
}

export const createEmailPasswordUser = internalMutation({
  args: { method: emailPasswordMethod },
  returns: v.id("users"),
  handler: async (ctx) => {
    return await createMember(ctx);
  },
});

export const onEmailPasswordSignIn = internalMutation({
  args: { method: emailPasswordMethod, userId: v.id("users") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) throw new ConvexError({ code: "UNAUTHENTICATED" });
    const email = await ctx.runQuery(
      components.authEmail.verifiedEmails.getPrimaryEmail,
      { userId: args.userId },
    );
    const normalized = email?.trim().toLowerCase();
    if (normalized) await linkEmailAccount(ctx, user, normalized);
    else await syncEmail(ctx, user, normalized);
    return null;
  },
});

async function linkEmailAccount(
  ctx: MutationCtx,
  user: Doc<"users">,
  email: string,
) {
  const holders = await usersWithEmail(ctx, email);
  const other = holders.find((holder) => holder._id !== user._id);
  if (!other) {
    await syncEmail(ctx, user, email);
    return;
  }
  if (other.googleSubject && !user.googleSubject)
    await ctx.db.patch(user._id, {
      googleSubject: other.googleSubject,
      ...(other.name && !user.name ? { name: other.name } : {}),
      ...(other.image && !user.image ? { image: other.image } : {}),
    });
  const otherProfile = await profileByUser(ctx, other._id);
  const userProfile = await profileByUser(ctx, user._id);
  if (otherProfile && userProfile) {
    const retired = crypto.randomUUID();
    await ctx.db.patch(other._id, { legacyId: retired });
    await ctx.db.patch(otherProfile._id, { legacyId: retired });
    await ctx.db.patch(user._id, { legacyId: other.legacyId });
    await ctx.db.patch(userProfile._id, {
      legacyId: otherProfile.legacyId,
      ...(userProfile.fullName
        ? {}
        : {
            fullName: otherProfile.fullName,
            countryCode: otherProfile.countryCode,
            city: otherProfile.city,
            region: otherProfile.region,
            postalCode: otherProfile.postalCode,
            phone: otherProfile.phone,
            address: otherProfile.address,
            agreementVersion: otherProfile.agreementVersion,
            agreementAcceptedAt: otherProfile.agreementAcceptedAt,
          }),
      primaryEmail: email,
      updatedAt: Date.now(),
    });
    await ctx.db.patch(otherProfile._id, {
      primaryEmail: undefined,
      fullName: undefined,
      countryCode: undefined,
      city: undefined,
      region: undefined,
      postalCode: undefined,
      phone: undefined,
      address: undefined,
      agreementVersion: undefined,
      agreementAcceptedAt: undefined,
      updatedAt: Date.now(),
    });
  }
  const sessions = await ctx.runQuery(components.auth.public.listSessions, {
    userId: other._id,
  });
  if (sessions.length > 0)
    await ctx.runMutation(components.auth.public.revokeSessions, {
      sessionIds: sessions.map((session) => session.sessionId),
    });
  if (other.googleSubject) {
    await ctx.runMutation(components.authGoogle.provider.deleteUser, {
      userId: other._id,
    });
    await ctx.runMutation(
      components.authGoogle.provider._internal_dangerous_createAccount,
      { providerAccountId: other.googleSubject, userId: user._id },
    );
  }
  await ctx.db.patch(other._id, {
    email: undefined,
    googleSubject: undefined,
  });
  await syncEmail(ctx, (await ctx.db.get(user._id)) ?? user, email);
}

export const linkConfirmedEmailAccount = internalMutation({
  args: { userId: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const userId = ctx.db.normalizeId("users", args.userId);
    const user = userId ? await ctx.db.get(userId) : null;
    if (!user) throw new ConvexError({ code: "UNAUTHENTICATED" });
    const email = await ctx.runQuery(
      components.authEmail.verifiedEmails.getPrimaryEmail,
      { userId: args.userId },
    );
    if (email) await linkEmailAccount(ctx, user, email.trim().toLowerCase());
    return null;
  },
});
