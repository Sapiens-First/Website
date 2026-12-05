"use client";

import { useState } from "react";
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
import { ActiveChips } from "./active-chips";
import { FilterCombobox } from "./filter-combobox";

export function OpenRolesToolbar({
  items,
  filteredCount,
  totalCount,
  filters,
  onChange,
  onClear,
}: {
  items: OpenRoleItem[];
  filteredCount: number;
  totalCount: number;
  filters: OpenRoleFilters;
  onChange: (next: Partial<OpenRoleFilters>) => void;
  onClear: () => void;
}) {
  const [openMenu, setOpenMenu] = useState<
    "city" | "circle" | "level" | "status" | null
  >(null);
  const hasFilters =
    filters.region !== "All" ||
    filters.cities.length > 0 ||
    filters.circles.length > 0 ||
    filters.levels.length > 0 ||
    filters.statuses.length > 0;
  const chips = [
    ...(filters.region !== "All"
      ? [{ id: `region:${filters.region}`, label: filters.region }]
      : []),
    ...filters.cities.map((city) => ({ id: `city:${city}`, label: city })),
    ...filters.circles.map((circle) => ({
      id: `circle:${circle}`,
      label: circle,
    })),
    ...filters.levels.map((level) => ({ id: `level:${level}`, label: level })),
    ...filters.statuses.map((status) => ({
      id: `status:${status}`,
      label: status,
    })),
  ];

  function removeChip(id: string) {
    const [kind, value] = id.split(/:(.*)/s);
    if (kind === "region") onChange({ region: "All" });
    if (kind === "city")
      onChange({ cities: filters.cities.filter((item) => item !== value) });
    if (kind === "circle")
      onChange({ circles: filters.circles.filter((item) => item !== value) });
    if (kind === "level")
      onChange({
        levels: filters.levels.filter((item) => item !== value),
      });
    if (kind === "status")
      onChange({
        statuses: filters.statuses.filter((item) => item !== value),
      });
  }

  return (
    <div className="mb-4 hidden rounded-lg border border-line bg-white p-2.5 sm:block">
      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex shrink-0 rounded-full border border-line bg-soft p-1"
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
                  ? "min-h-11 rounded-full border border-line bg-white px-4 text-sm font-bold text-ink shadow-sm"
                  : "min-h-11 rounded-full px-4 text-sm font-bold text-muted-foreground"
              }
            >
              <span>{region}</span>
            </button>
          ))}
        </div>
        <FilterCombobox
          label="City"
          searchable
          options={buildCityOptions(items)}
          selected={filters.cities}
          open={openMenu === "city"}
          onToggle={(next) => setOpenMenu(next ? "city" : null)}
          onChange={(cities) => onChange({ cities })}
        />
        <FilterCombobox
          label="Circle"
          searchable
          options={buildCircleOptions(items)}
          selected={filters.circles}
          open={openMenu === "circle"}
          onToggle={(next) => setOpenMenu(next ? "circle" : null)}
          onChange={(circles) => onChange({ circles })}
        />
        <FilterCombobox
          label="Level"
          searchable={false}
          options={buildLevelOptions(items)}
          selected={filters.levels}
          open={openMenu === "level"}
          onToggle={(next) => setOpenMenu(next ? "level" : null)}
          onChange={(levels) => onChange({ levels: levels as RoleLevel[] })}
        />
        <FilterCombobox
          label="Status"
          searchable={false}
          options={buildStatusOptions(items)}
          selected={filters.statuses}
          open={openMenu === "status"}
          onToggle={(next) => setOpenMenu(next ? "status" : null)}
          onChange={(statuses) =>
            onChange({ statuses: statuses as OpeningStatus[] })
          }
        />
        <div className="min-w-4 flex-1" />
        <div className="ml-auto flex shrink-0 items-center gap-3">
          <span
            className="text-sm font-bold text-muted-foreground"
            aria-live="polite"
          >
            Showing {filteredCount} of {totalCount}
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={onClear}
              className="min-h-11 px-2 text-sm font-bold text-coral-dark"
            >
              <span>Clear all</span>
            </button>
          ) : null}
        </div>
      </div>
      {hasFilters ? (
        <div className="mt-2 flex flex-wrap gap-2 border-t border-rule pt-2">
          <ActiveChips chips={chips} onRemove={removeChip} />
        </div>
      ) : null}
    </div>
  );
}
