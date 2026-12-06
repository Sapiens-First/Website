import { Heading } from "@/components/shared/heading";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/shared/container";

function Card() {
  return (
    <div className="border border-border bg-card p-5.5" aria-hidden="true">
      <div className="mb-3 h-3 w-24 bg-subtle" />
      <div className="mb-3 h-7 w-40 bg-subtle" />
      <div className="mb-2 h-3 w-full bg-subtle" />
      <div className="h-3 w-2/3 bg-subtle" />
    </div>
  );
}

export default function Loading() {
  return (
    <Container as="main" className="pt-10 pb-16" aria-busy="true">
      <Badge tone="inverse" className="mb-3">
        Atlas
      </Badge>
      <Heading
        as="h1"

        className="normal-case"
      >
        Your roles
      </Heading>
      <p className="sr-only" role="status">
        Loading your roles…
      </p>
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card />
        <Card />
        <Card />
        <Card />
      </div>
    </Container>
  );
}
