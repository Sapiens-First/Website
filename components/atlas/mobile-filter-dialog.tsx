"use client";

import { Heading } from "@/components/shared/heading";
import { Eyebrow } from "@/components/shared/text";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { RegionToggle } from "@/components/atlas/open-roles-toolbar";
import { FieldLabel } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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
  const [cityQuery, setCityQuery] = useState("");
  const [circleQuery, setCircleQuery] = useState("");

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
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        side="bottom"
        aria-describedby={undefined}
        className="max-h-[92dvh] gap-0"
      >
        <SheetTitle asChild>
          <Heading as="h2" size="md" className="px-4 pt-5 normal-case">
            Filters
          </Heading>
        </SheetTitle>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4">
          <Eyebrow tone="muted">Region</Eyebrow>
          <RegionToggle
            className="mt-2"
            value={filters.region}
            onChange={(region) => onChange({ region })}
          />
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
          <Eyebrow tone="muted" className="mt-5">
            Level
          </Eyebrow>
          <ToggleGroup
            type="multiple"
            variant="chip"
            aria-label="Level"
            className="mt-2"
            value={filters.levels}
            onValueChange={(levels) =>
              onChange({ levels: levels as RoleLevel[] })
            }
          >
            {buildLevelOptions(items).map((option) => (
              <ToggleGroupItem key={option.value} value={option.value}>
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Eyebrow tone="muted" className="mt-5">
            Status
          </Eyebrow>
          <ToggleGroup
            type="multiple"
            variant="chip"
            aria-label="Status"
            className="mt-2"
            value={filters.statuses}
            onValueChange={(statuses) =>
              onChange({ statuses: statuses as OpeningStatus[] })
            }
          >
            {buildStatusOptions(items).map((option) => (
              <ToggleGroupItem key={option.value} value={option.value}>
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="flex shrink-0 items-center gap-3 border-t border-border p-4">
          <Button variant="ghost" onClick={onClear} className="text-emphasis">
            Clear all
          </Button>
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Show {filteredCount} roles
          </Button>
        </div>
      </SheetContent>
    </Sheet>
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
      <Eyebrow tone="muted">{label}</Eyebrow>
      <Input
        aria-label={label === "City" ? "Search cities" : "Search circles"}
        className="mt-2"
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
          <FieldLabel
            key={option.value}
            className="flex min-h-11 items-center gap-3 px-2 font-normal"
          >
            <Checkbox
              checked={selected.includes(option.value)}
              onCheckedChange={() => onToggle(option.value)}
            />
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            <span className="text-muted-foreground">{option.count}</span>
          </FieldLabel>
        ))}
      </div>
    </div>
  );
}
