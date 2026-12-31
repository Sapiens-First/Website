import { httpRouter } from "convex/server";
import { giftTotalsHttp, zeffyGiftHttp } from "./gifts";
import {
  expenseTotalsHttp,
  mercuryWebhookHttp,
  mercuryWebhookProbeHttp,
} from "./expenses";
import { notifsFeedHttp } from "./notifs";

const http = httpRouter();

http.route({
  path: "/gift-totals",
  method: "GET",
  handler: giftTotalsHttp,
});

http.route({
  path: "/zeffy-gift",
  method: "POST",
  handler: zeffyGiftHttp,
});

http.route({
  path: "/expense-totals",
  method: "GET",
  handler: expenseTotalsHttp,
});

http.route({
  path: "/notifs-feed",
  method: "GET",
  handler: notifsFeedHttp,
});

http.route({
  path: "/mercury-webhook",
  method: "POST",
  handler: mercuryWebhookHttp,
});

http.route({
  path: "/mercury-webhook",
  method: "GET",
  handler: mercuryWebhookProbeHttp,
});

export default http;
