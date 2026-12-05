import Link from "next/link";
import type { Metadata } from "next";
import { signOut } from "@/app/auth/actions";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import ProfileForm from "@/app/(members)/onboarding/profile-form";
import { requireAccountProfile } from "@/lib/members/access";
import {
  getProfileCountries,
  initialProfileValues,
} from "@/lib/members/profile";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Edit your profile",
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const { profile } = await requireAccountProfile("/dashboard/profile");
  return (
    <main className="py-14 sm:py-20">
      <Container width="content" className="max-w-3xl">
        <Button asChild variant="link" className="mb-5">
          <Link href="/dashboard">← Account overview</Link>
        </Button>
        <h1 className="font-display text-5xl leading-none font-extrabold uppercase sm:text-7xl">
          Edit your profile.
        </h1>
        <p className="mt-6 text-lg">
          Keep your details up to date. Your profile stays private.
        </p>
        <ProfileForm
          initialValues={initialProfileValues(profile)}
          countries={getProfileCountries()}
          submitLabel="Save changes"
        >
          <form action={signOut}>
            <Button type="submit">Sign out</Button>
          </form>
        </ProfileForm>
      </Container>
    </main>
  );
}
