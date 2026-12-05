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
        <Button
          key={chip.id}
          type="button"
          onClick={() => onRemove(chip.id)}
          variant="pill"
          size="sm"
          className="min-h-9 shrink-0"
        >
          <span>{chip.label}</span>
          <span className="text-coral-dark" aria-hidden="true">
            ×
          </span>
          <span className="sr-only">Remove {chip.label}</span>
        </Button>
      ))}
    </>
  );
}
import { Button } from "@/components/ui/button";
