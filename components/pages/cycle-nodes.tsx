"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { cycleSpark } from "@/components/pages/about";

const steps = [
  {
    id: "act",
    label: "Act",
    className: "top-0 left-1/2 ml-[-17%] bg-primary text-foreground",
    tip: "left-1/2 -translate-x-1/2",
    text: "Visible, peaceful pressure makes AI governance impossible to ignore.",
  },
  {
    id: "recruit",
    label: "Recruit",
    className: "right-0 bottom-0 bg-yellow",
    tip: "right-0",
    text: "Every public action creates conversations, gatherings, and local relationships.",
  },
  {
    id: "train",
    label: "Train",
    className: "bottom-0 left-0 bg-blue text-white",
    tip: "left-0",
    text: "New advocates learn organizing skills and become leaders for the next action.",
  },
];

export function CycleNodes() {
  const [active, setActive] = useState<string | null>(null);
  return steps.map((step) => (
    <button
      key={step.id}
      className={cn(
        "group",
        cycleSpark.node,
        cn(
          "absolute z-2 box-border flex aspect-square w-[34%] cursor-pointer items-center justify-center rounded-full border-3 border-border-strong p-[6%] font-display text-[clamp(1.235rem,2.34vw,1.56rem)] font-extrabold uppercase shadow-hard-lg transition-transform duration-150 max-sm:text-xl",
          "motion-safe:hover:-translate-y-1.25 motion-safe:focus-visible:-translate-y-1.25 motion-safe:aria-pressed:-translate-y-1.25",
          step.className,
        ),
      )}
      type="button"
      aria-pressed={active === step.id}
      onMouseEnter={() => setActive(step.id)}
      onMouseLeave={() => setActive(null)}
      onFocus={() => setActive(step.id)}
      onClick={() => setActive(step.id)}
    >
      <span>{step.label}</span>
      <span
        className={cn(
          "pointer-events-none invisible absolute bottom-[calc(100%+14px)] z-4 w-[min(220px,64vw)] translate-y-1.5 border-2 border-border-strong bg-card px-3 py-2.5 font-body text-xs leading-snug font-semibold tracking-normal text-foreground normal-case opacity-0 shadow-hard transition-[opacity,translate,visibility] duration-150",
          "group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:visible group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-aria-pressed:visible group-aria-pressed:translate-y-0 group-aria-pressed:opacity-100",
          step.tip,
        )}
      >
        {step.text}
      </span>
    </button>
  ));
}
