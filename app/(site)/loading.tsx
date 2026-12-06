import { Heading } from "@/components/shared/heading";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/shared/text";

export default function Loading() {
  return (
    <main aria-busy="true" className="min-h-[50svh] py-16 sm:py-24">
      <Container width="content">
        <div role="status" aria-live="polite">
          <Badge tone="inverse" className="mb-5">
            Please wait
          </Badge>
          <Heading as="h1" size="xl" className="mt-5">
            Loading…
          </Heading>
          <Text className="mt-6">Your page will be ready in a moment.</Text>
        </div>
      </Container>
    </main>
  );
}
