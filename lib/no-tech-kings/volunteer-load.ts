import "server-only";

import { loadPublicAtlas } from "../atlas/data";
import type { AtlasRow } from "../atlas/model";
import { openRoleItems, roleInterestChoices } from "./volunteer";

/** Open-role choices from the same build-out rows Atlas shows. */
export async function loadRoleInterestChoices() {
  let live: AtlasRow[] = [];
  if (process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY) {
    try {
      live = (await loadPublicAtlas()).governance;
    } catch {
      console.error("loadRoleInterestChoices: Atlas unavailable");
    }
  }
  return roleInterestChoices(openRoleItems(live));
}
