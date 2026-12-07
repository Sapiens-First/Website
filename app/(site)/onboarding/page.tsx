import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { OnboardingView } from "@/components/members/profile-form";
import { requireAccountProfile, memberReturnPath } from "@/lib/members/access";
import {
  getProfileCountries,
  initialProfileValues,
  isProfileComplete,
  hasAcceptedAgreement,
} from "@/lib/members/profile";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Complete your profile",
  robots: { index: false, follow: false },
};

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = memberReturnPath((await searchParams).next);
  const { user, profile } = await requireAccountProfile(next);
  if (isProfileComplete(profile))
    redirect(
      hasAcceptedAgreement(profile)
        ? next
        : `/agreement?next=${encodeURIComponent(next)}`,
    );
  const countries = getProfileCountries();
  return (
    <OnboardingView
      next={next}
      initialValues={initialProfileValues(
        profile,
        user.user_metadata?.full_name ?? user.user_metadata?.name,
      )}
      countries={countries}
      signOut={
        <form action="/auth/signout" method="post">
          <Button type="submit">Sign out</Button>
        </form>
      }
    />
  );
}
