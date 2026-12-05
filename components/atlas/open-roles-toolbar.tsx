"use client";

import { Button } from "@/components/ui/button";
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
  type FilterOption,
} from "@/lib/atlas/open-roles";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/cn";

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
            <Button
              key={region}
              type="button"
              role="radio"
              aria-checked={filters.region === region}
              onClick={() => onChange({ region })}
              variant="segment"
              size="sm"
              className="min-h-11 px-4 text-sm"
            >
              <span>{region}</span>
            </Button>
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
            <Button
              type="button"
              onClick={onClear}
              variant="text"
              size="sm"
              className="px-2 text-sm text-coral-dark no-underline"
            >
              <span>Clear all</span>
            </Button>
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

function FilterCombobox({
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
  function toggle(value: string) {
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value],
    );
  }

  return (
    <Popover open={open} onOpenChange={onToggle}>
      <PopoverTrigger
        className={cn(
          "inline-flex min-h-11 items-center gap-2 rounded-full bg-white text-sm font-bold",
          open || selected.length
            ? "border-2 border-ink px-3"
            : "border border-line px-4",
        )}
      >
        {selected.length ? `${label} · ${selected.length}` : label}
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 text-muted-foreground"
        />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-70 p-3">
        <Command>
          {searchable ? (
            <CommandInput
              placeholder={
                label === "City" ? "Search cities…" : "Search circles…"
              }
            />
          ) : null}
          <CommandList className={cn("max-h-70", searchable && "mt-2")}>
            <CommandEmpty>No matches.</CommandEmpty>
            {options.map((option) => {
              const checked = selected.includes(option.value);
              return (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => toggle(option.value)}
                  aria-checked={checked}
                >
                  <span
                    className={cn(
                      "grid size-5 place-items-center border-2 border-ink",
                      checked && "bg-ink text-paper",
                    )}
                  >
                    {checked ? <CheckIcon className="size-3.5" /> : null}
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {option.label}
                  </span>
                  <span className="text-muted-foreground">{option.count}</span>
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
        <div className="flex justify-end border-t border-rule pt-2">
          <Button variant="ghost" size="sm" onClick={() => onToggle(false)}>
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function ActiveChips({
  chips,
  onRemove,
}: {
  chips: { id: string; label: string }[];
  onRemove: (id: string) => void;
}) {
  return (
    <>
      {chips.map((chip) => (
        <Button
          key={chip.id}
          type="button"
          onClick={() => onRemove(chip.id)}
          variant="pill"
          size="sm"
          className="min-h-9 shrink-0"
        >
          <span>{chip.label}</span>
          <span className="text-coral-dark" aria-hidden="true">
            ×
          </span>
          <span className="sr-only">Remove {chip.label}</span>
        </Button>
      ))}
    </>
  );
}
