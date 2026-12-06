import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const sectionVariants = cva("border-b-2 border-border-strong", {
  variants: {
    tone: {
      background: "bg-background",
      card: "bg-card",
      muted: "bg-muted",
      yellow: "bg-yellow",
      primary: "bg-primary",
      inverse: "bg-inverse text-inverse-foreground",
      clear: "bg-transparent",
    },
    spacing: {
      default: "py-16 sm:py-24",
      compact: "py-12 sm:py-16",
      roomy: "py-14 sm:py-24",
      none: "",
      hero: "pt-28 pb-20 md:py-40",
    },
  },
  defaultVariants: { tone: "background", spacing: "default" },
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
