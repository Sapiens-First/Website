"use client";

import { useEffect } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  volunteerFailureState,
  volunteerFallbackLink,
} from "@/lib/no-tech-kings/volunteer";
import { Container } from "@/components/shared/container";

export default function NoTechKingsError({
  error,
  reset,
  retry,
}: {
  error: unknown;
  reset: () => void;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const failure = volunteerFailureState();
  const again = retry ?? reset;
  return (
    <Container
      as="main"
      width="narrow"
      id="main"
      tabIndex={-1}
      className="py-10 focus:outline-none"
    >
      <Alert variant="destructive">
        {failure.message}{" "}
        <a
          href={volunteerFallbackLink.href}
          className="underline"
          data-volunteer-fallback
        >
          {volunteerFallbackLink.label}
        </a>
      </Alert>
      <Button variant="secondary" className="mt-4" onClick={() => again()}>
        Try again
      </Button>
    </Container>
  );
}
