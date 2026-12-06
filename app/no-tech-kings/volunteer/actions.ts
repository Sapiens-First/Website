"use server";

import { headers } from "next/headers";
import {
  clientIpHash,
  formSecret,
  loadRoleInterestChoices,
} from "@/lib/no-tech-kings/volunteer-server";
import {
  HONEYPOT_FIELD,
  SAVE_FAILED,
  acceptVolunteer,
  splitRolePicks,
  type VolunteerPayload,
} from "@/lib/no-tech-kings/volunteer";
import { createServiceSupabaseClient } from "@/lib/supabase";
import { logDatabaseError } from "@/lib/validation";

type State = {
  message: string;
  saved?: boolean;
  stored?: boolean;
  roleIds?: (string | null)[];
  fallback?: boolean;
};

const failed: State = {
  message: SAVE_FAILED,
  saved: false,
  stored: false,
  roleIds: [],
  fallback: true,
};

async function humanEnough(): Promise<boolean> {
  if (process.env.VERCEL_ENV !== "production") return true;
  try {
    const { checkBotId } = await import("botid/server");
    const result = await checkBotId({
      advancedOptions: { checkLevel: "basic" },
    });
    return !result.isBot;
  } catch {
    console.error("submit_volunteer: bot check failed");
    return false;
  }
}

async function storeVolunteer(payload: VolunteerPayload, secret?: string) {
  const picks = splitRolePicks(payload.roles.map((role) => role.id));
  const ipHash = clientIpHash(secret, (await headers()).get("x-forwarded-for"));
  if (!ipHash && process.env.VERCEL_ENV === "production") {
    console.error("submit_volunteer: client address missing");
    return false;
  }
  try {
    const supabase = createServiceSupabaseClient();
    const { error } = await supabase.rpc("submit_volunteer", {
      signer_name: payload.name,
      signer_phone: payload.phone,
      signer_email: payload.email,
      join_in: payload.joinIn,
      note: payload.anythingElse,
      role_ids: picks.roleIds,
      unmatched_role_picks: picks.unmatchedRolePicks,
      p_ip_hash: ipHash,
    });
    logDatabaseError("submit_volunteer", error);
    return !error;
  } catch {
    console.error("submit_volunteer: Supabase unavailable");
    return false;
  }
}

export async function submitVolunteer(
  state: State,
  form: FormData,
): Promise<State> {
  try {
    return await acceptVolunteerSubmission(state, form);
  } catch {
    console.error("submit_volunteer: unexpected failure");
    return failed;
  }
}

async function acceptVolunteerSubmission(
  _state: State,
  form: FormData,
): Promise<State> {
  const secret = formSecret();
  if (secret === null) {
    console.error("submit_volunteer: VOLUNTEER_FORM_SECRET is not set");
    return failed;
  }
  const trap = form.get(HONEYPOT_FIELD);
  if (typeof trap === "string" && trap.trim()) {
    return { message: "", saved: true, stored: false, roleIds: [] };
  }
  const result = acceptVolunteer(form, await loadRoleInterestChoices());
  if (!result.ok || !result.payload) {
    return { ...failed, message: result.message, fallback: false };
  }
  if (!result.stored) {
    return {
      message: "",
      saved: true,
      stored: false,
      roleIds: result.roleIds,
    };
  }
  if (!(await humanEnough())) return failed;
  const wrote = await storeVolunteer(result.payload, secret);
  return wrote
    ? { message: "", saved: true, stored: true, roleIds: result.roleIds }
    : failed;
}
