"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { useHolders } from "@/components/atlas/holders";
import { Eyebrow, Text } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { PackedNode } from "@/lib/atlas/circles";
import { plural } from "@/lib/atlas/model";
import { cn } from "@/lib/cn";

const rowList = "m-0 list-none border-t border-border p-0";

export function OptionSearch({
  nodes,
  onSelect,
}: {
  nodes: ReadonlyMap<string, PackedNode>;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const holders = useHolders();
  const text = query.trim().toLowerCase();
  const named = (node: PackedNode) =>
    node.row.name.toLowerCase().includes(text);
  const hits = text
    ? [...nodes.values()]
        .filter(({ row }) =>
          [
            row.name,
            row.purpose,
            row.accountabilities,
            ...(holders?.[row.id] ?? []),
          ]
            .join(" ")
            .toLowerCase()
            .includes(text),
        )
        .sort((a, b) => Number(named(b)) - Number(named(a)))
    : [];
  return (
    <Command
      shouldFilter={false}
      label="Search roles and circles"
      className="relative sm:max-w-95"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !query) return;
        event.stopPropagation();
        setQuery("");
      }}
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search roles and circles…"
      />
      {text && (
        <CommandList className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-96 border border-border bg-popover p-1.5 shadow-hard">
          <Eyebrow tone="muted" className="px-2.5 pt-2 pb-1.5">
            {plural(hits.length, "match")}
          </Eyebrow>
          <CommandEmpty className="px-2.5 py-3.5 text-left">
            No matches. Try another search.
          </CommandEmpty>
          {hits.map((node) => (
            <CommandItem
              key={node.row.id}
              value={node.row.id}
              className="gap-2.5 px-2.5 text-base"
              onSelect={() => {
                setQuery("");
                onSelect(node.row.id);
              }}
            >
              <Marker color={node.hue} />
              <span className="font-bold">{node.row.name}</span>
              <Text
                as="span"
                size="caption"
                tone="muted"
                className="ml-auto text-right"
              >
                {node.row.type} · {node.parent?.row.name}
              </Text>
            </CommandItem>
          ))}
        </CommandList>
      )}
    </Command>
  );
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
  const [expanded, setExpanded] = useState(forceOpen);
  const [wasForced, setWasForced] = useState(forceOpen);
  if (forceOpen !== wasForced) {
    setWasForced(forceOpen);
    if (forceOpen) setExpanded(true);
  }
  const open = !long || expanded;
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
            setExpanded(next);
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
