"use client";

import { Eyebrow, Text } from "@/components/shared/text";
import {
  useMemo,
  useId,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { circleLayout, markerColor } from "@/lib/atlas/circles";
import { plural, type AtlasRow, type FillState } from "@/lib/atlas/model";
import { cn } from "@/lib/cn";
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
      className={searchBar}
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
        <CommandList className="absolute inset-x-0 top-[calc(100%+0.375rem)] z-30 max-h-[min(60vh,26rem)] border border-border bg-popover p-1.5 shadow-hard max-sm:inset-x-4">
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
                className="gap-2.5 px-2.5 text-base"
                onSelect={() => {
                  setQuery("");
                  openHit(row.ID);
                }}
              >
                <Marker
                  color={node ? markerColor(node) : "var(--color-foreground)"}
                />
                <span className="font-bold">{row.Name}</span>
                <Text
                  as="span"
                  size="caption"
                  tone="muted"
                  className="ml-auto text-right"
                >
                  {row.Type} · {parentName}
                </Text>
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

const searchBar =
  "relative min-w-0 max-w-95 flex-[1_1_13.75rem] max-sm:sticky max-sm:top-16 max-sm:z-20 max-sm:-mx-4 max-sm:mb-5 max-sm:max-w-none max-sm:border-b max-sm:border-border max-sm:bg-background max-sm:px-4 max-sm:py-2.5";

const rowList = "m-0 list-none border-t border-border p-0";

export function SearchBar({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn(searchBar, className)} {...props} />;
}

export function Marker({ color }: { color: string }) {
  return (
    <span
      className="inline-block size-2.5 flex-none"
      style={{ background: color }}
      aria-hidden="true"
    />
  );
}

export function RowList({ className, ...props }: ComponentProps<"ul">) {
  return <ul className={cn(rowList, className)} {...props} />;
}

export function RowLink({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      className={cn(
        "flex min-h-11 items-center gap-2.5 border-b border-border px-1 text-base hover:text-emphasis aria-[current=true]:border-l-3 aria-[current=true]:border-l-primary aria-[current=true]:pl-3 aria-[current=true]:font-bold",
        className,
      )}
      {...props}
    />
  );
}

export function FillLabel({ fill }: { fill: FillState }) {
  return (
    <Eyebrow
      as="span"
      tone="muted"
      data-fill={fill}
      className="ml-auto data-[fill=filled]:text-foreground data-[fill=open]:text-emphasis"
    >
      {fill === "filled" ? "Filled" : fill === "open" ? "Open" : "Roadmap"}
    </Eyebrow>
  );
}

export function SeeAllList<T>({
  items,
  noun,
  itemKey,
  renderItem,
  listClassName,
  rows = true,
  forceOpen = false,
}: {
  items: T[];
  noun: string;
  itemKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  listClassName?: string;
  rows?: boolean;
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
      <ul id={listId} className={cn(rows && rowList, listClassName)}>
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
          variant="link"
          size="sm"
          className="decoration-primary hover:decoration-foreground"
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
