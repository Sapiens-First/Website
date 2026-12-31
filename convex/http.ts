import { httpRouter } from "convex/server";
import { giftTotalsHttp } from "./gifts";

const http = httpRouter();

http.route({
  path: "/gift-totals",
  method: "GET",
  handler: giftTotalsHttp,
});

export default http;
