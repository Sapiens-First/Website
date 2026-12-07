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
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const failure = volunteerFailureState();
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
      <Button variant="secondary" className="mt-4" onClick={() => retry()}>
        Try again
      </Button>
    </Container>
  );
}
