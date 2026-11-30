"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { BuildOutRow } from "@/lib/atlas/build-out";
import {
  OPEN_ROLES_LIST_ID,
  laterRoleCount,
  matchesOpenRole,
  openRolesExpanded,
  openRolesHash,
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

const getHash = () => window.location.hash;
const subscribeHash = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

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
  apply = false,
}: {
  rows: BuildOutRow[];
  query: string;
  /** Preview only. Links into the on-site volunteer form. */
  apply?: boolean;
}) {
  const items = useMemo(() => sortOpenRoles(toOpenRoleItems(rows)), [rows]);
  const later = useMemo(() => laterRoleCount(rows), [rows]);
  const [filters, setFilters] = useState<OpenRoleFilters>(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<OpenRoleItem | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(30);
  const [localQuery, setLocalQuery] = useState("");
  const hash = useSyncExternalStore(subscribeHash, getHash, () => "");
  const showAll = openRolesExpanded(hash);
  const focusHeading = useRef(false);

  const priority = useMemo(() => priorityOpenRoles(items), [items]);
  const showingPriority = !showAll && priority.length > 0;
  const activeQuery = showingPriority ? "" : localQuery || query;
  const filtered = items.filter((item) =>
    matchesOpenRole(
      item,
      showingPriority ? DEFAULT_FILTERS : filters,
      activeQuery,
    ),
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

  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    const heading = document.getElementById("openRolesHeading");
    if (!(heading instanceof HTMLElement)) return;
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
    root.style.scrollBehavior = previous;
  }, [showAll]);

  function reveal(expanded: boolean) {
    focusHeading.current = true;
    const next = openRolesHash(expanded);
    if (window.location.hash !== next) window.location.hash = next;
  }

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
              tabIndex={-1}
              className="scroll-mt-[7.5rem] font-display text-[32px] leading-none font-extrabold normal-case outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coral-dark"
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
            className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-ink underline decoration-coral underline-offset-4"
            aria-expanded={true}
            aria-controls={OPEN_ROLES_LIST_ID}
            onClick={() => reveal(false)}
          >
            Show priority roles only
          </button>
        ) : null}
      </div>

      {showingPriority ? null : (
        <label className="relative mb-3 flex max-w-[340px] items-center">
          <span className="sr-only">Search open roles</span>
          <svg
            className="pointer-events-none absolute left-3 text-muted-foreground"
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="7"
              cy="7"
              r="5.25"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M11 11L14.5 14.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            value={localQuery}
            onChange={(event) => setLocalQuery(event.target.value)}
            placeholder="Search open roles…"
            className="h-11 w-full rounded-[10px] border border-ink/22 bg-white pr-3 pl-8 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-coral-dark focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-coral)_22%,transparent)]"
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
        <div
          id={OPEN_ROLES_LIST_ID}
          className="overflow-visible sm:overflow-hidden sm:rounded-lg sm:border sm:border-line sm:bg-white"
        >
          <div
            className={`hidden gap-4 bg-soft px-4 py-3 text-[11px] font-bold tracking-[.08em] text-muted-foreground uppercase lg:grid ${apply ? "grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_132px_172px_8.5rem]" : "grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_132px_172px_24px]"}`}
          >
            <div>Role</div>
            <div>Where</div>
            <div>Level</div>
            <div>Status</div>
            <div />
          </div>
          <div
            className={
              showingPriority
                ? "sm:divide-y sm:divide-rule max-sm:[&_.role-row:last-child]:mb-0 max-sm:[&_.role-row:last-child]:rounded-b-none"
                : "sm:divide-y sm:divide-rule"
            }
          >
            {(showingPriority ? priority : visible).map((item) => (
              <RoleRow
                key={item.id}
                item={item}
                apply={apply}
                onOpen={(role, trigger) => {
                  setOpener(trigger);
                  setSelected(role);
                }}
              />
            ))}
          </div>
          {showingPriority ? (
            <button
              type="button"
              className="flex min-h-11 w-full items-center justify-between border-t border-rule bg-white px-4 text-left text-sm font-bold text-ink max-sm:rounded-b-xl max-sm:border max-sm:border-line"
              aria-expanded={false}
              aria-controls={OPEN_ROLES_LIST_ID}
              onClick={() => reveal(true)}
            >
              <span>See all {items.length} open roles</span>
              <svg
                className="h-5 w-5 text-muted-foreground"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="m7.5 4 6 6-6 6-1.2-1.4 4.6-4.6-4.6-4.6L7.5 4Z" />
              </svg>
            </button>
          ) : null}
        </div>
      )}
      {!showingPriority &&
      filtered.length > 100 &&
      visible.length < filtered.length ? (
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
        apply={apply}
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
