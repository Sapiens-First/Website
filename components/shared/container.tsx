import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const containerVariants = cva("relative z-2 mx-auto w-full px-4 sm:px-6", {
  variants: {
    width: {
      narrow: "max-w-2xl",
      content: "max-w-4xl",
      wide: "max-w-6xl",
      site: "max-w-7xl",
    },
    layout: {
      stack: "",
      split: "grid items-start gap-10 lg:grid-cols-2 lg:gap-16",
    },
  },
  defaultVariants: { width: "site", layout: "stack" },
});

export function Container({
  as: Comp = "div",
  width,
  layout,
  className,
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof containerVariants> & {
    as?: "div" | "main" | "nav";
  }) {
  return (
    <Comp
      className={cn(containerVariants({ width, layout }), className)}
      {...props}
    />
  );
}
