import { Heading } from "@/components/shared/heading";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";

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
          <p className="mt-6 text-lg">Your page will be ready in a moment.</p>
        </div>
      </Container>
    </main>
  );
}
