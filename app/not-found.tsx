import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/shared/text";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteLayout>
      <main className="border-b-2 border-border-strong bg-background py-32 max-sm:py-20">
        <Container width="content">
          <Badge tone="inverse" className="mb-5">
            Error 404
          </Badge>
          <Heading as="h1" size="display">
            Page not found.
          </Heading>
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
    </SiteLayout>
  );
}
