import type { MetadataRoute } from "next";
import { isPublished, progressPath } from "@/lib/routes";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const atlasPublic = isPublished("/atlas");
  const campaignsPublic = isPublished("/campaigns");
  const progressPublished = isPublished(progressPath);
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      ...(atlasPublic && campaignsPublic && progressPublished
        ? {}
        : {
            disallow: [
              ...(atlasPublic ? [] : ["/atlas"]),
              ...(campaignsPublic ? [] : ["/campaigns"]),
              ...(progressPublished ? [] : [progressPath]),
            ],
          }),
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
