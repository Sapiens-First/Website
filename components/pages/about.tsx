import { InView } from "@/components/shared/in-view";
import type { CSSProperties, ReactNode } from "react";
import { Bird } from "@/components/shared/doodles";
import { cn } from "@/lib/cn";
import { Heading } from "@/components/shared/heading";
import styles from "./about.module.css";

export function HeroFlock() {
  return (
    <InView className={styles.flock} aria-hidden="true">
      {birds.map(([x, y, fromX, fromY, size], i) => (
        <span
          key={i}
          className={styles.bird}
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              "--fx": `${fromX}vw`,
              "--fy": `${fromY}vh`,
              "--s": size,
              "--i": i,
            } as CSSProperties
          }
        >
          <Bird />
        </span>
      ))}
    </InView>
  );
}

const birds = [
  [58, 9, 30, -10, 1.1],
  [51, 5, -40, -20, 0.9],
  [44, 2, -30, 30, 0.75],
  [51, 14, 20, 40, 0.95],
  [44, 19, -50, 10, 0.8],
  [37, 24, -20, 50, 0.7],
  [37, 0, 10, -30, 0.6],
] as const;

const areas = [
  {
    title: "Protect Humanity",
    color: "var(--color-brand-yellow)",
    tag: "top-[10%] left-[6%] -rotate-3",
  },
  {
    title: "Strengthen Democracy",
    color: "var(--color-brand-blue)",
    tag: "top-[20%] right-[6%] rotate-3",
  },
  {
    title: "Build a Shared Future",
    color: "var(--color-brand-purple)",
    tag: "bottom-[12%] left-[10%] rotate-2",
  },
];

export function FocusConverge({ className }: { className?: string }) {
  return (
    <InView className={cn(styles.art, className)}>
      <div className={styles.orbit} aria-hidden="true" />
      <div className={styles.sun} aria-hidden="true">
        {areas.map((area, i) => (
          <span
            key={area.title}
            data-area={i}
            style={{ "--c": area.color } as CSSProperties}
          />
        ))}
      </div>
      {areas.map((area, i) => (
        <div
          key={area.title}
          className={cn(styles.tag, area.tag)}
          style={{ "--c": area.color, "--i": i } as CSSProperties}
        >
          {area.title}
        </div>
      ))}
    </InView>
  );
}

export function FounderStack({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <InView className={cn(styles.stack, className)}>
      <span className={styles.card} data-card="0" aria-hidden="true" />
      <span className={styles.card} data-card="1" aria-hidden="true" />
      <div className={styles.photo}>{children}</div>
    </InView>
  );
}

const steps = [
  {
    title: "Local groups",
    color: "bg-brand-yellow",
    icon: (
      <>
        <circle cx="18" cy="9" r="4"></circle>
        <path d="M10 26v-7c0-7 16-7 16 0v7M5 14v12M31 14v12M14 26v6M22 26v6"></path>
      </>
    ),
  },
  {
    title: "State campaigns",
    color: "bg-brand-blue-soft",
    icon: (
      <path d="M5 14h8L29 7v22l-16-7H5zM11 22l3 10h6l-3-9M32 15h2M32 21h2"></path>
    ),
  },
  {
    title: "Federal action",
    color: "bg-coral",
    icon: (
      <path d="M3 13L18 4l15 9zM7 16v13M14 16v13M22 16v13M29 16v13M3 32h30"></path>
    ),
  },
];

export function PlanSteps() {
  return (
    <InView>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li
            className={styles.step}
            key={step.title}
            style={{ "--i": index } as CSSProperties}
          >
            {index > 0 && (
              <span className={styles.arrow} aria-hidden="true">
                <span className="max-sm:hidden">→</span>
                <span className="sm:hidden">↓</span>
              </span>
            )}
            <span className={styles.badge} aria-hidden="true">
              {Array.from({ length: index + 1 }, (_, r) => (
                <i
                  key={r}
                  className={styles.ripple}
                  style={{ "--r": r } as CSSProperties}
                />
              ))}
              <span
                className={cn(
                  "relative grid size-25 place-items-center rounded-full border-2 border-ink shadow-hard-sm",
                  step.color,
                )}
              >
                <svg
                  className="size-13.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
                  viewBox="0 0 36 36"
                >
                  {step.icon}
                </svg>
              </span>
            </span>
            <Heading
              as="h3"
              size="md"
              className="leading-tight tracking-normal"
            >
              {step.title}
            </Heading>
          </li>
        ))}
      </ol>
    </InView>
  );
}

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
