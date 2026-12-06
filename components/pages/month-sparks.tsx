import { InView } from "@/components/shared/in-view";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import styles from "./month-sparks.module.css";

export function MonthSparks({ className }: { className?: string }) {
  return (
    <InView className={cn(styles.month, className)} aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <b key={i} />
      ))}
      {Array.from({ length: 35 }, (_, day) => {
        const order = events.indexOf(day);
        return (
          <span
            key={day}
            data-event={order >= 0 ? "" : undefined}
            style={{ "--k": order } as CSSProperties}
          />
        );
      })}
    </InView>
  );
}

const events = [2, 8, 13, 17, 20, 26, 31];
