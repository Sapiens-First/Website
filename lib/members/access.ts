import "server-only";

import { cache } from "react";
import { fetchQuery } from "convex/nextjs";
import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { signedIn } from "@/lib/convex";
import { atlasPublic } from "@/lib/site";
import { isProfileComplete, hasAcceptedAgreement } from "@/lib/members/profile";

export function memberReturnPath(value: unknown) {
  return value === "/dashboard/profile" ||
    (atlasPublic && value === "/atlas/me")
    ? value
    : "/dashboard";
}

class AccountUnavailable extends Error {}

const getCurrentMember = cache(async () => {
  try {
    return await fetchQuery(api.profiles.current, {}, await signedIn());
  } catch (error) {
    throw new AccountUnavailable(
      "Account authentication is temporarily unavailable.",
      { cause: error },
    );
  }
});

export type MemberAccount = NonNullable<
  Awaited<ReturnType<typeof getCurrentMember>>
>;

export async function getPublicAccount() {
  try {
    return { account: await getCurrentMember(), unavailable: false };
  } catch (error) {
    if (!(error instanceof AccountUnavailable)) throw error;
    return { account: null, unavailable: true };
  }
}

export async function requireAccountProfile(
  returnTo: string = "/dashboard",
): Promise<MemberAccount> {
  const next = memberReturnPath(returnTo);
  const account = await getCurrentMember();
  if (!account) redirect(`/join?next=${encodeURIComponent(next)}`);
  return account;
}

export const getMembershipAccess = cache(
  async (returnTo = "/dashboard"): Promise<MemberAccount> => {
    const next = memberReturnPath(returnTo);
    const account = await requireAccountProfile(next);
    if (!isProfileComplete(account.profile))
      redirect(`/onboarding?next=${encodeURIComponent(next)}`);
    if (!hasAcceptedAgreement(account.profile))
      redirect(`/agreement?next=${encodeURIComponent(next)}`);
    return account;
  },
);
