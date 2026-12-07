import { Alert } from "@/components/ui/alert";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DiscordCard, MemberWelcome } from "@/components/members/dashboard";
import { getMembershipAccess } from "@/lib/members/access";
import { Text } from "@/components/shared/text";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    updated?: string;
    discord?: string;
  }>;
}) {
  const { profile } = await getMembershipAccess();
  const { error, updated, discord } = await searchParams;
  return (
    <MemberWelcome
      name={profile.full_name}
      community={
        <Suspense
          fallback={
            <Text size="sm" className="mt-8">
              Loading Discord access…
            </Text>
          }
        >
          <DiscordCard notice={discord} />
        </Suspense>
      }
      notice={
        <>
          {updated === "profile" && (
            <Alert role="status" className="mt-6">
              Your profile has been saved.
            </Alert>
          )}
          {error === "signout" && (
            <Alert variant="destructive" className="mt-6">
              We couldn&apos;t sign you out. Please try again.
            </Alert>
          )}
        </>
      }
    />
  );
}
