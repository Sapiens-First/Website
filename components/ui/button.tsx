import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 border-2 border-transparent font-body font-black uppercase no-underline transition-[color,background-color,border-color,translate] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary:
          "border-ink bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground motion-safe:hover:-translate-y-0.5 in-data-[theme=ntk]:border-primary in-data-[theme=ntk]:hover:bg-primary in-data-[theme=ntk]:hover:text-primary-foreground in-data-[theme=ntk]:hover:brightness-110",
        brand:
          "border-ink bg-brand-blue text-white hover:bg-brand-blue-dark motion-safe:hover:-translate-y-px",
        secondary:
          "border-ink bg-secondary text-secondary-foreground hover:bg-secondary/80 motion-safe:hover:-translate-y-0.5",
        outline:
          "border-ink bg-transparent text-ink hover:bg-ink hover:text-paper motion-safe:hover:-translate-y-0.5 aria-pressed:bg-secondary aria-pressed:text-secondary-foreground",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
        link: "border-0 border-b-2 border-ink text-ink hover:border-coral-dark hover:text-coral-dark in-data-[theme=ntk]:border-primary in-data-[theme=ntk]:text-primary in-data-[theme=ntk]:hover:border-foreground in-data-[theme=ntk]:hover:text-foreground",
        discord: "border-ink bg-discord text-white hover:bg-discord-dark",
        text: "border-0 font-bold normal-case underline underline-offset-4 hover:text-coral-dark",
        pill: "rounded-full border border-line bg-card font-bold normal-case text-ink hover:border-ink",
        segment:
          "rounded-full border border-transparent font-bold normal-case text-muted-foreground hover:text-ink aria-checked:border-line aria-checked:bg-card aria-checked:text-ink aria-checked:shadow-sm",
      },
      size: {
        sm: "px-3 py-2 text-xs",
        default: "px-4 py-3 text-sm",
        lg: "px-5 py-3.5 text-base",
        hero: "px-4 py-3 text-sm lg:px-7 lg:py-4 lg:text-base 2xl:text-lg",
        nav: "h-10 px-3 font-display text-xl leading-none font-extrabold normal-case sm:h-11 sm:px-4 sm:text-2xl",
        icon: "size-10 p-0 sm:size-11",
      },
    },
    compoundVariants: [
      {
        variant: "link",
        className: "inline-block p-0 pb-0.5 text-xs tracking-wider",
      },
      { variant: "text", className: "min-h-11 p-0" },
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
