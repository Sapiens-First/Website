import { Card } from "@/components/ui/card";
import { Eyebrow, Text } from "@/components/shared/text";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Heading } from "@/components/shared/heading";
import { cn } from "@/lib/cn";
import { Fragment, type CSSProperties } from "react";
import {
  isCurrent,
  parentField,
  assigneeName,
  recordHref,
  type AtlasData,
  type AtlasRow,
  type Format,
} from "@/lib/atlas/model";
import { useAtlasLookups, AssigneeChip } from "@/components/atlas/holders";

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
    <ul className="list-none space-y-1.5 [&_a]:inline-flex [&_a]:items-center [&_a]:gap-1.5 [&_a:hover]:text-emphasis">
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
          <Text key={id} size="caption" className="mt-2">
            Energized by <Assignee row={owner} />
          </Text>
        ) : null;
      })}
      {result.kind === "undelegated" && (
        <Text size="caption" className="mt-2">
          Held by this circle; not delegated to a role.
        </Text>
      )}
      {result.kind === "unfilled" && (
        <Text size="caption" className="mt-2">
          The role retains responsibility for this work. Circle Lead coverage
          applies while the role is unfilled.
        </Text>
      )}
      {result.kind === "unknown" && (
        <Text size="caption" className="mt-2">
          Containing circle not recorded; default responsibility cannot be
          resolved.
        </Text>
      )}
      {coverage && (
        <Text size="caption" className="mt-2">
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
        </Text>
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
export function RecordDetails({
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
    <Card
      asChild
      tone="subtle"
      className={cn(
        "mb-5 scroll-mt-36 gap-0 border-t-4 border-t-emphasis max-md:p-4",
        compact && "max-h-200 overflow-y-auto p-5 max-md:max-h-none",
      )}
    >
      <section aria-labelledby="record-title">
        <a
          className="text-xs font-bold tracking-wide text-foreground hover:text-emphasis"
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
          size="title"
          className="mt-4 wrap-anywhere"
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
            <Text size="caption" className="">
              {row.ID} · {row.Type} · {row.Status}
            </Text>
            {parents.length > 0 && (
              <>
                <Eyebrow as="h3" tone="plain" className={sub}>
                  Part of
                </Eyebrow>
                <LinkedRecords ids={parents} format={format} />
              </>
            )}
            <Text size="base" className="mt-4">
              {row.Purpose || "Purpose not documented."}
            </Text>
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
                  className="mt-5 border-t border-t-border pt-3.5"
                >
                  <AccordionTrigger className="flex-none justify-start font-bold text-foreground underline underline-offset-2 hover:text-emphasis">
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
                            className="mb-2.5 border-l-2 border-l-border pl-3.5"
                          >
                            {labels[relation.Relationship]?.[outgoing ? 0 : 1]}{" "}
                            <RecordLink
                              id={relation[outgoing ? "To ID" : "From ID"]}
                            />
                            <Text as="span" size="caption" className="block">
                              {dates} · {state}
                            </Text>
                            {relation.Notes && (
                              <Text as="span" size="caption" className="block">
                                {relation.Notes}
                              </Text>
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
      </section>
    </Card>
  );
}

const masks = {
  circle:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='6.5' fill='none' stroke='%23000' stroke-width='1.5'/%3E%3Ccircle cx='8' cy='8' r='2.4' fill='%23000'/%3E%3C/svg%3E\")",
  role: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='5.4' r='2.6' fill='none' stroke='%23000' stroke-width='1.5'/%3E%3Cpath d='M2.6 14c.7-3 2.8-4.6 5.4-4.6s4.7 1.6 5.4 4.6' fill='none' stroke='%23000' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E\")",
  mission:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 1v14M8 3l5 2.5L8 8 3 5.5 8 3z' fill='none' stroke='%23000' stroke-width='1.4' stroke-linejoin='round'/%3E%3C/svg%3E\")",
  pillar:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 1.5l6 3v3c0 4-2.6 6.4-6 7-3.4-.6-6-3-6-7v-3z' fill='none' stroke='%23000' stroke-width='1.4' stroke-linejoin='round'/%3E%3C/svg%3E\")",
  program:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M2.5 2.5v11M2.5 2.5h8.3l-1.6 2.7 1.6 2.6H2.5' fill='none' stroke='%23000' stroke-width='1.4' stroke-linejoin='round'/%3E%3C/svg%3E\")",
  project:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect x='2.5' y='2.5' width='11' height='11' rx='2' fill='none' stroke='%23000' stroke-width='1.4'/%3E%3Cpath d='M5 8.2l2 2 4-4.4' fill='none' stroke='%23000' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")",
  product:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 1.5l6 3.3v6.4L8 14.5l-6-3.3V4.8z' fill='none' stroke='%23000' stroke-width='1.4' stroke-linejoin='round'/%3E%3Cpath d='M2 4.8L8 8l6-3.2M8 8v6.5' fill='none' stroke='%23000' stroke-width='1.2'/%3E%3C/svg%3E\")",
};

const types: Record<string, keyof typeof masks> = {
  Mission: "mission",
  Pillar: "pillar",
  Objective: "pillar",
  Program: "program",
  Domain: "product",
  "Product/Service": "product",
  Project: "project",
  Circle: "circle",
  Role: "role",
  Person: "role",
};

export function TypeIcon({ type }: { type: string }) {
  return (
    <span
      aria-hidden="true"
      className="mr-2 inline-block size-4 flex-none bg-current mask-(--icon) mask-contain mask-center mask-no-repeat align-[-3px] opacity-82"
      style={{ "--icon": masks[types[type] || "role"] } as CSSProperties}
    />
  );
}
