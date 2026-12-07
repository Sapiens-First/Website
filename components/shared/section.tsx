import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const sectionVariants = cva("relative border-b-2 border-border-strong", {
  variants: {
    tone: {
      clear: "",
      muted: "bg-muted",
      yellow: "bg-yellow",
      inverse: "bg-inverse text-inverse-foreground",
    },
    spacing: {
      default: "py-16 sm:py-24",
      compact: "py-12 sm:py-16",
      none: "",
    },
  },
  defaultVariants: { tone: "clear", spacing: "default" },
});

function Section({
  tone,
  spacing,
  className,
  ...props
}: ComponentProps<"section"> & VariantProps<typeof sectionVariants>) {
  return (
    <section
      data-slot="section"
      className={cn(sectionVariants({ tone, spacing }), className)}
      {...props}
    />
  );
}

export { Section };
