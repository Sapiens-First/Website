import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FinishSignIn } from "@/components/members/finish-sign-in";
import { Button } from "@/components/ui/button";
import { ConvexAuthNextjsServerProvider } from "@/lib/convex";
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
  searchParams: Promise<{
    next?: string;
    convexAuthCode?: string;
    convexAuthError?: string;
  }>;
}) {
  const params = await searchParams;
  const next = memberReturnPath(params.next);
  if (params.convexAuthError)
    redirect(`/join?error=callback&next=${encodeURIComponent(next)}`);
  if (params.convexAuthCode)
    return (
      <ConvexAuthNextjsServerProvider>
        <FinishSignIn />
      </ConvexAuthNextjsServerProvider>
    );
  const { profile, suggestedName } = await requireAccountProfile(next);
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
      initialValues={initialProfileValues(profile, suggestedName)}
      countries={countries}
      signOut={
        <form action="/auth/signout" method="post">
          <Button type="submit">Sign out</Button>
        </form>
      }
    />
  );
}
