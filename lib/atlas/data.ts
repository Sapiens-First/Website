import "server-only";

import { unstable_cache } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase";
import type { AtlasRow } from "@/lib/atlas/model";

export const loadPublicAtlas = unstable_cache(
  async (): Promise<AtlasRow[]> => {
    const { data, error } = await createPublicSupabaseClient()
      .from("atlas_governance")
      .select(
        "id,name,type,parent_circle_id,purpose,accountabilities,privileges,definition_note",
      )
      .eq("status", "Active")
      .order("id");
    if (error) throw new Error(`Atlas: ${error.message}`);
    return data;
  },
  ["atlas-governance"],
  { revalidate: 60 },
);
