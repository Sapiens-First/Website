"use client";

import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import { useMemo } from "react";
import { circleLayout } from "@/lib/atlas/circles";
import {
  chartGovernance,
  fillMarks,
  roleDisplayTitle,
  saplingIds,
  type BuildOutRow,
} from "@/lib/atlas/build-out";
import { INTERIM_LEAD_STATUS } from "@/lib/atlas/open-roles";
import type { FillState } from "@/lib/atlas/fill";
import type { AtlasRow } from "@/lib/atlas/model";
import Circles from "./circles";
import AtlasChart from "./options/atlas-chart";
import { Sapling } from "./sapling";
import { marker } from "./options/text";

const LABELS: Record<FillState, string> = {
  filled: "Filled",
  open: "Open",
  roadmap: "Roadmap",
};

function draftCounts(rows: readonly BuildOutRow[]) {
  const roles = rows.filter((row) => row.type === "Role");
  const circles = rows.filter((row) => row.type === "Circle");
  const tally = (state: FillState) =>
    roles.filter((row) => row.fill_state === state).length;
  return `${roles.length} fillable roles: ${tally("open")} open, ${tally("filled")} filled, and ${tally("roadmap")} on the roadmap, across ${circles.length} circles under California No Tech Kings.`;
}

const COLORS: Record<FillState, string> = {
  filled: "var(--color-ink)",
  open: "var(--color-coral)",
  roadmap: "var(--color-muted-foreground)",
};

export function BuildOut({
  rows,
  live,
  selected,
  format,
  query,
  onFormat,
}: {
  rows: readonly BuildOutRow[];
  live: readonly AtlasRow[];
  selected: string;
  format: "chart" | "quiet";
  query: string;
  onFormat: (format: "chart" | "quiet") => void;
}) {
  const marks = useMemo(() => fillMarks(rows), [rows]);
  const saplings = useMemo(() => new Set(saplingIds(rows)), [rows]);
  const governance = useMemo(() => chartGovernance(rows, live), [rows, live]);
  const data = useMemo(
    () => ({
      domains: [],
      governance,
      relationships: [],
      people: [],
    }),
    [governance],
  );
  const model = useMemo(() => circleLayout(governance), [governance]);
  const role = rows.find(
    (item) => item.id === selected && item.type === "Role",
  );

  return (
    <div className="min-w-0">
      <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
        Draft: city list and neighborhoods not final. This is a Q1 2027 draft,
        not a live commitment. {draftCounts(rows)}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-sm font-semibold text-ink">
          {(Object.keys(LABELS) as FillState[]).map((state) => (
            <li key={state} className="inline-flex min-h-11 items-center gap-2">
              <span
                className={marker}
                style={{ background: COLORS[state] }}
                aria-hidden="true"
              />
              {LABELS[state]}
            </li>
          ))}
          <li className="inline-flex min-h-11 items-center gap-2">
            <Sapling labelled={false} />
            Assumed in the past two weeks
          </li>
        </ul>
        <div
          className="ml-auto inline-flex items-center gap-0.5 rounded-lg bg-ink/5 p-0.75 [&_button]:min-h-11 [&_button]:cursor-pointer [&_button]:rounded-[7px] [&_button]:border-0 [&_button]:bg-transparent [&_button]:px-3.5 [&_button]:text-sm [&_button]:font-semibold [&_button]:text-muted-foreground [&_button[aria-pressed=true]]:bg-white [&_button[aria-pressed=true]]:text-ink"
          role="group"
          aria-label="Build-out display"
        >
          <button
            type="button"
            aria-pressed={format === "chart"}
            onClick={() => onFormat("chart")}
          >
            Chart
          </button>
          <button
            type="button"
            aria-pressed={format === "quiet"}
            onClick={() => onFormat("quiet")}
          >
            Circles
          </button>
        </div>
      </div>
      {format === "quiet" ? (
        <div className="mt-4">
          <Circles
            data={data}
            selected={selected}
            query={query}
            hashBase="#buildout/quiet"
            marks={marks}
            saplings={saplings}
          />
        </div>
      ) : model.root ? (
        <div className="mt-2">
          <AtlasChart
            root={model.root}
            selected={selected}
            hashBase="#buildout/chart"
            marks={marks}
            saplings={saplings}
            stacked
          />
        </div>
      ) : null}
      {role?.fill_state ? (
        <RoleNote role={role} state={role.fill_state} />
      ) : null}
    </div>
  );
}

function RoleNote({ role, state }: { role: BuildOutRow; state: FillState }) {
  return (
    <Section
      tone="clear"
      spacing="none"
      className="mt-6 max-w-3xl border-t border-rule pt-4"

      aria-label="Selected role"
    >
      <Heading
        as="h3"
        size="sm"
        className="flex items-center gap-2 leading-normal font-bold tracking-normal normal-case"
      >
        {roleDisplayTitle(role.title, role.city)}
        {role.recently_assumed ? <Sapling /> : null}
      </Heading>
      <p className="mt-1 text-sm text-ink">
        {LABELS[state]}
        {role.outgoing ? ` · ${INTERIM_LEAD_STATUS}` : ""} · {role.region}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink">{role.purpose}</p>
    </Section>
  );
}
