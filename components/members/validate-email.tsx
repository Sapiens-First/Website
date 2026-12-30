"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCompleteSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { api } from "@/convex/_generated/api";
import { Heading } from "@/components/shared/heading";
import { Text } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function errorMessage(code: string) {
  if (code === "MISSING_SECRET")
    return "Open the confirmation link in the same browser you used to create the account.";
  if (code === "INVALID_CHALLENGE" || code === "INCORRECT_CODE")
    return "This confirmation link is invalid or has expired.";
  if (code === "EMAIL_TAKEN")
    return "This email already has an account. Continue with Google.";
  return "We couldn’t confirm that email. Please try again.";
}

export function ValidateEmail({
  emailCode,
  next,
}: {
  emailCode: string;
  next: string;
}) {
  const router = useRouter();
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode });
  const storedNext =
    typeof localStorage === "undefined"
      ? null
      : localStorage.getItem("sf-join-next");
  const destination = next === "/dashboard" ? (storedNext ?? next) : next;

  useEffect(() => {
    if (state.status === "complete") {
      router.replace(`/onboarding?next=${encodeURIComponent(destination)}`);
      router.refresh();
    }
  }, [destination, router, state.status]);

  if (state.status === "loading" || state.status === "complete")
    return (
      <main className="px-4 py-16">
        <Heading as="h1" size="sm">
          Confirm your email
        </Heading>
        <Text className="mt-4">Confirming your email.</Text>
      </main>
    );

  return (
    <main className="mx-auto max-w-lg space-y-4 px-4 py-16">
      <Heading as="h1" size="sm">
        Confirm your email
      </Heading>
      <Text>{errorMessage(state.userError.error)}</Text>
      <Button asChild variant="outline">
        <Link href={`/join?next=${encodeURIComponent(next)}`}>
          Back to join
        </Link>
      </Button>
    </main>
  );
}
