import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="border-b-2 border-ink bg-paper py-32 max-sm:py-20">
      <Container width="content">
        <Badge tone="ink" className="mb-5">
          Error 404
        </Badge>
        <h1 className="text-6xl lg:text-8xl">Page not found.</h1>
        <Text size="lead" className="mt-6 max-w-xl">
          The page you&apos;re looking for has moved or doesn&apos;t exist.
        </Text>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild variant="primary">
            <Link href="/">Back to home</Link>
          </Button>
          <Button asChild>
            <Link href="/join">Join →</Link>
          </Button>
        </div>
      </Container>
    </main>
  );
}
