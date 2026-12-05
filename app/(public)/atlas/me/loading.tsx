import { Heading } from "@/components/ui/heading";
import { Badge } from "@/components/ui/badge";

function Card() {
  return (
    <div
      className="rounded-2xl border border-ink/14 bg-white p-5.5"
      aria-hidden="true"
    >
      <div className="mb-3 h-3 w-24 rounded-full bg-ink/6" />
      <div className="mb-3 h-7 w-40 rounded-md bg-ink/6" />
      <div className="mb-2 h-3 w-full rounded-full bg-ink/6" />
      <div className="h-3 w-2/3 rounded-full bg-ink/6" />
    </div>
  );
}

export default function Loading() {
  return (
    <main
      className="mx-auto w-full max-w-300 px-4 pt-10 pb-16 sm:px-6"
      aria-busy="true"
    >
      <Badge tone="ink" className="mb-3">
        Atlas
      </Badge>
      <Heading
        as="h1"
        size="sm"
        className="text-4xl leading-none normal-case sm:text-6xl"
      >
        Your roles
      </Heading>
      <p className="sr-only" role="status">
        Loading your roles…
      </p>
      <div className="mt-8 grid grid-cols-1 gap-4 min-[860px]:grid-cols-2">
        <Card />
        <Card />
        <Card />
        <Card />
      </div>
    </main>
  );
}
