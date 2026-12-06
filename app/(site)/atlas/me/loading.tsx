import { Heading } from "@/components/shared/heading";
import { Badge } from "@/components/ui/badge";

function Card() {
  return (
    <div
      className="rounded-2xl border border-border bg-card p-5.5"
      aria-hidden="true"
    >
      <div className="mb-3 h-3 w-24 rounded-full bg-foreground/5" />
      <div className="mb-3 h-7 w-40 rounded-md bg-foreground/5" />
      <div className="mb-2 h-3 w-full rounded-full bg-foreground/5" />
      <div className="h-3 w-2/3 rounded-full bg-foreground/5" />
    </div>
  );
}

export default function Loading() {
  return (
    <main
      className="mx-auto w-full max-w-300 px-4 pt-10 pb-16 sm:px-6"
      aria-busy="true"
    >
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
    </main>
  );
}
