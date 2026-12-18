import type { MetadataRoute } from "next";
import { atlasPublic, site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      ...(atlasPublic ? {} : { disallow: "/atlas" }),
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
