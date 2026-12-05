"use client";

import { useEffect, useRef, useState } from "react";
import {
  buildCircleOptions,
  buildCityOptions,
  buildLevelOptions,
  buildStatusOptions,
  type OpeningStatus,
  type OpenRoleFilters,
  type OpenRoleItem,
  type RoleLevel,
} from "@/lib/atlas/open-roles";

export function MobileFilterDialog({
  open,
  items,
  filteredCount,
  filters,
  onChange,
  onClear,
  onClose,
}: {
  open: boolean;
  items: OpenRoleItem[];
  filteredCount: number;
  filters: OpenRoleFilters;
  onChange: (next: Partial<OpenRoleFilters>) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });
  const [cityQuery, setCityQuery] = useState("");
  const [circleQuery, setCircleQuery] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const finish = () => {
      document.body.style.overflow = "";
      onCloseRef.current();
    };
    dialog.addEventListener("close", finish);
    return () => {
      dialog.removeEventListener("close", finish);
      document.body.style.overflow = "";
      if (dialog.open) dialog.close();
    };
  }, [open]);

  const cities = buildCityOptions(items).filter((option) =>
    option.label.toLowerCase().includes(cityQuery.trim().toLowerCase()),
  );
  const circles = buildCircleOptions(items).filter((option) =>
    option.label.toLowerCase().includes(circleQuery.trim().toLowerCase()),
  );

  function toggle(list: string[], value: string, key: "cities" | "circles") {
    onChange({
      [key]: list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value],
    });
  }

  return (
    <dialog
      ref={dialogRef}
      className="filter-dialog"
      aria-labelledby="filter-dialog-title"
      onMouseDown={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <div className="absolute right-0 bottom-0 left-0 flex max-h-[92dvh] flex-col rounded-t-xl border-t-2 border-ink bg-paper shadow-2xl">
        <div
          className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-line"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between px-4 pt-4">
          <h3
            id="filter-dialog-title"
            className="font-display text-3xl font-extrabold normal-case"
          >
            Filters
          </h3>
          <button
            ref={closeRef}
            type="button"
            className="grid min-h-11 min-w-11 place-items-center rounded-full"
            aria-label="Close filters"
            onClick={() => dialogRef.current?.close()}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4">
          <p className="text-[11px] font-bold tracking-[.08em] text-muted-foreground uppercase">
            Region
          </p>
          <div
            className="mt-2 inline-flex rounded-full border border-line bg-soft p-1"
            role="radiogroup"
            aria-label="Region"
          >
            {(["All", "NorCal", "SoCal"] as const).map((region) => (
              <button
                key={region}
                type="button"
                role="radio"
                aria-checked={filters.region === region}
                onClick={() => onChange({ region })}
                className={
                  filters.region === region
                    ? "min-h-11 rounded-full border border-line bg-white px-4 text-sm font-bold"
                    : "min-h-11 rounded-full px-4 text-sm font-bold text-muted-foreground"
                }
              >
                <span>{region}</span>
              </button>
            ))}
          </div>
          <OptionSearch
            label="City"
            placeholder="Search cities…"
            query={cityQuery}
            onQuery={setCityQuery}
            options={cities}
            selected={filters.cities}
            onToggle={(value) => toggle(filters.cities, value, "cities")}
          />
          <OptionSearch
            label="Circle"
            placeholder="Search circles…"
            query={circleQuery}
            onQuery={setCircleQuery}
            options={circles}
            selected={filters.circles}
            onToggle={(value) => toggle(filters.circles, value, "circles")}
          />
          <p className="mt-5 text-[11px] font-bold tracking-[.08em] text-muted-foreground uppercase">
            Level
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {buildLevelOptions(items).map((option) => {
              const checked = filters.levels.includes(option.value);
              return (
                <label
                  key={option.value}
                  className={
                    checked
                      ? "inline-flex min-h-11 items-center rounded-full border border-ink bg-brand-yellow px-3 text-sm font-bold"
                      : "inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-sm font-bold"
                  }
                >
                  <input
                    className="sr-only"
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        levels: checked
                          ? filters.levels.filter(
                              (item) => item !== option.value,
                            )
                          : [...filters.levels, option.value as RoleLevel],
                      })
                    }
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
          </div>
          <p className="mt-5 text-[11px] font-bold tracking-[.08em] text-muted-foreground uppercase">
            Status
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {buildStatusOptions(items).map((option) => {
              const checked = filters.statuses.includes(option.value);
              return (
                <label
                  key={option.value}
                  className={
                    checked
                      ? "inline-flex min-h-11 items-center rounded-full border border-ink bg-brand-yellow px-3 text-sm font-bold"
                      : "inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-sm font-bold"
                  }
                >
                  <input
                    className="sr-only"
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onChange({
                        statuses: checked
                          ? filters.statuses.filter(
                              (item) => item !== option.value,
                            )
                          : [
                              ...filters.statuses,
                              option.value as OpeningStatus,
                            ],
                      })
                    }
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 border-t border-rule bg-paper p-4">
          <button
            type="button"
            onClick={onClear}
            className="min-h-11 px-2 text-sm font-bold text-coral-dark"
          >
            <span>Clear all</span>
          </button>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex min-h-11 flex-1 items-center justify-center rounded-full border-2 border-ink bg-brand-yellow px-5 text-sm font-bold"
          >
            <span>Show {filteredCount} roles</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}

function OptionSearch({
  label,
  placeholder,
  query,
  onQuery,
  options,
  selected,
  onToggle,
}: {
  label: string;
  placeholder: string;
  query: string;
  onQuery: (value: string) => void;
  options: { value: string; label: string; count: number }[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="mt-5">
      <p className="text-[11px] font-bold tracking-[.08em] text-muted-foreground uppercase">
        {label}
      </p>
      <input
        aria-label={label === "City" ? "Search cities" : "Search circles"}
        className="mt-2 min-h-11 w-full rounded-md border border-line px-3 text-sm"
        placeholder={placeholder}
        autoComplete="off"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
      />
      <div
        className="mt-2 max-h-32 overflow-auto"
        role="group"
        aria-label={`${label} options`}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 items-center gap-3 rounded-md px-2 text-sm"
          >
            <input
              type="checkbox"
              checked={selected.includes(option.value)}
              onChange={() => onToggle(option.value)}
              className="h-4 w-4 accent-coral-dark"
            />
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            <span className="text-muted-foreground">{option.count}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
