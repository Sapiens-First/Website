import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/members/profile-form";
import { requireAccountProfile } from "@/lib/members/access";
import {
  getProfileCountries,
  initialProfileValues,
} from "@/lib/members/profile";
import { Text } from "@/components/shared/text";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Edit your profile",
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const { profile } = await requireAccountProfile("/dashboard/profile");
  return (
    <main className="py-14 sm:py-20">
      <Container width="narrow">
        <Button asChild variant="link" className="mb-5">
          <Link href="/dashboard">← Account overview</Link>
        </Button>
        <Heading as="h1" size="xl">
          Edit your profile.
        </Heading>
        <Text className="mt-6">
          Keep your details up to date. Your profile stays private.
        </Text>
        <ProfileForm
          initialValues={initialProfileValues(profile)}
          countries={getProfileCountries()}
          submitLabel="Save changes"
        >
          <form action="/auth/signout" method="post">
            <Button type="submit">Sign out</Button>
          </form>
        </ProfileForm>
      </Container>
    </main>
  );
}
