"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import Link from "next/link";
import { saveInterest } from "@/app/(public)/interest-actions";
import type { Interest } from "@/lib/members/interests";
import { ntkCopy, redesignCopy } from "@/lib/no-tech-kings/copy";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import styles from "./ntk.module.css";

const supporterList = "membership" satisfies Interest;

export function NtkSignup({
  stacked = false,
  className,
}: {
  stacked?: boolean;
  className?: string;
}) {
  const [state, action, pending] = useActionState(saveInterest, {
    message: "",
  });
  const statusRef = useRef<HTMLParagraphElement>(null);
  const inputId = useId();

  useEffect(() => {
    if (state.saved) statusRef.current?.focus();
  }, [state.saved]);

  const classes = [
    styles.signup,
    stacked ? styles.signupStacked : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (state.saved) {
    return (
      <div className={classes}>
        <p
          ref={statusRef}
          role="status"
          tabIndex={-1}
          className={styles.success}
        >
          {redesignCopy.signupSuccess}
        </p>
      </div>
    );
  }

  return (
    <div className={classes} data-theme="ntk">
      <form action={action} aria-busy={pending} className={styles.form}>
        <input type="hidden" name="interest" value={supporterList} />
        <div className={styles.field}>
          <label className={styles.srOnly} htmlFor={inputId}>
            Email address
          </label>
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
          className={`h-14 ${styles.button}`}
        >
          {pending ? "Saving…" : ntkCopy.signupButton}
        </Button>
      </form>
      {state.message ? (
        <Alert variant="destructive" className={styles.error}>
          {state.message}
        </Alert>
      ) : null}
      <p className={styles.privacy}>
        {redesignCopy.signupPrivacy} <Link href="/privacy">Privacy</Link>
      </p>
    </div>
  );
}
