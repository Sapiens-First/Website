"use client";

import { useState, type ComponentProps } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { useWide } from "@/components/shared/in-view";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { fieldClasses } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

export type ComboboxOption = { value: string; label: string };

function searchValue(option: ComboboxOption) {
  return `${option.label} ${option.value}`;
}

function OptionList({
  label,
  options,
  value,
  searchPlaceholder,
  emptyLabel,
  listClassName,
  onSelect,
}: {
  label: string;
  options: ComboboxOption[];
  value: string;
  searchPlaceholder: string;
  emptyLabel: string;
  listClassName?: string;
  onSelect: (value: string) => void;
}) {
  const current = options.find((option) => option.value === value);
  return (
    <Command
      label={label}
      defaultValue={current && searchValue(current)}
      className="min-h-0 flex-1"
    >
      <CommandInput
        placeholder={searchPlaceholder}
        aria-label={searchPlaceholder}
        autoComplete="off"
      />
      <CommandList className={cn("mt-2 overscroll-contain", listClassName)}>
        <CommandEmpty>{emptyLabel}</CommandEmpty>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <CommandItem
              key={option.value}
              value={searchValue(option)}
              data-checked={selected ? "true" : undefined}
              onSelect={() => onSelect(option.value)}
            >
              <span className="min-w-0 flex-1 truncate text-base">
                {option.label}
              </span>
              <span className="grid size-4 place-items-center">
                {selected ? <CheckIcon aria-hidden="true" /> : null}
              </span>
            </CommandItem>
          );
        })}
      </CommandList>
    </Command>
  );
}

function TriggerButton({
  className,
  selected,
  placeholder,
  size,
  ...props
}: ComponentProps<"button"> & {
  selected?: string;
  placeholder: string;
  size: "sm" | "default";
}) {
  return (
    <button
      {...props}
      type="button"
      className={cn(
        fieldClasses,
        "flex items-center justify-between gap-2 text-left",
        size === "sm" ? "h-10" : "h-12",
        className,
      )}
    >
      <span
        className={cn(
          "min-w-0 flex-1 truncate",
          !selected && "text-muted-foreground",
        )}
      >
        {selected || placeholder}
      </span>
      <ChevronDownIcon
        aria-hidden="true"
        className={size === "sm" ? "size-4" : "size-5"}
      />
    </button>
  );
}

export function Combobox({
  id,
  name,
  label,
  value,
  onValueChange,
  options,
  placeholder = "Choose",
  searchPlaceholder = "Search",
  emptyLabel = "No matches.",
  required,
  invalid,
  describedBy,
  size = "default",
  className,
}: {
  id?: string;
  name?: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  size?: "sm" | "default";
  className?: string;
}) {
  const wide = useWide("(min-width: 40rem) and (min-height: 30rem)");
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value)?.label;
  const described = describedBy || undefined;
  const triggerProps = {
    id,
    selected,
    placeholder,
    size,
    "aria-required": required || undefined,
    "aria-invalid": invalid || undefined,
    "aria-describedby": described,
  };
  function choose(next: string) {
    onValueChange(next);
    setOpen(false);
  }
  const list = (
    <OptionList
      label={label}
      options={options}
      value={value}
      searchPlaceholder={searchPlaceholder}
      emptyLabel={emptyLabel}
      listClassName={
        wide
          ? "max-h-[min(18rem,calc(var(--radix-popover-content-available-height,50dvh)-5.5rem))]"
          : "max-h-none min-h-0 flex-1"
      }
      onSelect={choose}
    />
  );

  return (
    <div className={className}>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      {wide ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <TriggerButton {...triggerProps} />
          </PopoverTrigger>
          <PopoverContent
            align="start"
            sideOffset={6}
            collisionPadding={12}
            aria-label={label}
            className="w-(--radix-popover-trigger-width) p-2.5"
          >
            {list}
          </PopoverContent>
        </Popover>
      ) : (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <TriggerButton {...triggerProps} />
          </SheetTrigger>
          <SheetContent
            side="bottom"
            aria-describedby={undefined}
            className="gap-3 p-4 data-[side=bottom]:h-[92dvh]"
          >
            <SheetTitle className="pr-12">{label}</SheetTitle>
            {list}
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
