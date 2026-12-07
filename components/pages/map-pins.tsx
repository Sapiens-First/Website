import { InView } from "@/components/shared/in-view";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import styles from "./map-pins.module.css";

export function MapPins({ className }: { className?: string }) {
  return (
    <InView
      className={cn(
        styles.map,
        "pointer-events-none relative aspect-[1000/589]",
        className,
      )}
      aria-hidden="true"
    >
      {pins.map(([x, y], i) => (
        <span
          key={i}
          className={cn(styles.pin, "absolute size-0")}
          style={{ left: `${x}%`, top: `${y}%`, "--k": i } as CSSProperties}
        >
          <i className="absolute -top-1.25 -left-2 h-2.5 w-4 rounded-full border-2 border-coral opacity-0" />
          <b className="absolute bottom-0.75 -left-1.75 size-3.5 -rotate-45 border-2 border-border-strong bg-coral" />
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
