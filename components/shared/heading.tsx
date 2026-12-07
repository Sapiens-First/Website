import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const headingVariants = cva("text-balance wrap-break-word", {
  variants: {
    size: {
      display: "text-6xl tracking-tight max-sm:tracking-tighter lg:text-8xl",
      xl: "text-5xl lg:text-6xl xl:text-7xl",
      lg: "text-4xl sm:text-5xl lg:text-6xl",
      md: "text-3xl lg:text-4xl",
      sm: "text-2xl",
      title:
        "font-body text-xl leading-snug font-bold tracking-normal normal-case",
    },
  },
  defaultVariants: { size: "lg" },
});

type HeadingProps = ComponentProps<"h2"> &
  VariantProps<typeof headingVariants> & {
    as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div" | "strong" | "dt";
  };

function Heading({ as: Comp = "h2", size, className, ...props }: HeadingProps) {
  return (
    <Comp
      data-slot="heading"
      className={cn(headingVariants({ size }), className)}
      {...props}
    />
  );
}

export { Heading };
