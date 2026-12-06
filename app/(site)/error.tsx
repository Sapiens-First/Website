"use client";

import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import { useEffect } from "react";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/shared/text";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="border-b-2 border-border-strong bg-background py-32 max-sm:py-20">
      <Container width="content">
        <Badge tone="inverse" className="mb-5">
          Error
        </Badge>
        <Heading as="h1" size="display">
          Something went wrong.
        </Heading>
        <Text size="lead" className="mt-6 max-w-xl">
          This page couldn&apos;t load. Try again, or head back home.
        </Text>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button variant="primary" onClick={retry}>
            Try again
          </Button>
          <Button asChild>
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </Container>
    </main>
  );
}
