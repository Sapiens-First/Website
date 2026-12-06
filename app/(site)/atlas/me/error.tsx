"use client";

import { Heading } from "@/components/shared/heading";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/shared/text";
import { Container } from "@/components/shared/container";

export default function MyRolesError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  return (
    <Container as="main" className="pt-10 pb-16">
      <Badge tone="inverse" className="mb-3">
        Atlas
      </Badge>
      <Heading
        as="h1"

        className="mb-8 normal-case"
      >
        Your roles
      </Heading>
      <Alert
        variant="destructive"
        className="max-w-2xl border-l-4 bg-accent p-6"
      >
        <p className="font-bold text-foreground">
          We couldn&apos;t load your roles.
        </p>
        <Text size="sm" className="mt-2 mb-4">
          Something went wrong on our side. Your roles haven&apos;t changed.
        </Text>
        <Button
          size="sm"
          onClick={() => {
            router.refresh();
            reset();
          }}
        >
          Try again
        </Button>
      </Alert>
    </Container>
  );
}
