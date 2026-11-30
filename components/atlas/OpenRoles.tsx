"use client";

import { useEffect, useMemo, useState } from "react";
import type { BuildOutRow } from "@/lib/atlas/build-out";
import {
  laterRoleCount,
  matchesOpenRole,
  priorityOpenRoles,
  sortOpenRoles,
  toOpenRoleItems,
  type OpenRoleFilters,
  type OpenRoleItem,
} from "@/lib/atlas/open-roles";
import { ActiveChips } from "./open-roles/ActiveChips";
import { EmptyState } from "./open-roles/EmptyState";
import { MobileFilterDialog } from "./open-roles/MobileFilterDialog";
import { OpenRolesToolbar } from "./open-roles/OpenRolesToolbar";
import { RoleDetailDialog } from "./open-roles/RoleDetailDialog";
import { RoleRow } from "./open-roles/RoleRow";

const DEFAULT_FILTERS: OpenRoleFilters = {
  cities: [],
  circles: [],
  levels: [],
  statuses: [],
  region: "All",
};

export function DraftNote() {
  return (
    <p className="mt-2 text-sm text-muted-foreground">
      Q1 2027 draft · cities and neighborhoods not final
    </p>
  );
}

export function OpenRoles({
  rows,
  query,
}: {
  rows: BuildOutRow[];
  query: string;
}) {
  const items = useMemo(() => sortOpenRoles(toOpenRoleItems(rows)), [rows]);
  const later = useMemo(() => laterRoleCount(rows), [rows]);
  const [filters, setFilters] = useState<OpenRoleFilters>(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<OpenRoleItem | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(30);
  const [showAll, setShowAll] = useState(false);
  const [localQuery, setLocalQuery] = useState("");

  const priority = useMemo(() => priorityOpenRoles(items), [items]);
  const showingPriority = !showAll && priority.length > 0;
  const activeQuery = showingPriority ? "" : localQuery || query;
  const filtered = items.filter((item) =>
    matchesOpenRole(item, showingPriority ? DEFAULT_FILTERS : filters, activeQuery),
  );
  const visible =
    filtered.length > 100 ? filtered.slice(0, visibleLimit) : filtered;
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
    ...filters.circles.map((circle) => ({ id: `circle:${circle}`, label: circle })),
    ...filters.levels.map((level) => ({ id: `level:${level}`, label: level })),
    ...filters.statuses.map((status) => ({
      id: `status:${status}`,
      label: status,
    })),
  ];

  useEffect(() => {
    if (!helpOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setHelpOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [helpOpen]);

  function update(next: Partial<OpenRoleFilters>) {
    setFilters((current) => ({ ...current, ...next }));
    setVisibleLimit(30);
  }

  function clearFilters() {
    setFilters(DEFAULT_FILTERS);
    setVisibleLimit(30);
  }

  function removeChip(id: string) {
    const [kind, value] = id.split(/:(.*)/s);
    if (kind === "region") update({ region: "All" });
    if (kind === "city")
      update({ cities: filters.cities.filter((item) => item !== value) });
    if (kind === "circle")
      update({ circles: filters.circles.filter((item) => item !== value) });
    if (kind === "level")
      update({ levels: filters.levels.filter((item) => item !== value) });
    if (kind === "status")
      update({
        statuses: filters.statuses.filter((item) => item !== value),
      });
  }

  return (
    <section className="min-w-0" aria-labelledby="openRolesHeading">
      <div className="mb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <h2
              id="openRolesHeading"
              className="font-display text-[32px] leading-none font-extrabold normal-case"
            >
              {showingPriority ? "Priority roles" : "Open roles"}
            </h2>
            {showingPriority ? null : (
              <span className="shrink-0 rounded-full border border-line bg-white px-3 py-1 text-sm font-bold">
                {items.length} open
              </span>
            )}
          </div>
          <div className="relative">
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-bold"
              aria-expanded={helpOpen}
              aria-controls="how-roles-open"
              onClick={() => setHelpOpen((current) => !current)}
            >
              <span
                className="grid h-7 w-7 place-items-center rounded-full border border-line text-xs"
                aria-hidden="true"
              >
                i
              </span>
              <span className="sr-only sm:not-sr-only">How roles open</span>
            </button>
            {helpOpen ? (
              <div
                id="how-roles-open"
                role="note"
                className="absolute right-0 z-30 mt-2 w-[280px] rounded-lg border border-line bg-white p-4 text-sm leading-6 shadow-xl"
              >
                <p>
                  Roles open top-down: a role opens once the role above it is
                  filled.
                </p>
                <p className="mt-2 text-muted-foreground">
                  {later} more open up later.
                </p>
              </div>
            ) : null}
          </div>
        </div>
        <DraftNote />
        {showAll ? (
          <button
            type="button"
            className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-ink underline decoration-coral underline-offset-4"
            onClick={() => setShowAll(false)}
          >
            Priority roles
          </button>
        ) : null}
      </div>

      {showingPriority ? null : (
        <label className="mb-3 flex max-w-[340px] items-center">
          <span className="sr-only">Search open roles</span>
          <input
            type="search"
            value={localQuery}
            onChange={(event) => setLocalQuery(event.target.value)}
            placeholder="Search open roles…"
            className="h-11 w-full rounded-[10px] border border-ink/22 bg-white px-3 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-coral-dark focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-coral)_22%,transparent)]"
          />
        </label>
      )}

      {showingPriority ? null : (
      <OpenRolesToolbar
        items={items}
        filteredCount={filtered.length}
        totalCount={items.length}
        filters={filters}
        onChange={update}
        onClear={clearFilters}
      />
      )}

      {showingPriority ? null : (
      <div className="mb-4 sm:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-white px-4 text-sm font-bold"
            onClick={() => setFiltersOpen(true)}
          >
            <span aria-hidden="true">☰</span>
            <span>Filters</span>
          </button>
          {hasFilters ? (
            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto py-1">
              <ActiveChips chips={chips} onRemove={removeChip} />
            </div>
          ) : null}
        </div>
      </div>
      )}

      {items.length === 0 ? (
        <EmptyState kind="none" onClear={clearFilters} />
      ) : filtered.length === 0 ? (
        <EmptyState kind="filtered" onClear={clearFilters} />
      ) : (
        <div className="overflow-visible sm:overflow-hidden sm:rounded-lg sm:border sm:border-line sm:bg-white">
            <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_132px_172px_24px] gap-4 bg-soft px-4 py-3 text-[11px] font-bold tracking-[.08em] text-muted-foreground uppercase lg:grid">
            <div>Role</div>
            <div>Where</div>
            <div>Level</div>
            <div>Status</div>
            <div />
          </div>
          <div className="sm:divide-y sm:divide-rule">
            {(showingPriority ? priority : visible).map((item) => (
              <RoleRow
                key={item.id}
                item={item}
                onOpen={(role, trigger) => {
                  setOpener(trigger);
                  setSelected(role);
                }}
              />
            ))}
          </div>
        </div>
      )}
      {showingPriority ? (
        <button
          type="button"
          className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-ink underline decoration-coral underline-offset-4"
          onClick={() => setShowAll(true)}
        >
          See all {items.length} open roles
        </button>
      ) : null}
      {!showingPriority && filtered.length > 100 && visible.length < filtered.length ? (
        <button
          type="button"
          className="mt-4 min-h-11 rounded-full border-2 border-ink bg-brand-yellow px-5 text-sm font-bold"
          onClick={() => setVisibleLimit((current) => current + 30)}
        >
          <span>Show 30 more</span>
        </button>
      ) : null}

      <RoleDetailDialog
        item={selected}
        opener={opener}
        onClose={() => setSelected(null)}
      />
      <MobileFilterDialog
        open={filtersOpen}
        items={items}
        filteredCount={filtered.length}
        filters={filters}
        onChange={update}
        onClear={clearFilters}
        onClose={() => setFiltersOpen(false)}
      />
    </section>
  );
}
