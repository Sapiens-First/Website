import { InView } from "@/components/shared/in-view";
import type { CSSProperties, ReactNode } from "react";
import { Bird } from "@/components/shared/doodles";
import { cn } from "@/lib/cn";
import { Heading } from "@/components/shared/heading";
import styles from "./about.module.css";

export function HeroFlock() {
  return (
    <InView
      className="pointer-events-none absolute inset-0 z-3 max-sm:origin-[30%_0] max-sm:scale-80"
      aria-hidden="true"
    >
      {birds.map(([x, y, fromX, fromY, size], i) => (
        <span
          key={i}
          className={cn(styles.bird, "absolute text-foreground")}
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
    color: "var(--color-yellow)",
    tag: "top-[10%] left-[6%] -rotate-3",
  },
  {
    title: "Strengthen Democracy",
    color: "var(--color-blue)",
    tag: "top-[20%] right-[6%] rotate-3",
  },
  {
    title: "Build a Shared Future",
    color: "var(--color-purple)",
    tag: "bottom-[12%] left-[10%] rotate-2",
  },
];

export function FocusConverge({ className }: { className?: string }) {
  return (
    <InView
      className={cn(
        "relative min-h-100 overflow-hidden border-2 border-border-strong bg-background max-lg:min-h-80",
        className,
      )}
    >
      <div
        className="absolute top-1/2 left-1/2 aspect-square w-88 -translate-1/2 animate-turn rounded-full border-2 border-dashed border-border-strong opacity-18"
        aria-hidden="true"
      />
      <div
        className={cn(
          styles.sun,
          "absolute top-1/2 left-1/2 aspect-square w-55 -translate-1/2",
        )}
        aria-hidden="true"
      >
        {areas.map((area, i) => (
          <span
            key={area.title}
            data-area={i}
            className="absolute inset-0 rounded-full"
            style={{ "--c": area.color } as CSSProperties}
          />
        ))}
      </div>
      {areas.map((area, i) => (
        <div
          key={area.title}
          className={cn(
            styles.tag,
            "absolute z-3 flex items-center gap-2 border-2 border-border-strong bg-white px-[13px] py-2.5 text-xs font-extrabold uppercase before:aspect-square before:w-2.5 before:rounded-full before:border-[1.5px] before:border-border-strong before:bg-(--c) before:content-['']",
            area.tag,
          )}
          style={{ "--c": area.color, "--i": i } as CSSProperties}
        >
          {area.title}
        </div>
      ))}
    </InView>
  );
}

const cardBase = "absolute inset-0 -z-1 border-2 border-border-strong";

export function FounderStack({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <InView className={cn("relative isolate", className)}>
      <span
        className={cn(
          styles.card,
          cardBase,
          "-translate-x-3.5 translate-y-1.5 -rotate-6 bg-yellow",
        )}
        aria-hidden="true"
      />
      <span
        className={cn(
          styles.card,
          cardBase,
          "translate-x-3 translate-y-2.5 rotate-5 bg-coral",
        )}
        data-card="1"
        aria-hidden="true"
      />
      <div className={cn(styles.photo, "h-full")}>{children}</div>
    </InView>
  );
}

const steps = [
  {
    title: "Local groups",
    color: "bg-yellow",
    icon: (
      <>
        <circle cx="18" cy="9" r="4"></circle>
        <path d="M10 26v-7c0-7 16-7 16 0v7M5 14v12M31 14v12M14 26v6M22 26v6"></path>
      </>
    ),
  },
  {
    title: "State campaigns",
    color: "bg-blue-soft",
    icon: (
      <path d="M5 14h8L29 7v22l-16-7H5zM11 22l3 10h6l-3-9M32 15h2M32 21h2"></path>
    ),
  },
  {
    title: "Federal action",
    color: "bg-primary",
    icon: (
      <path d="M3 13L18 4l15 9zM7 16v13M14 16v13M22 16v13M29 16v13M3 32h30"></path>
    ),
  },
];

export function PlanSteps() {
  return (
    <InView>
      <ol className="mt-14 grid list-none grid-cols-3 gap-12 max-sm:grid-cols-1 max-sm:gap-14">
        {steps.map((step, index) => (
          <li
            className={cn(styles.step, "relative text-center")}
            key={step.title}
            style={{ "--i": index } as CSSProperties}
          >
            {index > 0 && (
              <span
                className={cn(
                  styles.arrow,
                  "absolute top-8 -left-10 text-3xl leading-none max-sm:-top-11 max-sm:left-1/2 max-sm:-translate-x-1/2",
                )}
                aria-hidden="true"
              >
                <span className="max-sm:hidden">→</span>
                <span className="sm:hidden">↓</span>
              </span>
            )}
            <span
              className={cn(
                styles.badge,
                "relative mx-auto mb-6 grid w-max place-items-center",
              )}
              aria-hidden="true"
            >
              {Array.from({ length: index + 1 }, (_, r) => (
                <i
                  key={r}
                  className={cn(
                    styles.ripple,
                    "absolute inset-0 rounded-full border-2 border-border-strong opacity-0",
                  )}
                  style={{ "--r": r } as CSSProperties}
                />
              ))}
              <span
                className={cn(
                  "relative grid size-25 place-items-center rounded-full border-2 border-border-strong shadow-hard-sm",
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
      className={cn(
        styles.spark,
        "pointer-events-none absolute inset-0 z-1 size-full overflow-visible motion-reduce:hidden",
      )}
      viewBox="0 0 380 330"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="cycle-spark-glow">
          <stop offset="0" stopColor="var(--color-muted)" />
          <stop offset="0.35" stopColor="var(--color-yellow)" />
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
