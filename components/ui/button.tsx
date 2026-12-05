import * as React from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 border-2 border-transparent font-body font-black uppercase no-underline transition-[color,background-color,border-color,translate] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary:
          "border-ink bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground motion-safe:hover:-translate-y-0.5",
        secondary:
          "border-ink bg-secondary text-secondary-foreground hover:bg-secondary/80 motion-safe:hover:-translate-y-0.5",
        outline:
          "border-ink bg-transparent text-ink hover:bg-ink hover:text-paper motion-safe:hover:-translate-y-0.5",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
        link: "border-0 border-b-2 border-ink text-ink hover:border-coral-dark hover:text-coral-dark",
        discord: "border-ink bg-discord text-white hover:bg-discord-dark",
      },
      size: {
        sm: "px-3 py-2 text-xs",
        default: "px-4 py-3 text-sm",
        lg: "px-5 py-3.5 text-base",
        hero: "px-4 py-3 text-sm lg:px-7 lg:py-4 lg:text-base 2xl:text-lg",
        icon: "size-11 p-0",
      },
    },
    compoundVariants: [
      {
        variant: "link",
        className: "inline-block p-0 pb-0.5 text-xs tracking-wider",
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

type ActionLinkProps = React.ComponentProps<typeof Link> &
  VariantProps<typeof buttonVariants>;

function ActionLink({ className, variant, size, ...props }: ActionLinkProps) {
  return (
    <Link
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

function TextLink({ className, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(buttonVariants({ variant: "link" }), className)}
      {...props}
    />
  );
}

export { ActionLink, Button, buttonVariants, TextLink };
