import type { MetadataRoute } from "next";
import { atlasPublic, campaignsPublic, site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      ...(atlasPublic && campaignsPublic
        ? {}
        : {
            disallow: [
              ...(atlasPublic ? [] : ["/atlas"]),
              ...(campaignsPublic ? [] : ["/campaigns"]),
            ],
          }),
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
