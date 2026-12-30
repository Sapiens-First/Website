"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCompletePasswordRecovery } from "@convex-dev/auth/methods/email-password/react";
import { api } from "@/convex/_generated/api";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Heading } from "@/components/shared/heading";
import { Text } from "@/components/shared/text";
import {
  minPasswordLength,
  passwordHint,
  readPassword,
} from "@/lib/validation";

function linkError(code: string) {
  if (code === "MISSING_SECRET")
    return "Open the reset link in the same browser you used to request it.";
  return "This reset link is invalid or has expired.";
}

export function ResetPasswordForm({
  emailCode,
  next,
}: {
  emailCode: string;
  next: string;
}) {
  const router = useRouter();
  const passwordId = useId();
  const confirmId = useId();
  const state = useCompletePasswordRecovery(api.auth, { emailCode });
  const storedNext =
    typeof localStorage === "undefined"
      ? null
      : localStorage.getItem("sf-join-next");
  const destination = next === "/dashboard" ? (storedNext ?? next) : next;
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state.status === "complete") {
      router.replace(`/onboarding?next=${encodeURIComponent(destination)}`);
      router.refresh();
    }
  }, [destination, router, state.status]);

  if (state.status === "loading")
    return (
      <main className="px-4 py-16">
        <Heading as="h1" size="sm">
          Reset your password
        </Heading>
        <Text className="mt-4">Checking the reset link.</Text>
      </main>
    );

  if (state.status === "complete")
    return (
      <main className="px-4 py-16">
        <Heading as="h1" size="sm">
          Reset your password
        </Heading>
        <Text className="mt-4">Password updated. Signing you in.</Text>
      </main>
    );

  if (state.status === "error")
    return (
      <main className="mx-auto max-w-lg space-y-4 px-4 py-16">
        <Heading as="h1" size="sm">
          Reset your password
        </Heading>
        <Text>{linkError(state.userError.error)}</Text>
        <Button asChild variant="outline">
          <Link href={`/join?next=${encodeURIComponent(next)}`}>
            Back to join
          </Link>
        </Button>
      </main>
    );

  return (
    <main className="mx-auto max-w-lg space-y-4 px-4 py-16">
      <Heading as="h1" size="sm">
        Reset your password
      </Heading>
      <Text>Choose a new password for your account.</Text>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          setError(null);
          const parsed = readPassword(password);
          if (!parsed) {
            setError(passwordHint(password));
            return;
          }
          if (password !== confirm) {
            setError("The passwords do not match.");
            return;
          }
          void state
            .completePasswordRecovery({ newPassword: parsed })
            .then((result) => {
              if (result.status === "error")
                setError(
                  result.userError.error === "PASSWORD_TOO_COMMON"
                    ? "Choose a less common password."
                    : result.userError.error === "PASSWORD_TOO_SHORT" ||
                        result.userError.error === "PASSWORD_TOO_LONG" ||
                        result.userError.error ===
                          "PASSWORD_HAS_SURROUNDING_WHITESPACE"
                      ? passwordHint(password)
                      : "Something went wrong. Please try again.",
                );
            });
        }}
      >
        <Field>
          <FieldLabel htmlFor={passwordId}>New password</FieldLabel>
          <Input
            id={passwordId}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={state.pending}
          />
          <FieldDescription>
            Use at least {minPasswordLength} characters.{" "}
            {password ? passwordHint(password) : null}
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor={confirmId}>Confirm password</FieldLabel>
          <Input
            id={confirmId}
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            disabled={state.pending}
          />
        </Field>
        {error && <Alert variant="destructive">{error}</Alert>}
        <Button
          type="submit"
          variant="outline"
          disabled={state.pending}
          className="min-h-14 w-full bg-card text-base normal-case hover:bg-card hover:text-foreground"
        >
          {state.pending ? "Please wait…" : "Save password and sign in"}
        </Button>
      </form>
    </main>
  );
}
