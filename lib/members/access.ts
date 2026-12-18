import "server-only";

import { cache } from "react";
import {
  isAuthSessionMissingError,
  type AuthError,
  type SupabaseClient,
} from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { atlasPublic } from "@/lib/site";
import { createAuthSupabaseClient } from "@/lib/supabase";
import {
  isProfileComplete,
  profileColumns,
  type ProfileField,
  hasAcceptedAgreement,
} from "@/lib/members/profile";
export function memberReturnPath(value: unknown) {
  return value === "/dashboard/profile" ||
    (atlasPublic && value === "/atlas/me")
    ? value
    : "/dashboard";
}

export function isAuthOutage(error: AuthError | null) {
  return (
    !!error &&
    !isAuthSessionMissingError(error) &&
    error.status !== 401 &&
    error.status !== 403
  );
}

class AccountAuthenticationError extends Error {}

const getCurrentAccount = cache(async () => {
  const supabase = await createAuthSupabaseClient(true);
  const { data, error } = await supabase.auth.getUser();
  if (isAuthOutage(error)) {
    throw new AccountAuthenticationError(
      "Account authentication is temporarily unavailable.",
      { cause: error },
    );
  }
  if (error) return null;
  return data.user && !data.user.is_anonymous
    ? { user: data.user, supabase }
    : null;
});

export async function getPublicAccount() {
  try {
    return { account: await getCurrentAccount(), unavailable: false };
  } catch (error) {
    if (!(error instanceof AccountAuthenticationError)) throw error;
    return { account: null, unavailable: true };
  }
}

export async function ensureProfile(supabase: SupabaseClient, userId: string) {
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId }, { onConflict: "id", ignoreDuplicates: true });
  if (error) throw new Error("Your account profile could not be prepared.");
}

export async function requireAccountProfile(returnTo: string = "/dashboard") {
  const next = memberReturnPath(returnTo);
  const account = await getCurrentAccount();
  if (!account) redirect(`/join?next=${encodeURIComponent(next)}`);
  const { data: profile, error } = await account.supabase
    .from("profiles")
    .select(`id,${profileColumns}` as const)
    .eq("id", account.user.id)
    .maybeSingle();
  if (error) throw new Error("Your account profile could not be loaded.");
  if (!profile)
    redirect(`/join?error=profile&next=${encodeURIComponent(next)}`);
  return {
    ...account,
    profile: profile as {
      id: string;
      agreement_version: string | null;
    } & Record<ProfileField, string | null>,
  };
}

export const getMembershipAccess = cache(async (returnTo = "/dashboard") => {
  const next = memberReturnPath(returnTo);
  const account = await requireAccountProfile(next);
  const { profile } = account;
  if (!isProfileComplete(profile))
    redirect(`/onboarding?next=${encodeURIComponent(next)}`);
  if (!hasAcceptedAgreement(profile))
    redirect(`/agreement?next=${encodeURIComponent(next)}`);
  return account;
});
