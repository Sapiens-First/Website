import type { MetadataRoute } from "next";
import { campaigns } from "@/lib/campaigns";
import { site } from "@/lib/site";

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
  "/no-tech-kings",
  "/no-tech-kings/act",
  "/action",
  "/action/take-action",
  "/action/more-info",
  "/join",
  "/calendar",
  "/groups",
  "/donate",
  "/policy",
  "/privacy",
  "/careers",
  "/careers/digital-media-communications-manager",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((path) => ({ url: `${site.url}${path}` }));
}
