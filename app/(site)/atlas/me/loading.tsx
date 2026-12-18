import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/shared/heading";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";
import { atlasPublic } from "@/lib/site";

export default function Loading() {
  if (!atlasPublic) notFound();
  return (
    <Container as="main" className="pt-10 pb-16" aria-busy="true">
      <Badge tone="inverse" className="mb-3">
        Atlas
      </Badge>
      <Heading as="h1" className="normal-case">
        Your roles
      </Heading>
      <p className="sr-only" role="status">
        Loading your roles…
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2" aria-hidden="true">
        {[0, 1, 2, 3].map((card) => (
          <Card key={card} tone="subtle" className="gap-3 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-3" />
            <Skeleton className="h-3 w-2/3" />
          </Card>
        ))}
      </div>
    </Container>
  );
}
