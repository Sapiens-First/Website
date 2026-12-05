"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";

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
    <main className="border-b-2 border-ink bg-paper py-32 max-sm:py-20">
      <Container width="content">
        <Badge tone="ink" className="mb-5">
          Error
        </Badge>
        <h1 className="text-6xl lg:text-8xl">Something went wrong.</h1>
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
