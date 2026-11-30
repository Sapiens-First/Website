"use server";

import {
  acceptVolunteer,
  roleIdsForStorage,
} from "@/lib/no-tech-kings/volunteer";
import type { VolunteerPayload } from "@/lib/no-tech-kings/volunteer";
import { loadRoleInterestChoices } from "@/lib/no-tech-kings/volunteer-load";
import { createServiceSupabaseClient } from "@/lib/supabase/server";
import { logDatabaseError } from "@/lib/validation";

type State = {
  message: string;
  saved?: boolean;
  stored?: boolean;
  roleIds?: (string | null)[];
};

const failed = {
  message: "We couldn’t save that. Please try again.",
  saved: false,
  stored: false,
  roleIds: [] as (string | null)[],
};

/**
 * Inserts via submit_volunteer once that function exists.
 * Unreachable while volunteerWritesEnabled() is false.
 * Fixture slugs are omitted here. The function rejects any that arrive.
 */
async function storeVolunteer(payload: VolunteerPayload) {
  try {
    const supabase = createServiceSupabaseClient();
    const { error } = await supabase.rpc("submit_volunteer", {
      signer_name: payload.name,
      signer_phone: payload.phone,
      signer_email: payload.email,
      join_in: payload.joinIn,
      note: payload.anythingElse,
      role_ids: roleIdsForStorage(payload.roles.map((role) => role.id)),
    });
    logDatabaseError("submit_volunteer", error);
    return !error;
  } catch {
    console.error("submit_volunteer: Supabase unavailable");
    return false;
  }
}

export async function submitVolunteer(
  _state: State,
  form: FormData,
): Promise<State> {
  if (!(form instanceof FormData)) return failed;
  const result = acceptVolunteer(form, await loadRoleInterestChoices());
  if (!result.ok || !result.payload) {
    return { ...failed, message: result.message };
  }
  if (!result.stored) {
    return {
      message: "",
      saved: true,
      stored: false,
      roleIds: result.roleIds,
    };
  }
  const wrote = await storeVolunteer(result.payload);
  return wrote
    ? { message: "", saved: true, stored: true, roleIds: result.roleIds }
    : failed;
}
