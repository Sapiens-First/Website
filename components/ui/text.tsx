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

export { Text, textVariants };
