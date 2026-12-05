"use client";

import { Eyebrow } from "@/components/ui/text";
import { useMemo } from "react";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { circleLayout, type PackedNode } from "@/lib/atlas/circles";
import type { AtlasRow } from "@/lib/atlas/model";
import { markerColor } from "./markers";
import { marker, plural, searchBox } from "./text";

export default function OptionSearch({
  records,
  query,
  setQuery,
}: {
  records: AtlasRow[];
  query: string;
  setQuery: (value: string) => void;
}) {
  const model = useMemo(() => circleLayout(records), [records]);
  const text = query.trim().toLowerCase();
  const hits = text
    ? records
        .filter(
          (row) =>
            row.Name.toLowerCase().includes(text) ||
            (row.Purpose || "").toLowerCase().includes(text),
        )
        .sort(
          (a, b) =>
            Number(b.Name.toLowerCase().includes(text)) -
            Number(a.Name.toLowerCase().includes(text)),
        )
    : [];
  return (
    <Command
      shouldFilter={false}
      label="Search roles and circles"
      data-atlas-search
      className={searchBox}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        setQuery("");
      }}
    >
      <CommandInput
        id="q"
        value={query}
        onValueChange={setQuery}
        placeholder="Search roles and circles…"
      />
      {text ? (
        <CommandList className="absolute inset-x-0 top-[calc(100%+0.375rem)] z-30 max-h-[min(60vh,26rem)] rounded-xl border border-line bg-popover p-1.5 shadow-lg max-sm:inset-x-4">
          <Eyebrow tone="muted" className="px-2.5 pt-2 pb-1.5">
            {plural(hits.length, "match")}
          </Eyebrow>
          <CommandEmpty className="px-2.5 py-3.5 text-left">
            No matches. Try another search.
          </CommandEmpty>
          {hits.map((row) => {
            const node = model.nodes.get(row.ID);
            const parent = node?.parent;
            const parentName =
              parent && parent.kind !== "outer"
                ? parent.row.Name
                : "Sapiens First Movement";
            return (
              <CommandItem
                key={row.ID}
                value={row.ID}
                className="gap-2.5 rounded-lg px-2.5 text-base"
                onSelect={() => {
                  setQuery("");
                  openHit(row.ID);
                }}
              >
                <Marker node={node} />
                <span className="font-semibold">{row.Name}</span>
                <span className="ml-auto text-right text-xs text-muted-foreground">
                  {row.Type} · {parentName}
                </span>
              </CommandItem>
            );
          })}
        </CommandList>
      ) : null}
    </Command>
  );
}

function openHit(id: string) {
  const onQuiet = /#governance\/quiet(\/|$)/.test(window.location.hash);
  window.location.hash = `#governance/${onQuiet ? "quiet" : "chart"}/${id}`;
}

function Marker({ node }: { node: PackedNode | undefined }) {
  return (
    <span
      className={marker}
      style={{ background: node ? markerColor(node) : "var(--color-ink)" }}
      aria-hidden="true"
    />
  );
}
