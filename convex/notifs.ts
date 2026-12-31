import { v } from "convex/values";
import { httpAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { donorName, fundDisplay } from "./gifts";
import { authorized } from "./expenses";

const MAX_ITEMS = 200;

function money(cents: number) {
  return (
    "$" +
    (cents / 100).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

const feedItem = v.object({
  type: v.union(v.literal("gift"), v.literal("expense")),
  id: v.string(),
  at: v.number(),
  date: v.string(),
  amountCents: v.number(),
  amount: v.string(),
  vendor: v.optional(v.string()),
  category: v.optional(v.string()),
  status: v.optional(v.string()),
  fund: v.optional(v.string()),
  donor: v.optional(v.string()),
  line: v.string(),
});

// New gifts and expenses recorded after "since" (ms), oldest first, with a
// ready-made one-line post. Templates only: no model calls.
export const feed = internalQuery({
  args: { since: v.number(), includeNames: v.optional(v.boolean()) },
  returns: v.array(feedItem),
  handler: async (ctx, args) => {
    const items: (typeof feedItem.type)[] = [];
    for await (const gift of ctx.db.query("gifts").order("desc")) {
      if (gift._creationTime <= args.since || items.length >= MAX_ITEMS) break;
      if (gift.type === "fiscal_sponsorship_fee") continue;
      const name = await donorName(ctx, gift);
      const donor =
        name === "Anonymous"
          ? "Anonymous"
          : args.includeNames
            ? name
            : "a supporter";
      const fund = await fundDisplay(ctx, gift.fund);
      const amount = money(gift.amountCents);
      items.push({
        type: "gift",
        id: gift.source + ":" + gift.externalId,
        at: gift._creationTime,
        date: gift.receivedOn,
        amountCents: gift.amountCents,
        amount,
        fund,
        donor,
        line: "🎁 New gift: " + amount + " from " + donor + " (" + fund + ")",
      });
    }
    let expenses = 0;
    for await (const expense of ctx.db.query("expenses").order("desc")) {
      if (expense._creationTime <= args.since || expenses >= MAX_ITEMS) break;
      if (expense.kind === "internal_transfer") continue;
      expenses += 1;
      const amount = money(expense.amountCents);
      const label = expense.kind === "refund" ? "↩️ Refund" : "💸 Expense";
      const pending = expense.status === "pending" ? " (pending)" : "";
      items.push({
        type: "expense",
        id: expense.mercuryTransactionId,
        at: expense._creationTime,
        date: expense.postedOn,
        amountCents: expense.amountCents,
        amount,
        vendor: expense.counterparty,
        category: expense.category,
        status: expense.status,
        line: label + ": " + expense.counterparty + " " + amount + pending,
      });
    }
    return items.sort((left, right) => left.at - right.at);
  },
});

export const notifsFeedHttp = httpAction(async (ctx, request) => {
  const status = await authorized(request);
  if (status !== 200) return new Response(null, { status });
  const url = new URL(request.url);
  const raw = url.searchParams.get("since");
  const since = raw === null ? NaN : Number(raw);
  if (!Number.isFinite(since) || since < 0)
    return Response.json(
      { error: "since must be a timestamp in ms" },
      { status: 400 },
    );
  const now = Date.now();
  const items = await ctx.runQuery(internal.notifs.feed, {
    since,
    ...(url.searchParams.get("includeNames") === "1"
      ? { includeNames: true }
      : {}),
  });
  return Response.json(
    { now, items },
    { headers: { "Cache-Control": "private, no-store" } },
  );
});
