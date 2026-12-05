import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import styles from "./agenda-house.module.css";

const pillarColors = [
  "var(--color-brand-yellow)",
  "var(--color-brand-blue)",
  "var(--color-brand-purple)",
];

export function AgendaHouse({ className }: { className?: string }) {
  return (
    <div className={cn(styles.house, className)} aria-hidden="true">
      <div className={styles.roof} />
      <div className={styles.lintel} />
      <div className={styles.columns}>
        {pillarColors.map((color, col) => (
          <div key={col} className={styles.column}>
            {[3, 2, 1, 0].map((row) => (
              <span
                key={row}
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
      <div className={styles.step} />
    </div>
  );
}
