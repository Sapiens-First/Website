import type { CSSProperties, ComponentProps } from "react";
import { InView } from "@/components/shared/in-view";
import { cn } from "@/lib/cn";
import styles from "./donate.module.css";

const people = [
  { x: 68, y: 70, fill: "var(--color-yellow)" },
  { x: 210, y: 82, fill: "var(--color-blue-soft)" },
  { x: 135, y: 206, fill: "var(--color-coral)" },
];

export function DonateCircle({ className }: { className?: string }) {
  return (
    <svg
      className={cn("overflow-visible", className)}
      aria-hidden="true"
      viewBox="0 0 280 270"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path
        className={styles.links}
        d="M68 70L210 82M68 70L135 206M210 82L135 206"
        strokeDasharray="6 6"
      />
      {people.map((person, i) => (
        <g key={i} className={styles.person} data-person={i}>
          <circle cx={person.x} cy={person.y} r="48" fill={person.fill} />
          <g strokeLinecap="round">
            <circle cx={person.x} cy={person.y - 12} r="10" />
            <path
              d={`M${person.x - 21} ${person.y + 18}C${person.x - 21} ${person.y - 5} ${person.x + 21} ${person.y - 5} ${person.x + 21} ${person.y + 18}`}
            />
          </g>
        </g>
      ))}
      <g className={styles.bubble}>
        <path
          d="M118 119L164 119L164 148L146 148L139 157L132 148L118 148Z"
          fill="var(--color-background)"
        />
        <path className={styles.words} d="M128 133H154" />
      </g>
    </svg>
  );
}

const R_INNER = 74;

const R_OUTER = 128;

const patronColors = [
  "var(--color-yellow)",
  "var(--color-coral)",
  "var(--color-blue)",
  "var(--color-purple)",
  "var(--color-yellow)",
  "var(--color-coral)",
];

export function PatronCircle({ className }: { className?: string }) {
  return (
    <InView className={cn("w-full max-w-80", className)} aria-hidden="true">
      <svg
        className="block h-auto w-full overflow-visible"
        viewBox="-150 -150 300 300"
        stroke="var(--color-foreground)"
      >
        <g className={styles.movement}>
          <circle
            r={R_OUTER}
            fill="none"
            strokeWidth="1.5"
            strokeDasharray="4 7"
            opacity="0.35"
          />
          {Array.from({ length: 28 }, (_, i) => {
            const a = (i / 28) * Math.PI * 2;
            return (
              <circle
                key={i}
                fill="var(--color-coral)"
                strokeWidth="1.2"
                cx={Math.cos(a) * R_OUTER}
                cy={Math.sin(a) * R_OUTER}
                r={i % 3 ? 3 : 4.5}
              />
            );
          })}
        </g>
        <circle r={R_INNER} fill="var(--color-background)" strokeWidth="2" />
        <g className={styles.flame}>
          <circle
            r="42"
            fill="var(--color-yellow)"
            stroke="none"
            opacity="0.3"
          />
          <path
            fill="var(--color-coral)"
            strokeWidth="2"
            strokeLinejoin="round"
            d="M0 30C-20 30 -28 14 -24 0C-20 -14 -8 -18 -6 -34C6 -24 8 -12 6 -4C12 -8 14 -14 14 -20C24 -8 26 4 22 14C18 24 10 30 0 30Z"
          />
          <path
            fill="var(--color-yellow)"
            stroke="none"
            d="M0 26C-10 26 -14 18 -12 10C-10 2 -4 0 -2 -10C6 -4 8 4 6 10C10 8 12 6 12 2C16 10 14 26 0 26Z"
          />
        </g>
        {patronColors.map((color, i) => {
          const a = (i / patronColors.length) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(a) * R_INNER;
          const y = Math.sin(a) * R_INNER;
          return (
            <g key={i} transform={`translate(${x} ${y + 4})`}>
              <g
                className={styles.patron}
                fill={color}
                strokeWidth="2"
                strokeLinejoin="round"
                style={{ "--i": i } as CSSProperties}
              >
                <path d="M-14 12V2C-14 -10 14 -10 14 2V12Z" />
                <circle cy="-17" r="9" />
              </g>
            </g>
          );
        })}
      </svg>
    </InView>
  );
}

export function Rise({ className, ...props }: ComponentProps<"div">) {
  return <InView className={cn(styles.rise, className)} {...props} />;
}

export function SeedCities({ className }: { className?: string }) {
  return (
    <InView
      className={cn(styles.map, "relative aspect-[85.42/143.5]", className)}
      role="img"
      aria-label="Map of California, where we're building our first local groups."
    >
      {cities.map(([x, y], i) => (
        <span
          key={i}
          className={cn(
            styles.city,
            "absolute -m-[3.5px] size-1.75 rounded-full",
          )}
          aria-hidden="true"
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              "--d": `${(i * 0.9).toFixed(1)}s`,
            } as CSSProperties
          }
        />
      ))}
    </InView>
  );
}

const cities = [
  [22, 16], // Redding
  [30, 36], // Sacramento
  [17, 43], // San Francisco
  [24, 48], // San Jose
  [45, 56], // Fresno
  [52, 68], // Bakersfield
  [57, 80], // Los Angeles
  [70, 82], // Riverside
  [70, 93], // San Diego
] as const;
