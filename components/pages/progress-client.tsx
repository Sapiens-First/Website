"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Heading } from "@/components/shared/heading";
import { Eyebrow, Text } from "@/components/shared/text";
import districtMaps from "@/lib/action/district-maps.json";
import {
  callFill,
  districtRows,
  filterRows,
  sortRows,
  type DistrictRow,
  type ProgressSummary,
} from "@/lib/action/progress";
import type { Chamber } from "@/lib/action/campaign";
import { cn } from "@/lib/cn";

type View = Chamber | "both";
type SortKey = "district" | "name" | "party" | "calls" | "clicks";

const maps = districtMaps as {
  viewBox: string;
  assembly: { district: number; d: string }[];
  senate: { district: number; d: string }[];
};

export function ProgressBoard({
  summary,
  admin,
}: {
  summary: ProgressSummary;
  admin: boolean;
}) {
  const [view, setView] = useState<View>("both");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "called" | "uncalled">("all");
  const [sortKey, setSortKey] = useState<SortKey>("district");
  const [direction, setDirection] = useState<"asc" | "desc">("asc");
  const [selected, setSelected] = useState<{
    chamber: Chamber;
    district: number;
  } | null>(null);

  const assemblyRows = useMemo(
    () => districtRows("assembly", summary.assembly),
    [summary.assembly],
  );
  const senateRows = useMemo(
    () => districtRows("senate", summary.senate),
    [summary.senate],
  );
  const visibleChambers = useMemo<Chamber[]>(
    () => (view === "both" ? ["assembly", "senate"] : [view]),
    [view],
  );
  const tableRows = useMemo(() => {
    const rows = visibleChambers.flatMap((chamber) =>
      chamber === "assembly" ? assemblyRows : senateRows,
    );
    return sortRows(filterRows(rows, query, status), sortKey, direction);
  }, [
    assemblyRows,
    senateRows,
    visibleChambers,
    query,
    status,
    sortKey,
    direction,
  ]);
  const selectedRow = selected
    ? (selected.chamber === "assembly" ? assemblyRows : senateRows).find(
        (row) => row.district === selected.district,
      )
    : null;
  const goal = summary.goal.current;
  const ratio = goal > 0 ? Math.min(summary.confirmedCalls / goal, 0.999) : 0;

  function chooseSort(next: SortKey) {
    if (sortKey === next)
      setDirection((value) => (value === "asc" ? "desc" : "asc"));
    else {
      setSortKey(next);
      setDirection(next === "calls" || next === "clicks" ? "desc" : "asc");
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Confirmed calls"
          value={summary.confirmedCalls}
          detail={`Toward a moving goal of ${goal}`}
        />
        <Stat
          label="Button taps"
          value={summary.clicks}
          detail="Logged separately from confirmed calls"
        />
        <Stat
          label="Governor"
          value={summary.governorCalls}
          detail={`${summary.governorClicks} governor button taps`}
        />
        <Stat
          label="Districts called"
          value={summary.assemblyCalled + summary.senateCalled}
          detail={`${summary.assemblyCalled} Assembly · ${summary.senateCalled} Senate`}
        />
      </div>

      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Heading as="h2" size="sm">
              Call goal
            </Heading>
            <Text size="sm" tone="muted" className="mt-2">
              Confirmed calls fill the bar. When the campaign reaches the
              current goal, the next tier opens so there is always a further
              mark.
            </Text>
          </div>
          <Heading as="p" size="title">
            {summary.confirmedCalls} / {goal}
          </Heading>
        </div>
        <div
          className="h-4 border-2 border-border-strong bg-muted"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={goal}
          aria-valuenow={summary.confirmedCalls}
          aria-label="Confirmed calls toward the current goal"
        >
          <div
            className="h-full bg-success"
            style={{ width: `${Math.round(ratio * 1000) / 10}%` }}
          />
        </div>
        <Text size="sm" tone="muted">
          Starting target {summary.goal.startGoal}, then steps of{" "}
          {summary.goal.step}.
          {admin
            ? " Admins can change those values below."
            : " The goal rises automatically as confirmed calls grow."}
        </Text>
      </Card>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Heading as="h2" size="sm">
            District maps
          </Heading>
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(value) => {
              if (
                value === "assembly" ||
                value === "senate" ||
                value === "both"
              )
                setView(value);
            }}
            aria-label="Map view"
          >
            <ToggleGroupItem value="assembly">Assembly</ToggleGroupItem>
            <ToggleGroupItem value="senate">Senate</ToggleGroupItem>
            <ToggleGroupItem value="both">Both</ToggleGroupItem>
          </ToggleGroup>
        </div>
        {summary.confirmedCalls === 0 ? (
          <Text role="status">
            No districts have a confirmed call yet. The maps still show every
            Assembly and Senate district.
          </Text>
        ) : null}
        <div
          className={cn(
            "grid gap-6",
            view === "both" ? "lg:grid-cols-2" : "grid-cols-1",
          )}
        >
          {visibleChambers.map((chamber) => (
            <DistrictMap
              key={chamber}
              chamber={chamber}
              rows={chamber === "assembly" ? assemblyRows : senateRows}
              selected={selected}
              onSelect={setSelected}
            />
          ))}
        </div>
        {selectedRow ? (
          <Card size="sm" role="status">
            <Heading as="p" size="title">
              {selectedRow.chamber === "assembly" ? "Assembly" : "Senate"}{" "}
              District {selectedRow.district}: {selectedRow.name}
              {selectedRow.party ? ` (${selectedRow.party})` : ""}
            </Heading>
            <Text size="sm" tone="muted">
              {selectedRow.calls} confirmed call
              {selectedRow.calls === 1 ? "" : "s"}
              {selectedRow.called ? "" : " · not called yet"} ·{" "}
              {selectedRow.clicks} button tap
              {selectedRow.clicks === 1 ? "" : "s"}
            </Text>
          </Card>
        ) : (
          <Text size="sm" tone="muted">
            Hover or select a district to inspect its legislator and call
            counts.
          </Text>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <Heading as="h2" size="sm">
          District breakdown
        </Heading>
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <Field className="min-w-0 flex-1">
            <FieldLabel htmlFor="district-search">Search districts</FieldLabel>
            <Input
              id="district-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="District, name, or party"
            />
          </Field>
          <ToggleGroup
            type="single"
            variant="chip"
            value={status}
            onValueChange={(value) => {
              if (value === "all" || value === "called" || value === "uncalled")
                setStatus(value);
            }}
            aria-label="Call status"
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="called">Called</ToggleGroupItem>
            <ToggleGroupItem value="uncalled">Not called</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {(
                [
                  ["district", "District"],
                  ["name", "Legislator"],
                  ["party", "Party"],
                  ["calls", "Calls"],
                  ["clicks", "Taps"],
                ] as const
              ).map(([key, label]) => (
                <TableHead key={key}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="px-0"
                    onClick={() => chooseSort(key)}
                  >
                    {label}
                    {sortKey === key ? (direction === "asc" ? " ↑" : " ↓") : ""}
                  </Button>
                </TableHead>
              ))}
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tableRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  No districts match that filter.
                </TableCell>
              </TableRow>
            ) : (
              tableRows.map((row) => (
                <TableRow
                  key={`${row.chamber}-${row.district}`}
                  className={cn(
                    selected?.chamber === row.chamber &&
                      selected.district === row.district &&
                      "bg-accent",
                  )}
                >
                  <TableCell>
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() =>
                        setSelected({
                          chamber: row.chamber,
                          district: row.district,
                        })
                      }
                    >
                      {row.chamber === "assembly" ? "AD" : "SD"} {row.district}
                    </Button>
                  </TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.party || "—"}</TableCell>
                  <TableCell>{row.calls}</TableCell>
                  <TableCell>{row.clicks}</TableCell>
                  <TableCell>
                    <Badge tone={row.called ? "accent" : "outline"}>
                      {row.called ? "Called" : "Not called"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <Card size="sm">
      <Eyebrow tone="muted">{label}</Eyebrow>
      <Heading as="p" size="md">
        {value}
      </Heading>
      <Text size="sm" tone="muted">
        {detail}
      </Text>
    </Card>
  );
}

function DistrictMap({
  chamber,
  rows,
  selected,
  onSelect,
}: {
  chamber: Chamber;
  rows: DistrictRow[];
  selected: { chamber: Chamber; district: number } | null;
  onSelect: (value: { chamber: Chamber; district: number }) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const byDistrict = new Map(rows.map((row) => [row.district, row]));
  const max = Math.max(0, ...rows.map((row) => row.calls));
  const active =
    hover ?? (selected?.chamber === chamber ? selected.district : null);
  const activeRow = active ? byDistrict.get(active) : null;
  const title = chamber === "assembly" ? "Assembly" : "Senate";

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <Heading as="h3" size="title">
          {title} districts
        </Heading>
        <Text size="sm" tone="muted">
          {rows.filter((row) => row.called).length} of {rows.length} called
        </Text>
      </div>
      <svg
        viewBox={maps.viewBox}
        role="group"
        aria-label={`California ${title} districts colored by confirmed calls`}
        className="h-auto w-full border-2 border-border-strong bg-card"
      >
        {maps[chamber].map((shape) => {
          const row = byDistrict.get(shape.district);
          const calls = row?.calls ?? 0;
          const isActive =
            selected?.chamber === chamber &&
            selected.district === shape.district;
          return (
            <path
              key={shape.district}
              d={shape.d}
              tabIndex={0}
              role="button"
              aria-label={`${title} District ${shape.district}, ${row?.name ?? "Unknown"}, ${calls} confirmed calls`}
              className={cn(
                callFill(calls, max),
                "cursor-pointer stroke-border-strong hover:stroke-2 focus-visible:stroke-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isActive ? "stroke-2" : "stroke-1",
              )}
              onMouseEnter={() => setHover(shape.district)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(shape.district)}
              onBlur={() => setHover(null)}
              onClick={() => onSelect({ chamber, district: shape.district })}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect({ chamber, district: shape.district });
                }
              }}
            />
          );
        })}
      </svg>
      <ul className="flex flex-wrap gap-3">
        <Legend swatch="bg-muted" label="Not called" />
        <Legend swatch="bg-blue-light" label="Few calls" />
        <Legend swatch="bg-blue" label="More calls" />
        <Legend swatch="bg-navy" label="Most calls" />
      </ul>
      {activeRow ? (
        <Text size="sm">
          {title} {activeRow.district}: {activeRow.name}
          {activeRow.party ? ` (${activeRow.party})` : ""} · {activeRow.calls}{" "}
          calls
        </Text>
      ) : (
        <Text size="sm" tone="muted">
          Select a district on the map.
        </Text>
      )}
    </Card>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={cn("size-3 border border-border-strong", swatch)} />
      <Text as="span" size="caption">
        {label}
      </Text>
    </li>
  );
}
