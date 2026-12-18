"use client";

import { useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";

function GoogleMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285f4"
        d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24.4v7.42h10.77a9.21 9.21 0 0 1-4 6.05v5.02h6.48c3.79-3.49 5.96-8.64 5.96-14.57Z"
      />
      <path
        fill="#34a853"
        d="M24.4 44c5.4 0 9.93-1.79 13.24-4.97l-6.48-5.02c-1.8 1.21-4.1 1.94-6.76 1.94-5.21 0-9.63-3.52-11.21-8.26H6.5v5.18A20 20 0 0 0 24.4 44Z"
      />
      <path
        fill="#fbbc05"
        d="M13.19 27.69a12 12 0 0 1 0-7.38v-5.18H6.5a20 20 0 0 0 0 17.74l6.69-5.18Z"
      />
      <path
        fill="#ea4335"
        d="M24.4 12.05c2.94 0 5.56 1.01 7.64 3l5.73-5.73C34.31 6.09 29.8 4 24.4 4a20 20 0 0 0-17.9 11.13l6.69 5.18c1.58-4.74 6-8.26 11.21-8.26Z"
      />
    </svg>
  );
}

export function GoogleSignIn({ next }: { next: string }) {
  const { signIn } = useSignInWithGoogle(api.auth);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void signIn({
          redirectTo: `${window.location.origin}/onboarding?next=${encodeURIComponent(next)}`,
        });
      }}
    >
      <Button
        type="submit"
        variant="outline"
        className="min-h-14 w-full gap-3 bg-card text-base normal-case hover:bg-card hover:text-foreground"
      >
        <GoogleMark />
        Continue with Google
      </Button>
    </form>
  );
}
