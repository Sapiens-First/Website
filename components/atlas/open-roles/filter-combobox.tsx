"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import type { FilterOption } from "@/lib/atlas/open-roles";
import { Button } from "@/components/ui/button";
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
