import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

const cardVariants = cva(
  "flex flex-col overflow-hidden bg-card text-base text-foreground backdrop-blur-card",
  {
    variants: {
      size: { default: "gap-6 p-6", sm: "gap-4 p-4" },
      tone: {
        default: "border-2 border-frame",
        subtle: "border border-border",
        inverse: "border-2 border-frame bg-inverse text-inverse-foreground",
      },
    },
    defaultVariants: { size: "default", tone: "default" },
  },
);

function Card({
  className,
  size,
  tone,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="card"
      className={cn(cardVariants({ size, tone }), className)}
      {...props}
    />
  );
}

export { Card };
