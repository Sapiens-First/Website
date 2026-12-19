import type { MetadataRoute } from "next";
import { isPublished } from "@/lib/routes";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const atlasPublic = isPublished("/atlas");
  const campaignsPublic = isPublished("/campaigns");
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
