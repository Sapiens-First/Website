import { ConvexError, v } from "convex/values";
import { internalQuery } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { blockedBySupporters } from "./friendsOfTheMovement";

// Private exec-only audiences, computed from data. Nothing is copied.
// - friends: every friendsOfTheMovement row. Donors are linked through
//   gifts.friendId, so every attributed donor is already a friend.
// - donors: friends with at least one counting gift (see isDonorGift).
// Supporters are a separate audience and are never read for membership,
// only to honor an opt-out when building a recipient list.
// Every function here is internal: callable only with the deployment's admin
// or deploy key (Convex CLI or dashboard), never from the website client.

const LIMIT = 1000;
const GIFT_LIMIT = 5000;
const DONOR_STAGES = new Set(["committed", "received", "banked"]);
const EXCLUDED_TAGS = new Set(["test", "refunded"]);

export const audienceName = v.union(v.literal("friends"), v.literal("donors"));
type Audience = "friends" | "donors";

// A gift makes its friend a donor when it is committed, received or banked,
// has a positive amount, is a gift rather than a fiscal sponsorship fee, and is
// not tagged test or refunded. Pipeline (asked, not committed) does not count.
export function isDonorGift(
  gift: Pick<Doc<"gifts">, "stage" | "type" | "amountCents" | "tags">,
) {
  if (!DONOR_STAGES.has(gift.stage)) return false;
  if (gift.type === "fiscal_sponsorship_fee") return false;
  if (!(gift.amountCents > 0)) return false;
  return !(gift.tags ?? []).some((tag) => EXCLUDED_TAGS.has(tag));
}

async function loadFriends(ctx: QueryCtx) {
  const rows = await ctx.db.query("friendsOfTheMovement").take(LIMIT + 1);
  if (rows.length > LIMIT) throw new ConvexError({ code: "LIST_TOO_LARGE" });
  return rows;
}

async function donorState(ctx: QueryCtx) {
  const gifts = await ctx.db.query("gifts").take(GIFT_LIMIT + 1);
  if (gifts.length > GIFT_LIMIT)
    throw new ConvexError({ code: "LIST_TOO_LARGE" });
  const donorIds = new Set<Id<"friendsOfTheMovement">>();
  let unattributed = 0;
  for (const gift of gifts) {
    if (!isDonorGift(gift)) continue;
    if (gift.friendId) donorIds.add(gift.friendId);
    else unattributed += 1;
  }
  return { donorIds, unattributed };
}

async function members(ctx: QueryCtx, audience: Audience) {
  const friends = await loadFriends(ctx);
  if (audience === "friends") return friends;
  const { donorIds } = await donorState(ctx);
  return friends.filter((row) => donorIds.has(row._id));
}

async function sendable(ctx: QueryCtx, rows: Doc<"friendsOfTheMovement">[]) {
  const emails: string[] = [];
  for (const row of rows) {
    if (row.status !== "active" || !row.email) continue;
    if (await blockedBySupporters(ctx, row.email)) continue;
    emails.push(row.email);
  }
  return emails.sort();
}

const audienceCounts = v.object({
  total: v.number(),
  active: v.number(),
  withEmail: v.number(),
  sendable: v.number(),
});

async function countsFor(ctx: QueryCtx, rows: Doc<"friendsOfTheMovement">[]) {
  return {
    total: rows.length,
    active: rows.filter((row) => row.status === "active").length,
    withEmail: rows.filter((row) => row.email).length,
    sendable: (await sendable(ctx, rows)).length,
  };
}

export const counts = internalQuery({
  args: {},
  returns: v.object({
    friends: audienceCounts,
    donors: audienceCounts,
    donorGiftsWithoutFriend: v.number(),
  }),
  handler: async (ctx) => {
    const friends = await loadFriends(ctx);
    const { donorIds, unattributed } = await donorState(ctx);
    const donors = friends.filter((row) => donorIds.has(row._id));
    return {
      friends: await countsFor(ctx, friends),
      donors: await countsFor(ctx, donors),
      donorGiftsWithoutFriend: unattributed,
    };
  },
});

export const isDonor = internalQuery({
  args: { friendId: v.id("friendsOfTheMovement") },
  returns: v.boolean(),
  handler: async (ctx, { friendId }) => {
    const gifts = await ctx.db
      .query("gifts")
      .withIndex("by_friendId", (q) => q.eq("friendId", friendId))
      .take(GIFT_LIMIT);
    return gifts.some(isDonorGift);
  },
});

// Recipient list for a manual send by exec. Sends nothing itself.
export const recipients = internalQuery({
  args: { audience: audienceName },
  returns: v.object({ bcc: v.string(), count: v.number() }),
  handler: async (ctx, { audience }) => {
    const emails = await sendable(ctx, await members(ctx, audience));
    return { bcc: emails.join(","), count: emails.length };
  },
});
