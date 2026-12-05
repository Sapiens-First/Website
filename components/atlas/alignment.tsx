import { Button } from "@/components/ui/button";
import { alignmentMatrix, type AtlasData } from "@/lib/atlas/model";
import { RecordLink } from "./record-details";
import { cn } from "@/lib/cn";

const head =
  "sticky top-0 z-2 max-w-sm border-b border-line bg-white px-3.5 py-3 align-bottom text-xs leading-normal font-bold tracking-wider wrap-anywhere uppercase";

export default function Alignment({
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
      <div
        className="mb-3 inline-flex rounded-full border border-line bg-soft p-1"
        role="radiogroup"
        aria-label="Alignment rows"
      >
        {["Project", "Program"].map((type) => (
          <Button
            key={type}
            variant="segment"
            size="sm"
            role="radio"
            aria-checked={type === rowType}
            onClick={() => {
              setRowType(type);
              setHighlighted("");
            }}
          >
            {type}s
          </Button>
        ))}
      </div>
      {!cols.length ? (
        <div className="max-w-2xl px-2 py-8 text-sm leading-relaxed">
          <p>
            No links between projects or programs and the goals they support
            have been recorded yet.
          </p>
          <p className={"mt-2.5 text-xs"}>This view shows those links.</p>
        </div>
      ) : (
        <>
          <div
            className="max-h-180 overflow-auto rounded-lg border border-line"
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
                        col.ID === highlighted && "bg-coral/6",
                      )}
                    >
                      <Button
                        variant="text"
                        size="sm"
                        className="tracking-wide whitespace-nowrap uppercase no-underline aria-pressed:text-coral-dark"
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
                          "sticky left-0 z-1 max-w-sm min-w-44 border-b border-rule bg-white p-3.5 text-left leading-normal font-semibold wrap-anywhere",
                          selected === row.ID &&
                            "shadow-[inset_3px_0_0_var(--color-coral-dark)]",
                        )}
                      >
                        <RecordLink id={row.ID} format="alignment" />
                      </th>
                      {cols.map((col) => {
                        const relation = cells.get(`${row.ID}|${col.ID}`);
                        return (
                          <td
                            key={col.ID}
                            className="max-w-sm min-w-24 border-b border-rule p-3.5 text-center leading-normal"
                          >
                            {relation && (
                              <span
                                className="text-coral-dark"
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
          <p className="mt-3 text-xs leading-relaxed">
            Select a name to read its details. Select a column to highlight
            everything that supports that priority.
          </p>
        </>
      )}
    </div>
  );
}
