"use client";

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
import { plural } from "./text";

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
      className="opt-search search"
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
        <CommandList className="results">
          <p className="count">{plural(hits.length, "match")}</p>
          <CommandEmpty className="none">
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
                onSelect={() => {
                  setQuery("");
                  openHit(row.ID);
                }}
              >
                <Marker node={node} />
                <span className="nm">{row.Name}</span>
                <span className="pt">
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
      className="mk"
      style={{ background: node ? markerColor(node) : "var(--color-ink)" }}
      aria-hidden="true"
    />
  );
}
