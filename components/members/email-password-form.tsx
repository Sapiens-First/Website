"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import {
  useSignInWithEmailPassword,
  useSignUpWithEmailPassword,
  useStartPasswordRecovery,
} from "@convex-dev/auth/methods/email-password/react";
import { api } from "@/convex/_generated/api";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Text } from "@/components/shared/text";
import {
  minPasswordLength,
  passwordHint,
  readEmail,
  readPassword,
} from "@/lib/validation";

type Mode = "signin" | "signup" | "forgot";

function errorMessage(code: string) {
  const messages: Record<string, string> = {
    INVALID_EMAIL: "Enter a valid email address.",
    EMAIL_TAKEN:
      "This email already has an account. Sign in, or continue with Google.",
    EMAIL_NOT_FOUND:
      "If this address uses Google, continue with Google. Otherwise check the address or confirm your email first.",
    USER_NOT_FOUND:
      "That email or password is not right. If you joined with Google, continue with Google.",
    INVALID_CREDENTIALS: "That email or password is not right.",
    PASSWORD_TOO_SHORT: `Use at least ${minPasswordLength} characters.`,
    PASSWORD_TOO_LONG: "That password is too long.",
    PASSWORD_TOO_COMMON: "Choose a less common password.",
    PASSWORD_HAS_SURROUNDING_WHITESPACE:
      "Remove spaces from the start or end of the password.",
    RATE_LIMITED: "Too many attempts. Please wait and try again.",
    EMAIL_PASSWORD_UNAVAILABLE:
      "Email sign-in is not available yet. Continue with Google.",
    OTHER_ERROR: "Something went wrong. Please try again.",
  };
  return messages[code] ?? "Something went wrong. Please try again.";
}

export function EmailPasswordForm({ next }: { next: string }) {
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const beginSignIn = useMutation(api.auth.prepareEmailPasswordSignIn);
  const { signIn, pending: signingIn } = useSignInWithEmailPassword(api.auth);
  const [preparingSignIn, setPreparingSignIn] = useState(false);
  const { signUp, pending: signingUp } = useSignUpWithEmailPassword(api.auth);
  const { startPasswordRecovery, pending: recovering } =
    useStartPasswordRecovery(api.auth);
  const pending = signingIn || signingUp || recovering || preparingSignIn;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const parsedEmail = readEmail(email);
    if (!parsedEmail) {
      setError("Enter a valid email address.");
      return;
    }
    localStorage.setItem("sf-join-next", next);
    if (mode === "forgot") {
      const result = await startPasswordRecovery({ email: parsedEmail });
      if (!result.success) {
        setError(errorMessage(result.userError.error));
        return;
      }
      setNotice(
        `We sent a reset link to ${result.sentTo}. Open it in this browser.`,
      );
      return;
    }
    if (mode === "signup") {
      const parsedPassword = readPassword(password);
      if (!parsedPassword) {
        setError(passwordHint(password));
        return;
      }
      if (password !== confirm) {
        setError("The passwords do not match.");
        return;
      }
      const result = await signUp({
        email: parsedEmail,
        password: parsedPassword,
      });
      if (!result.success) {
        setError(errorMessage(result.userError.error));
        return;
      }
      setNotice(
        `We sent a confirmation link to ${parsedEmail}. Open it in this browser to finish joining.`,
      );
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }
    setPreparingSignIn(true);
    try {
      const started = await beginSignIn({ email: parsedEmail });
      if (!started.success) {
        setError(errorMessage(started.userError.error));
        return;
      }
      const result = await signIn({
        email: parsedEmail,
        password,
        ticket: started.ticket,
      } as { email: string; password: string });
      if (result.status === "error") {
        setError(errorMessage(result.userError.error));
        return;
      }
      router.push(`/onboarding?next=${encodeURIComponent(next)}`);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setPreparingSignIn(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant={mode === "signin" ? "secondary" : "outline"}
          aria-pressed={mode === "signin"}
          className="min-h-12 flex-1 normal-case"
          onClick={() => {
            setMode("signin");
            setError(null);
            setNotice(null);
          }}
        >
          Sign in
        </Button>
        <Button
          type="button"
          variant={mode === "signup" ? "secondary" : "outline"}
          aria-pressed={mode === "signup"}
          className="min-h-12 flex-1 normal-case"
          onClick={() => {
            setMode("signup");
            setError(null);
            setNotice(null);
          }}
        >
          Create account
        </Button>
      </div>
      <form onSubmit={(event) => void onSubmit(event)} className="space-y-4">
        <Field>
          <FieldLabel htmlFor={emailId}>Email</FieldLabel>
          <Input
            id={emailId}
            name="email"
            type="email"
            autoComplete="username"
            maxLength={254}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={pending}
          />
        </Field>
        {mode !== "forgot" && (
          <Field>
            <FieldLabel htmlFor={passwordId}>Password</FieldLabel>
            <Input
              id={passwordId}
              name="password"
              type="password"
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={pending}
            />
            {mode === "signup" && (
              <FieldDescription>
                Use at least {minPasswordLength} characters.{" "}
                {password ? passwordHint(password) : null}
              </FieldDescription>
            )}
          </Field>
        )}
        {mode === "signup" && (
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
              disabled={pending}
            />
          </Field>
        )}
        {error && <Alert variant="destructive">{error}</Alert>}
        {notice && (
          <p role="status" className="font-bold">
            {notice}
          </p>
        )}
        <Button
          type="submit"
          variant="outline"
          disabled={pending}
          className="min-h-14 w-full bg-card text-base normal-case hover:bg-card hover:text-foreground"
        >
          {pending
            ? "Please wait…"
            : mode === "signup"
              ? "Create account with email"
              : mode === "forgot"
                ? "Send reset link"
                : "Sign in with email"}
        </Button>
      </form>
      {mode !== "forgot" ? (
        <Text size="sm">
          <button
            type="button"
            className="text-foreground underline underline-offset-4"
            onClick={() => {
              setMode("forgot");
              setError(null);
              setNotice(null);
            }}
          >
            Forgot password
          </button>
        </Text>
      ) : (
        <Text size="sm">
          <button
            type="button"
            className="text-foreground underline underline-offset-4"
            onClick={() => {
              setMode("signin");
              setError(null);
              setNotice(null);
            }}
          >
            Back to sign in
          </button>
        </Text>
      )}
      <Text size="sm" tone="muted">
        Email sign-in still uses the same membership as Google.{" "}
        <Link
          className="text-foreground underline underline-offset-4"
          href="/privacy"
        >
          Privacy policy
        </Link>
      </Text>
    </div>
  );
}
