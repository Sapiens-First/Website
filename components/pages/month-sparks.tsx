import { InView } from "@/components/shared/in-view";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import styles from "./month-sparks.module.css";

export function MonthSparks({ className }: { className?: string }) {
  return (
    <InView
      className={cn(
        styles.month,
        "pointer-events-none grid rotate-2 grid-cols-[repeat(7,1.375rem)] gap-1.25 border-2 border-border-strong bg-white p-3 shadow-hard",
        className,
      )}
      aria-hidden="true"
    >
      {Array.from({ length: 7 }, (_, i) => (
        <b key={i} className="mx-[25%] mb-0.5 h-0.75 bg-foreground" />
      ))}
      {Array.from({ length: 35 }, (_, day) => {
        const order = events.indexOf(day);
        return (
          <span
            key={day}
            className="relative aspect-square border-[1.5px] border-border data-event:border-border-strong"
            data-event={order >= 0 ? "" : undefined}
            style={{ "--k": order } as CSSProperties}
          />
        );
      })}
    </InView>
  );
}

const events = [2, 8, 13, 17, 20, 26, 31];
