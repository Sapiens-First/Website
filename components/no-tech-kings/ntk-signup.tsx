"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import Link from "next/link";
import { saveInterest } from "@/app/(public)/interest-actions";
import type { Interest } from "@/lib/members/interests";
import { ntkCopy, redesignCopy } from "@/lib/no-tech-kings/copy";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const supporterList = "membership" satisfies Interest;

export function NtkSignup() {
  const [state, action, pending] = useActionState(saveInterest, {
    message: "",
  });
  const statusRef = useRef<HTMLParagraphElement>(null);
  const inputId = useId();

  useEffect(() => {
    if (state.saved) statusRef.current?.focus();
  }, [state.saved]);

  if (state.saved) {
    return (
      <p
        ref={statusRef}
        role="status"
        tabIndex={-1}
        className="mx-auto mt-8 max-w-152 text-lg font-medium text-balance"
      >
        {redesignCopy.signupSuccess}
      </p>
    );
  }

  return (
    <div className="mx-auto mt-8 max-w-152">
      <form
        action={action}
        aria-busy={pending}
        className="flex flex-wrap justify-center gap-2"
      >
        <input type="hidden" name="interest" value={supporterList} />
        <div className="w-full sm:min-w-64 sm:flex-1">
          <Label className="sr-only" htmlFor={inputId}>
            Email address
          </Label>
          <Input
            id={inputId}
            className="h-14 bg-background/60"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            placeholder="Email address"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={pending}
          className="h-14 max-sm:w-full"
        >
          {pending ? "Saving…" : ntkCopy.signupButton}
        </Button>
      </form>
      {state.message ? (
        <Alert variant="destructive" className="mt-3.5">
          {state.message}
        </Alert>
      ) : null}
      <p className="mx-auto mt-3.5 max-w-md text-sm text-muted-foreground text-shadow-md">
        {redesignCopy.signupPrivacy}{" "}
        <Link href="/privacy" className="font-bold underline">
          Privacy
        </Link>
      </p>
    </div>
  );
}
