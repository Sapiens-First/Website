import { httpRouter } from "convex/server";
import { giftTotalsHttp, zeffyGiftHttp } from "./gifts";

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

export default http;
