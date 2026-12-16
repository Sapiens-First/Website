"use client";

import { useEffect } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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

  return (
    <Container
      as="main"
      width="narrow"
      id="main"
      tabIndex={-1}
      className="py-10 focus:outline-none"
    >
      <Alert variant="destructive">We couldn’t load this page.</Alert>
      <Button variant="secondary" className="mt-4" onClick={() => retry()}>
        Try again
      </Button>
    </Container>
  );
}
