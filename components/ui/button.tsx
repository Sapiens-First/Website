import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 border-2 border-transparent font-body font-extrabold uppercase no-underline transition-[color,background-color,border-color,translate] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary:
          "border-primary-border bg-primary text-primary-foreground hover:brightness-110 motion-safe:hover:-translate-y-0.5",
        secondary:
          "border-border-strong bg-secondary text-primary-foreground hover:bg-secondary/80 motion-safe:hover:-translate-y-0.5",
        outline:
          "border-border-strong bg-transparent text-foreground hover:bg-inverse hover:text-inverse-foreground motion-safe:hover:-translate-y-0.5 aria-pressed:bg-secondary aria-pressed:text-primary-foreground",
        announcement:
          "border-border-strong bg-card text-left tracking-wider text-foreground shadow-hard hover:bg-accent motion-safe:hover:-translate-y-0.5 [&_strong]:text-emphasis",
        ghost: "text-foreground hover:bg-accent hover:text-foreground",
        link: "border-0 text-link underline decoration-2 underline-offset-4 hover:text-link-hover",
      },
      size: {
        sm: "px-3 py-2 text-xs",
        default: "px-4 py-3 text-sm",
        lg: "px-5 py-3.5 text-base",
        icon: "size-10 p-0 sm:size-11",
      },
    },
    compoundVariants: [
      { variant: "link", className: "p-0" },
      { variant: "link", size: "default", className: "text-xs tracking-wider" },
      {
        variant: "link",
        size: "sm",
        className: "min-h-11 text-sm font-bold normal-case",
      },
    ],
    defaultVariants: {
      variant: "outline",
      size: "default",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({
  className,
  variant = "outline",
  size = "default",
  asChild = false,
  type,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      type={asChild ? type : (type ?? "button")}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
