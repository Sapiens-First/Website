import * as React from "react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

function Card({
  className,
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm";
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden border-2 border-border-strong bg-card py-(--card-spacing) text-base text-card-foreground [--card-spacing:--spacing(6)] in-data-[theme=ntk]:rounded-2xl in-data-[theme=ntk]:border-border in-data-[theme=ntk]:bg-background/60 in-data-[theme=ntk]:backdrop-blur-sm has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] data-[size=sm]:has-data-[slot=card-footer]:pb-0",
        className,
      )}
      {...props}
    />
  );
}

export { Card };
