import type { MetadataRoute } from "next";
import { campaigns } from "@/lib/campaigns";
import { policyPublished, site } from "@/lib/site";

const routes = [
  "/",
  "/about",
  "/human-charter",
  "/journey",
  "/atlas",
  "/fellowship",
  "/circle",
  "/campaigns",
  ...Object.keys(campaigns).map((slug) => `/campaigns/${slug}`),
  "/action",
  "/action/take-action",
  "/action/more-info",
  "/join",
  "/calendar",
  "/groups",
  "/donate",
  ...(policyPublished ? ["/policy"] : []),
  "/privacy",
  "/careers",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((path) => ({ url: `${site.url}${path}` }));
}
