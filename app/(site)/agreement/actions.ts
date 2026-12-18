"use server";

import { fetchMutation } from "convex/nextjs";
import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { signedIn } from "@/lib/convex";
import { requireAccountProfile, memberReturnPath } from "@/lib/members/access";
import { AGREEMENT_VERSION, isProfileComplete } from "@/lib/members/profile";

export async function acceptAgreement(
  _previous: { error: string | null },
  form: FormData,
): Promise<{ error: string | null }> {
  const next = memberReturnPath(form.get("next"));
  const { profile } = await requireAccountProfile(next);
  if (!isProfileComplete(profile))
    redirect(`/onboarding?next=${encodeURIComponent(next)}`);
  if (form.get("agree") !== "yes")
    return { error: "Tick the box to agree before continuing." };
  if (form.get("version") !== AGREEMENT_VERSION)
    return {
      error:
        "The agreement was updated while this page was open. Please review it and agree again.",
    };
  try {
    await fetchMutation(
      api.profiles.acceptAgreement,
      { version: AGREEMENT_VERSION },
      await signedIn(),
    );
  } catch {
    return { error: "We couldn’t save your agreement. Please try again." };
  }
  redirect(next);
}
