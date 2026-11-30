export function ActiveChips({
  chips,
  onRemove,
}: {
  chips: { id: string; label: string }[];
  onRemove: (id: string) => void;
}) {
  return (
    <>
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => onRemove(chip.id)}
          className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-3 text-xs font-bold"
        >
          <span>{chip.label}</span>
          <span className="text-coral-dark" aria-hidden="true">
            ×
          </span>
          <span className="sr-only">Remove {chip.label}</span>
        </button>
      ))}
    </>
  );
}
