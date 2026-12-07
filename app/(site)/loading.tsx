import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <Container
      as="main"
      width="content"
      className="py-16 sm:py-24"
      aria-busy="true"
    >
      <p className="sr-only" role="status">
        Loading…
      </p>
      <div className="space-y-5" aria-hidden="true">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-14 w-4/5" />
        <Skeleton className="h-14 w-3/5" />
        <Skeleton className="mt-8 h-4" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </Container>
  );
}
