import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import styles from "./agenda-house.module.css";

const pillarColors = [
  "var(--color-yellow)",
  "var(--color-blue)",
  "var(--color-purple)",
];

const slab = "h-3.5 border-2 border-border-strong bg-background shadow-hard-sm";

export function AgendaHouse({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none flex w-60 flex-col items-center",
        className,
      )}
      aria-hidden="true"
    >
      <div className={cn(styles.roof, "relative h-14 w-full bg-foreground")} />
      <div className={cn(styles.lintel, slab, "-mt-0.5 w-full")} />
      <div className="flex w-[86%] justify-between">
        {pillarColors.map((color, col) => (
          <div key={col} className={cn(styles.column, "flex w-11 flex-col")}>
            {[3, 2, 1, 0].map((row) => (
              <span
                key={row}
                className="h-8 border-2 border-border-strong bg-(--c) not-first:-mt-0.5"
                style={
                  {
                    "--c": color,
                    "--n": col * 4 + row,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ))}
      </div>
      <div className={cn(styles.step, slab, "w-[108%]")} />
    </div>
  );
}
