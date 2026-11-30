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
        <h3 className="font-display text-3xl font-extrabold normal-case">
          No open roles right now
        </h3>
        <p className="mt-2 text-muted-foreground">
          Check back as the Q1 2027 buildout changes.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-line bg-white p-10 text-center">
      <h3 className="font-display text-3xl font-extrabold normal-case">
        No roles match
      </h3>
      <p className="mt-2 text-muted-foreground">
        Try clearing filters or changing the search above.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-4 min-h-11 rounded-full border-2 border-ink bg-brand-yellow px-5 text-sm font-bold"
      >
        Clear filters
      </button>
    </div>
  );
}
