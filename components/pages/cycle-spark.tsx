import { cn } from "@/lib/cn";
import styles from "./cycle-spark.module.css";

export function CycleSpark() {
  return (
    <svg
      className={cn(styles.spark, "motion-reduce:hidden")}
      viewBox="0 0 380 330"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="cycle-spark-glow">
          <stop offset="0" stopColor="var(--color-soft)" />
          <stop offset="0.35" stopColor="var(--color-brand-yellow)" />
          <stop offset="1" stopColor="var(--color-coral)" stopOpacity="0" />
        </radialGradient>
        <path id="cycle-spark-lap" d={lap} />
      </defs>
      {trail.map(([r, opacity, lag]) => (
        <circle key={lag} r={r} fill="url(#cycle-spark-glow)" opacity={opacity}>
          <animateMotion
            dur={`${lapSeconds}s`}
            begin={`${lag}s`}
            repeatCount="indefinite"
          >
            <mpath href="#cycle-spark-lap" />
          </animateMotion>
        </circle>
      ))}
    </svg>
  );
}

const lapSeconds = 6;

const lap =
  "M190 65L230 118C258 142 282 174 294 210L315 265L246 262C210 282 168 282 132 262L65 265L88 210C100 174 124 142 152 118Z";

const trail = [
  [13, 1, 0],
  [9, 0.6, 0.09],
  [7, 0.4, 0.18],
  [5, 0.25, 0.27],
] as const;

export const cycleSpark = { node: styles.node };
