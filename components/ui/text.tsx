import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const textVariants = cva("font-body text-ink", {
  variants: {
    size: {
      lead: "text-xl leading-snug lg:text-2xl xl:text-3xl",
      lg: "text-lg leading-normal font-medium xl:text-xl",
      default: "text-lg leading-relaxed font-medium",
      sm: "text-sm leading-relaxed",
    },
  },
  defaultVariants: { size: "default" },
});

function Text({
  size,
  className,
  ...props
}: ComponentProps<"p"> & VariantProps<typeof textVariants>) {
  return (
    <p
      data-slot="text"
      className={cn(textVariants({ size }), className)}
      {...props}
    />
  );
}

const eyebrowVariants = cva(
  "font-body text-xs font-black tracking-widest uppercase",
  {
    variants: {
      tone: {
        coral: "text-coral-dark in-data-[theme=ntk]:text-primary",
        muted: "text-muted-foreground",
        plain: "",
      },
    },
    defaultVariants: { tone: "coral" },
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

export { Eyebrow, Text, textVariants };
