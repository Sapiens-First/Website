import { InView } from "@/components/shared/in-view";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import styles from "./map-pins.module.css";

export function MapPins({ className }: { className?: string }) {
  return (
    <InView className={cn(styles.map, className)} aria-hidden="true">
      {pins.map(([x, y], i) => (
        <span
          key={i}
          className={styles.pin}
          style={{ left: `${x}%`, top: `${y}%`, "--k": i } as CSSProperties}
        >
          <i />
          <b />
        </span>
      ))}
    </InView>
  );
}

const pins = [
  [17, 41.8],
  [20.3, 10],
  [42.7, 43.2],
  [54.2, 76.5],
  [69.5, 34.2],
  [76.8, 61],
  [86.8, 39.3],
  [90.5, 31.2],
  [94, 23.5],
] as const;
