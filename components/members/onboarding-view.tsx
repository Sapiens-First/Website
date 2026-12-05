import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import ProfileForm from "@/app/(members)/onboarding/profile-form";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";

export function OnboardingView({
  signOut,
  ...form
}: {
  signOut: ReactNode;
} & Omit<ComponentProps<typeof ProfileForm>, "children">) {
  return (
    <main className="py-12 sm:py-20">
      <Container width="content" className="max-w-3xl">
        <Badge tone="ink" className="mb-5">
          About you
        </Badge>
        <h1 className="font-display text-5xl leading-none font-extrabold uppercase sm:text-7xl">
          Let’s get to know you.
        </h1>
        <p className="mt-6 text-lg leading-relaxed">
          Knowing where you live helps us connect you with members nearby. Your
          details stay private.{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            How we use them
          </Link>
          .
        </p>
        <ProfileForm {...form} submitLabel="Continue →">
          {signOut}
        </ProfileForm>
      </Container>
    </main>
  );
}
