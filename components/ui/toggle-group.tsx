"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/cn";

const toggleGroupVariants = cva("", {
  variants: {
    variant: {
      segment: "inline-flex border border-border bg-muted p-1",
      chip: "flex flex-wrap gap-2",
    },
  },
  defaultVariants: { variant: "segment" },
});

const toggleItemVariants = cva(
  "inline-flex min-h-11 cursor-pointer items-center justify-center px-4 text-sm font-bold transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        segment:
          "border border-transparent text-muted-foreground hover:text-foreground data-[state=on]:border-border data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-sm",
        chip: "border-2 border-input bg-card hover:border-border-strong data-[state=on]:border-primary-border data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
      },
    },
    defaultVariants: { variant: "segment" },
  },
);

type Variant = VariantProps<typeof toggleGroupVariants>["variant"];
const ToggleGroupContext = React.createContext<Variant>("segment");

function ToggleGroup({
  className,
  variant,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  variant?: Variant;
}) {
  return (
    <ToggleGroupContext.Provider value={variant}>
      <ToggleGroupPrimitive.Root
        data-slot="toggle-group"
        className={cn(toggleGroupVariants({ variant }), className)}
        {...props}
      />
    </ToggleGroupContext.Provider>
  );
}

function ToggleGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const variant = React.useContext(ToggleGroupContext);
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(toggleItemVariants({ variant }), className)}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
