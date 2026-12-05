export function EmptyState({
  kind,
  onClear,
}: {
  kind: "none" | "filtered";
  onClear: () => void;
}) {
  if (kind === "none") {
    return (
      <div className="rounded-lg border border-line bg-white p-10 text-center">
        <Heading
          as="h3"
          size="sm"
          className="text-3xl leading-normal tracking-normal normal-case"
        >
          No open roles right now
        </Heading>
        <p className="mt-2 text-muted-foreground">
          Check back as the Q1 2027 buildout changes.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-line bg-white p-10 text-center">
      <Heading
        as="h3"
        size="sm"
        className="text-3xl leading-normal tracking-normal normal-case"
      >
        No roles match
      </Heading>
      <p className="mt-2 text-muted-foreground">
        Try clearing filters or changing the search above.
      </p>
      <Button
        type="button"
        onClick={onClear}
        variant="secondary"
        className="mt-4 min-h-11 rounded-full px-5 py-0 font-bold normal-case"
      >
        Clear filters
      </Button>
    </div>
  );
}
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
