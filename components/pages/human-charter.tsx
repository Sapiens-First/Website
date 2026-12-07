import type { CSSProperties } from "react";
import { InView } from "@/components/shared/in-view";
import { cn } from "@/lib/cn";
import styles from "./human-charter.module.css";

const pillarColors = [
  "var(--color-yellow)",
  "var(--color-blue)",
  "var(--color-purple)",
];

const rayPillar = [0, 0, 1, 1, 1, 2, 2, 2];

export function NorthStar({
  variant,
  className,
}: {
  variant: "hero" | "beacon";
  className?: string;
}) {
  return (
    <InView
      className={cn(styles.star, "pointer-events-none relative", className)}
      data-variant={variant}
      aria-hidden="true"
    >
      <div
        className={cn(
          styles.northStarGlow,
          "absolute inset-[5%] rounded-full opacity-0",
        )}
      />
      <svg
        className="relative block w-full overflow-visible"
        viewBox="-100 -100 200 200"
      >
        {rayPillar.map((p, i) => {
          const long = i % 2 === 0;
          const length = long ? 94 : 60;
          const width = long ? 13 : 10;
          const base = long ? 15 : 12;
          return (
            <g key={i} transform={`rotate(${i * 45})`}>
              <g
                className={styles.ray}
                style={
                  {
                    "--c": pillarColors[p],
                    "--i": i,
                  } as CSSProperties
                }
              >
                <path
                  className={styles.left}
                  d={`M0 0L${-width} ${-base}L0 ${-length}Z`}
                />
                <path
                  className={styles.right}
                  d={`M0 0L${width} ${-base}L0 ${-length}Z`}
                />
              </g>
            </g>
          );
        })}
        <circle className={styles.core} r="9" />
      </svg>
    </InView>
  );
}

export function StakesNight() {
  return (
    <InView
      className={cn(
        styles.night,
        "pointer-events-none absolute inset-0 z-0 overflow-hidden",
      )}
      aria-hidden="true"
    >
      {dots.map(([x, y, size, delay], i) => (
        <i
          key={i}
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              "--s": `${size}px`,
              "--d": `${delay}s`,
            } as CSSProperties
          }
        />
      ))}
      <span
        className={cn(
          styles.north,
          "absolute top-[22%] right-[12%] aspect-square w-6.5 max-sm:top-[8%] max-sm:right-[8%] max-sm:w-4.5",
        )}
      />
    </InView>
  );
}

const dots = [
  [4, 10, 1.5, 0],
  [11, 34, 1, -1.3],
  [17, 8, 2, -2.4],
  [24, 22, 1, -0.6],
  [31, 5, 1.5, -3.2],
  [38, 30, 1, -1.8],
  [46, 12, 1, -0.3],
  [52, 38, 1.5, -2.7],
  [58, 6, 1, -1.1],
  [63, 24, 2, -3.6],
  [69, 14, 1, -0.9],
  [74, 34, 1.5, -2.1],
  [81, 9, 1, -1.6],
  [87, 26, 1.5, -3],
  [93, 15, 1, -0.4],
  [97, 36, 1, -2.5],
  [8, 48, 1, -3.4],
  [42, 50, 1, -1.4],
  [78, 46, 1, -0.7],
] as const;
