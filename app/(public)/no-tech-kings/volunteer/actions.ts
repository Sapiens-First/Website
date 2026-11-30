"use server";

import { headers } from "next/headers";
import {
  ipHashForWrite,
  reviewSubmission,
  submissionSecrets,
} from "@/lib/no-tech-kings/volunteer-guard";
import type { SubmissionSecrets } from "@/lib/no-tech-kings/volunteer-guard";
import {
  SAVE_FAILED,
  acceptVolunteer,
  splitRolePicks,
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
  /** Save failed. The form shows the Google Form link. */
  fallback?: boolean;
};

const failed: State = {
  message: SAVE_FAILED,
  saved: false,
  stored: false,
  roleIds: [],
  fallback: true,
};

/**
 * Production fails closed: a bot, or a check that throws, gets the generic
 * error and the Google Form link. Other environments fail open and do not
 * call BotID. The check level is basic. Deep Analysis is paid and is not used.
 */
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

/**
 * Inserts via submit_volunteer once that function exists.
 * Runs only when volunteerWritesEnabled() is true (Production).
 * Live ids and fixture slugs are passed in separate arguments.
 * Slugs never go into role_interests.
 */
async function storeVolunteer(
  payload: VolunteerPayload,
  secrets: SubmissionSecrets,
) {
  if (secrets.ipHash === "closed") {
    console.error(secrets.log);
    return false;
  }
  const picks = splitRolePicks(payload.roles.map((role) => role.id));
  const headerList = await headers();
  const address = ipHashForWrite({
    env: process.env.VERCEL_ENV,
    secret: secrets.ipHash === "hash" ? secrets.secret : undefined,
    forwardedFor: headerList.get("x-forwarded-for"),
  });
  if (address.kind === "refused") {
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
      p_ip_hash: address.kind === "hash" ? address.value : null,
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
  if (!(form instanceof FormData)) return failed;
  const fillSecrets = submissionSecrets(
    process.env.VERCEL_ENV,
    process.env.VOLUNTEER_FORM_SECRET,
  );
  if (fillSecrets.fillTime === "closed") {
    console.error(fillSecrets.log);
    return failed;
  }
  const guard = reviewSubmission(form, Date.now(), fillSecrets.secret);
  if (guard === "honeypot") {
    return { message: "", saved: true, stored: false, roleIds: [] };
  }
  if (guard === "too-fast" || guard === "expired") return failed;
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
  const ipSecrets = submissionSecrets(
    process.env.VERCEL_ENV,
    process.env.VOLUNTEER_FORM_SECRET,
  );
  if (ipSecrets.ipHash === "closed") {
    console.error(ipSecrets.log);
    return failed;
  }
  if (!(await humanEnough())) return failed;
  const wrote = await storeVolunteer(result.payload, ipSecrets);
  return wrote
    ? { message: "", saved: true, stored: true, roleIds: result.roleIds }
    : failed;
}
