import { Eyebrow } from "@/components/ui/text";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import { cn } from "@/lib/cn";
import { Fragment } from "react";
import {
  isCurrent,
  parentField,
  assigneeName,
  recordHref,
  type AtlasData,
  type AtlasRow,
  type Format,
} from "@/lib/atlas/model";
import { useAtlasLookups } from "./atlas-lookups-context";
import AssigneeChip from "./assignee-chip";

export { TypeIcon } from "./type-icon";
import { TypeIcon } from "./type-icon";

export function RecordLink({
  id,
  format,
  className,
}: {
  id: string;
  format?: Format;
  className?: string;
}) {
  const { rowsById } = useAtlasLookups();
  const row = rowsById.get(id);
  return (
    <a className={className} href={recordHref(id, format)}>
      {row && <TypeIcon type={row.Type} />}
      {row?.Name || id}
    </a>
  );
}
function Assignee({ row }: { row: AtlasRow }) {
  return <AssigneeChip row={row} />;
}
export function LinkedRecords({
  ids,
  format,
}: {
  ids: readonly string[];
  format?: Format;
}) {
  if (!ids.length) return <span>Not recorded</span>;
  return (
    <ul className="list-none space-y-1.5 [&_a]:inline-flex [&_a]:items-center [&_a]:gap-1.5 [&_a:hover]:text-coral-dark">
      {ids.map((id) => (
        <li key={id}>
          <RecordLink id={id} format={format} />
        </li>
      ))}
    </ul>
  );
}
export function Ownership({ row, format }: { row: AtlasRow; format?: Format }) {
  const { rowsById, responsibilityByDomain } = useAtlasLookups();
  const result = responsibilityByDomain.get(row.ID);
  if (!result) return <span>Not recorded</span>;
  const coverage = result.coverage;
  return (
    <>
      <LinkedRecords ids={result.ids} format={format} />
      {result.ids.map((id) => {
        const owner = rowsById.get(id);
        return owner && assigneeName(owner) ? (
          <p key={id} className={"mt-2 text-xs leading-relaxed"}>
            Energized by <Assignee row={owner} />
          </p>
        ) : null;
      })}
      {result.kind === "undelegated" && (
        <p className={"mt-2 text-xs leading-relaxed"}>
          Held by this circle; not delegated to a role.
        </p>
      )}
      {result.kind === "unfilled" && (
        <p className={"mt-2 text-xs leading-relaxed"}>
          The role retains responsibility for this work. Circle Lead coverage
          applies while the role is unfilled.
        </p>
      )}
      {result.kind === "unknown" && (
        <p className={"mt-2 text-xs leading-relaxed"}>
          Containing circle not recorded; default responsibility cannot be
          resolved.
        </p>
      )}
      {coverage && (
        <p className={"mt-2 text-xs leading-relaxed"}>
          {coverage.circleId && (
            <>
              Coverage through <RecordLink id={coverage.circleId} />:{" "}
            </>
          )}
          {coverage.reason === "assigned" && rowsById.get(coverage.circleId) ? (
            <>
              Circle Lead —{" "}
              <AssigneeChip row={rowsById.get(coverage.circleId)!} />
            </>
          ) : coverage.reason === "anchor" ? (
            "The anchor circle has no default Circle Lead; a policy must establish coverage."
          ) : coverage.reason === "policy" ? (
            `Governance policy: ${coverage.note}`
          ) : (
            "Circle Lead assignment is not recorded."
          )}
        </p>
      )}
    </>
  );
}
export function extraFields(row: AtlasRow) {
  const omit = new Set([
    "ID",
    "Name",
    "Type",
    "Purpose",
    "Parent ID",
    "Parent Circle ID",
    "Status",
    "Display initials",
    "Engagement level",
    "Definition note",
    "Assignment basis",
    "Person name",
    "Assignee",
    "SOP Notes",
  ]);
  const fields = Object.entries(row).filter(
    ([key, value]) =>
      !omit.has(key) &&
      (value || key === "Accountabilities" || key === "Privileges"),
  );
  if (row.Type === "Role" && !fields.some(([key]) => key === "Privileges"))
    fields.push(["Privileges", ""]);
  return fields;
}
const fieldLayouts = {
  list: ["mt-3", "mt-2.5", "mt-0.5"],
  grid: [
    "mt-5 grid grid-cols-2 gap-x-5 gap-y-2.5 text-sm max-md:grid-cols-1 max-md:gap-1.5",
    "wrap-anywhere",
    "wrap-anywhere max-md:mb-2.5",
  ],
  stack: ["mt-5 grid gap-1.5 text-sm", "wrap-anywhere", "mb-2.5 wrap-anywhere"],
};

const sub = "mt-5 mb-1.5";

export function FieldsList({
  fields,
  layout = "list",
}: {
  fields: string[][];
  layout?: keyof typeof fieldLayouts;
}) {
  const [list, term, detail] = fieldLayouts[layout];
  return (
    <dl className={list}>
      {fields.map(([key, value]) => (
        <Fragment key={key}>
          <Eyebrow as="dt" tone="plain" className={term}>
            {key}
          </Eyebrow>
          <dd className={cn("whitespace-pre-wrap", detail)}>
            {key === "Circle ID" && value ? (
              <RecordLink id={value} />
            ) : ["Accountabilities", "Privileges"].includes(key) && value ? (
              <ul className="list-disc space-y-1.5 pl-5">
                {value
                  .split(/[;\n]+/)
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((text, i) => (
                    <li key={i}>{text}</li>
                  ))}
              </ul>
            ) : key.endsWith("URL") && /^https?:\/\//.test(value) ? (
              <a href={value} target="_blank" rel="noopener noreferrer">
                {value}
              </a>
            ) : (
              value || "Not documented"
            )}
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}
export default function RecordDetails({
  id,
  data,
  format,
  today,
  group,
  compact = false,
}: {
  id: string;
  data: AtlasData;
  format: Format;
  today: string;
  group: "domains" | "governance";
  compact?: boolean;
}) {
  const { rowsById, domainsByOwner } = useAtlasLookups();
  const row = rowsById.get(id);
  const parents: string[] = [],
    seen = new Set([id]);
  let parent = row?.[parentField(group)];
  while (parent && !seen.has(parent)) {
    seen.add(parent);
    parents.unshift(parent);
    parent = rowsById.get(parent)?.[parentField(group)];
  }
  const children = data[group]
    .filter((item) => item[parentField(group)] === id)
    .map((item) => item.ID);
  const owned = domainsByOwner.get(id) ?? [];
  const history = data.relationships.filter(
    (item) => item["From ID"] === id || item["To ID"] === id,
  );
  const notes = row
    ? ["Definition note", "Assignment basis"]
        .filter((key) => row[key])
        .map((key) => [key, row[key]])
    : [];
  const layout = compact ? "stack" : "grid";
  const labels: Record<string, string[]> = {
    owns: ["Owns", "Owned by"],
    supports: ["Supports", "Supported by"],
    succeeds: ["Succeeds", "Succeeded by"],
  };
  return (
    <Section
      tone="clear"
      spacing="none"
      className={cn(
        "mb-5 scroll-mt-36 rounded-lg border border-t-3 border-line border-t-coral-dark bg-white p-6 max-md:p-4 max-sm:rounded-none",
        compact && "max-h-200 overflow-y-auto p-5 max-md:max-h-none",
      )}
      aria-labelledby="record-title"
    >
      <a
        className="text-xs font-bold tracking-wide text-ink hover:text-coral-dark"
        href={`#${group}/${format}`}
      >
        {format === "circles"
          ? "← All circles"
          : format === "outline"
            ? "← Full explorer"
            : format === "alignment"
              ? "← Alignment matrix"
              : "← Back to list"}
      </a>
      <Heading
        size="sm"
        className="mt-4 font-bold tracking-normal wrap-anywhere normal-case"
        id="record-title"
        tabIndex={-1}
      >
        {row && <TypeIcon type={row.Type} />}
        {row?.Name || "Record not found"}
      </Heading>
      {!row ? (
        <p>No record exists for {id}.</p>
      ) : (
        <>
          <p className={"text-xs tracking-wide"}>
            {row.ID} · {row.Type} · {row.Status}
          </p>
          {parents.length > 0 && (
            <>
              <Eyebrow as="h3" tone="plain" className={sub}>
                Part of
              </Eyebrow>
              <LinkedRecords ids={parents} format={format} />
            </>
          )}
          <p className={"mt-4 text-base leading-relaxed"}>
            {row.Purpose || "Purpose not documented."}
          </p>
          {group === "domains" ? (
            <>
              <Eyebrow as="h3" tone="plain" className={sub}>
                Responsibility
              </Eyebrow>
              <Ownership row={row} format={format} />
            </>
          ) : (
            owned.length > 0 && (
              <>
                <Eyebrow as="h3" tone="plain" className={sub}>
                  Linked work
                </Eyebrow>
                <LinkedRecords ids={owned} />
              </>
            )
          )}
          {group === "governance" && row.Status !== "Retired" && (
            <>
              <Eyebrow as="h3" tone="plain" className={sub}>
                Filled by
              </Eyebrow>
              <p>
                <Assignee row={row} />
              </p>
            </>
          )}
          <FieldsList fields={extraFields(row)} layout={layout} />
          {children.length > 0 && (
            <>
              <Eyebrow as="h3" tone="plain" className={sub}>
                Contains
              </Eyebrow>
              <LinkedRecords ids={children} format={format} />
            </>
          )}
          {(history.length > 0 || notes.length > 0) && (
            <Accordion type="single" collapsible>
              <AccordionItem
                value="item"
                className="mt-5 border-t border-t-line pt-3.5"
              >
                <AccordionTrigger className="flex-none justify-start font-semibold text-ink underline underline-offset-2 hover:text-coral-dark">
                  History &amp; notes
                </AccordionTrigger>
                <AccordionContent>
                  {notes.length > 0 && (
                    <FieldsList fields={notes} layout={layout} />
                  )}
                  <ul className="list-none text-sm leading-normal">
                    {history.map((relation) => {
                      const outgoing = relation["From ID"] === id;
                      const state = isCurrent(relation, today)
                        ? "Current"
                        : relation["Valid from"] &&
                            today < relation["Valid from"]
                          ? "Scheduled"
                          : "Ended";
                      const dates =
                        relation["Valid from"] || relation["Valid until"]
                          ? `${relation["Valid from"] || "start not recorded"} → ${relation["Valid until"] || "ongoing"}`
                          : "Dates not recorded";
                      return (
                        <li
                          key={relation.ID}
                          className="mb-2.5 border-l-2 border-l-line pl-3.5"
                        >
                          {labels[relation.Relationship]?.[outgoing ? 0 : 1]}{" "}
                          <RecordLink
                            id={relation[outgoing ? "To ID" : "From ID"]}
                          />
                          <small className="block text-xs">
                            {dates} · {state}
                          </small>
                          {relation.Notes && (
                            <small className="block text-xs">
                              {relation.Notes}
                            </small>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
        </>
      )}
    </Section>
  );
}
