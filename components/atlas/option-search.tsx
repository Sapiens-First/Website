"use client";

import { Eyebrow } from "@/components/shared/text";
import { useMemo, useId, useState, type ReactNode } from "react";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { circleLayout, type PackedNode } from "@/lib/atlas/circles";
import type { AtlasRow } from "@/lib/atlas/model";
import {
  markerColor,
  marker,
  plural,
  searchBox,
} from "@/components/atlas/atlas-ui";
import { Button } from "@/components/ui/button";

export function OptionSearch({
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
        <CommandList className="absolute inset-x-0 top-[calc(100%+0.375rem)] z-30 max-h-[min(60vh,26rem)] rounded-xl border border-border bg-popover p-1.5 shadow-lg max-sm:inset-x-4">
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
      style={{ background: node ? markerColor(node) : "var(--color-foreground)" }}
      aria-hidden="true"
    />
  );
}

export function SeeAllList<T>({
  items,
  noun,
  itemKey,
  renderItem,
  listClassName,
  forceOpen = false,
}: {
  items: T[];
  noun: string;
  itemKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  listClassName?: string;
  forceOpen?: boolean;
}) {
  const listId = useId();
  const long = items.length > 6;
  const [mode, setMode] = useState<"auto" | "open" | "closed">("auto");
  const [seenForce, setSeenForce] = useState(false);
  if (forceOpen && !seenForce) {
    setSeenForce(true);
    setMode("open");
  } else if (!forceOpen && seenForce) {
    setSeenForce(false);
  }
  const open = !long || mode === "open" || (mode === "auto" && forceOpen);
  const [live, setLive] = useState("");
  return (
    <div>
      <ul id={listId} className={listClassName}>
        {items.map((item, index) => {
          const extra = long && index >= 5;
          return (
            <li
              key={itemKey(item)}
              className={
                extra
                  ? "animate-in duration-300 fade-in slide-in-from-top-1"
                  : undefined
              }
              hidden={extra && !open}
            >
              {renderItem(item)}
            </li>
          );
        })}
      </ul>
      {long ? (
        <Button
          variant="text"
          size="sm"
          className="decoration-primary decoration-2 hover:decoration-foreground"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => {
            const next = !open;
            setMode(next ? "open" : "closed");
            setLive(
              next
                ? `Showing all ${plural(items.length, noun)}`
                : `Showing ${plural(5, noun)}`,
            );
          }}
        >
          {open ? "Show fewer" : `See all ${plural(items.length, noun)}`}{" "}
          <span aria-hidden="true">{open ? "↑" : "↓"}</span>
        </Button>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
