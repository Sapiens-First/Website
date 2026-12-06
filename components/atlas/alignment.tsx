import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { alignmentMatrix, type AtlasData } from "@/lib/atlas/model";
import { RecordLink } from "./record-details";
import { cn } from "@/lib/cn";
import { Text } from "@/components/shared/text";

const head =
  "sticky top-0 z-2 max-w-sm border-b border-border bg-card px-3.5 py-3 align-bottom text-xs leading-normal font-bold tracking-wider wrap-anywhere uppercase";

export function Alignment({
  data,
  selected,
  rowType,
  setRowType,
  highlighted,
  setHighlighted,
}: {
  data: AtlasData;
  selected: string;
  rowType: string;
  setRowType: (type: string) => void;
  highlighted: string;
  setHighlighted: (id: string) => void;
}) {
  const { rows, cols, cells } = alignmentMatrix(data, rowType);
  return (
    <div>
      <ToggleGroup
        type="single"
        className="mb-3"
        aria-label="Alignment rows"
        value={rowType}
        onValueChange={(type) => {
          if (!type) return;
          setRowType(type);
          setHighlighted("");
        }}
      >
        {["Project", "Program"].map((type) => (
          <ToggleGroupItem key={type} value={type}>
            {type}s
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {!cols.length ? (
        <div className="max-w-2xl px-2 py-8 text-sm leading-relaxed">
          <p>
            No links between projects or programs and the goals they support
            have been recorded yet.
          </p>
          <Text size="caption" className="mt-2.5">
            This view shows those links.
          </Text>
        </div>
      ) : (
        <>
          <div
            className="max-h-180 overflow-auto border border-border"
            tabIndex={0}
            role="region"
            aria-label="Alignment matrix"
          >
            <table className="w-full border-separate border-spacing-0 text-sm">
              <caption className="sr-only">
                {rowType}s and what they support
              </caption>
              <thead>
                <tr>
                  <th className={head} />
                  {cols.map((col) => (
                    <th
                      scope="col"
                      key={col.ID}
                      className={cn(
                        head,
                        col.ID === highlighted && "bg-primary/6",
                      )}
                    >
                      <Button
                        variant="link"
                        size="sm"
                        className="tracking-wide whitespace-nowrap uppercase no-underline aria-pressed:text-emphasis"
                        type="button"
                        aria-pressed={col.ID === highlighted}
                        onClick={() =>
                          setHighlighted(col.ID === highlighted ? "" : col.ID)
                        }
                      >
                        {col.Name}
                      </Button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows
                  .filter((row) =>
                    cols.some((col) => cells.has(`${row.ID}|${col.ID}`)),
                  )
                  .map((row) => (
                    <tr key={row.ID}>
                      <th
                        scope="row"
                        className={cn(
                          "sticky left-0 z-1 max-w-sm min-w-44 border-b border-border bg-card p-3.5 text-left leading-normal font-bold wrap-anywhere",
                          selected === row.ID && "inset-shadow-bar",
                        )}
                      >
                        <RecordLink id={row.ID} format="alignment" />
                      </th>
                      {cols.map((col) => {
                        const relation = cells.get(`${row.ID}|${col.ID}`);
                        return (
                          <td
                            key={col.ID}
                            className="max-w-sm min-w-24 border-b border-border p-3.5 text-center leading-normal"
                          >
                            {relation && (
                              <span
                                className="text-emphasis"
                                role="img"
                                aria-label={`${row.Name} supports ${col.Name}`}
                                title={relation.Notes || undefined}
                              >
                                ●
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <Text size="caption" className="mt-3">
            Select a name to read its details. Select a column to highlight
            everything that supports that priority.
          </Text>
        </>
      )}
    </div>
  );
}
