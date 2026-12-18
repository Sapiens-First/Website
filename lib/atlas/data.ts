import "server-only";

import { fetchQuery } from "convex/nextjs";
import { unstable_cache } from "next/cache";
import { api } from "@/convex/_generated/api";
import { anonymous } from "@/lib/convex";
import type { AtlasRow } from "@/lib/atlas/model";

export const loadPublicAtlas = unstable_cache(
  async (): Promise<AtlasRow[]> =>
    fetchQuery(api.atlas.publicAtlas, {}, anonymous),
  ["atlas-governance"],
  { revalidate: 60 },
);
