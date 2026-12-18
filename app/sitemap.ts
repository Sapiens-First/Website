import type { MetadataRoute } from "next";
import { campaigns } from "@/lib/campaigns";
import { sitemapPaths } from "@/lib/routes";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = sitemapPaths().flatMap((path) =>
    path === "/campaigns"
      ? [path, ...Object.keys(campaigns).map((slug) => `/campaigns/${slug}`)]
      : [path],
  );
  return routes.map((path) => ({ url: `${site.url}${path}` }));
}
