import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const textVariants = cva("font-body", {
  variants: {
    size: {
      lead: "text-xl leading-snug lg:text-2xl xl:text-3xl",
      lg: "text-lg leading-normal font-medium xl:text-xl",
      default: "text-lg leading-relaxed font-medium",
      base: "text-base leading-relaxed",
      sm: "text-sm leading-relaxed",
      caption: "text-xs leading-relaxed",
    },
    tone: {
      inherit: "",
      muted: "text-muted-foreground",
    },
  },
  defaultVariants: { size: "default", tone: "inherit" },
});

function Text({
  as: Comp = "p",
  size,
  tone,
  className,
  ...props
}: ComponentProps<"p"> &
  VariantProps<typeof textVariants> & { as?: "p" | "span" | "div" }) {
  return (
    <Comp
      data-slot="text"
      className={cn(textVariants({ size, tone }), className)}
      {...props}
    />
  );
}

const eyebrowVariants = cva(
  "font-body text-xs font-extrabold tracking-widest uppercase",
  {
    variants: {
      tone: {
        emphasis: "text-emphasis",
        muted: "text-muted-foreground",
        plain: "",
      },
    },
    defaultVariants: { tone: "emphasis" },
  },
);

function Eyebrow({
  as: Comp = "p",
  tone,
  className,
  ...props
}: ComponentProps<"p"> &
  VariantProps<typeof eyebrowVariants> & {
    as?: "p" | "span" | "div" | "dt" | "h2" | "h3";
  }) {
  return (
    <Comp
      data-slot="eyebrow"
      className={cn(eyebrowVariants({ tone }), className)}
      {...props}
    />
  );
}

export { Eyebrow, Text };
