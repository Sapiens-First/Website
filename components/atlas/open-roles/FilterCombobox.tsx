"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FilterOption } from "@/lib/atlas/open-roles";

export function FilterCombobox({
  label,
  options,
  selected,
  open,
  onToggle,
  onChange,
  searchable,
}: {
  label: string;
  options: FilterOption[];
  selected: string[];
  open: boolean;
  onToggle: (open: boolean) => void;
  onChange: (next: string[]) => void;
  searchable: boolean;
}) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [search, setSearch] = useState("");
  const needle = search.trim().toLowerCase();
  const shown = options.filter(
    (option) => !needle || option.label.toLowerCase().includes(needle),
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onToggle(false);
        triggerRef.current?.focus();
      }
    };
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) onToggle(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open, onToggle]);

  function toggle(value: string) {
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        className={
          open || selected.length
            ? "inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-white px-3 text-sm font-bold"
            : "inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-bold"
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={`${id}-pop`}
        onClick={() => onToggle(!open)}
      >
        <span>
          {selected.length ? `${label} · ${selected.length}` : label}
        </span>
        <svg
          className="h-4 w-4 text-muted-foreground"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M5.3 7.3 10 12l4.7-4.7 1.1 1.4-5.2 5.2a.9.9 0 0 1-1.2 0L4.2 8.7l1.1-1.4Z" />
        </svg>
      </button>
      {open ? (
        <div
          id={`${id}-pop`}
          className="absolute left-0 z-30 mt-2 w-[280px] rounded-lg border border-line bg-white p-3 shadow-xl"
        >
          {searchable ? (
            <input
              aria-label={label === "City" ? "Search cities" : "Search circles"}
              className="min-h-11 w-full rounded-md border border-line px-3 text-sm"
              placeholder={
                label === "City" ? "Search cities…" : "Search circles…"
              }
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          ) : null}
          <div
            className={
              searchable
                ? "mt-2 max-h-[280px] overflow-auto"
                : "max-h-[280px] overflow-auto"
            }
            role="group"
            aria-label={`${label} options`}
          >
            {shown.map((option) => (
              <label
                key={option.value}
                className="flex min-h-11 items-center gap-3 rounded-md px-2 text-sm hover:bg-soft"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option.value)}
                  onChange={() => toggle(option.value)}
                  className="h-4 w-4 accent-coral-dark"
                />
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                <span className="ml-auto text-muted-foreground">
                  {option.count}
                </span>
              </label>
            ))}
          </div>
          <div className="mt-2 flex justify-end border-t border-rule pt-2">
            <button
              type="button"
              onClick={() => {
                onToggle(false);
                triggerRef.current?.focus();
              }}
              className="min-h-11 rounded-full px-3 text-sm font-bold"
            >
              Done
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
