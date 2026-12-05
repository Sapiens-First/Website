import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-block w-max font-body font-black tracking-widest uppercase [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      tone: {
        coral: "bg-coral-soft text-coral-dark",
        yellow: "bg-brand-yellow text-ink",
        blue: "bg-brand-blue-dark text-white",
        purple: "bg-brand-purple text-white",
        ink: "bg-ink text-paper",
        outline: "border-2 border-ink bg-card text-ink",
        chip: "rounded-full border border-line bg-card font-bold tracking-normal normal-case text-ink",
      },
      size: {
        default: "px-2.5 py-1.5 text-xs",
        lg: "px-3 py-2 text-3xl leading-none font-bold",
      },
    },
    compoundVariants: [
      { tone: "chip", size: "default", className: "py-1" },
      {
        tone: "outline",
        size: "default",
        className: "px-3 py-2 font-extrabold tracking-wider",
      },
    ],
    defaultVariants: { tone: "coral", size: "default" },
  },
);

function Badge({
  className,
  tone,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ tone, size }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
