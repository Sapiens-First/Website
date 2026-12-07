import { InView } from "@/components/shared/in-view";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Heading } from "@/components/shared/heading";
import Image from "next/image";
import Link from "next/link";
import crown from "@/public/assets/three-point-crown.svg";
import styles from "./home.module.css";
import { Text } from "@/components/shared/text";

export function CrisisSky() {
  return (
    <InView className={layer} aria-hidden="true">
      <div className={cn(styles.nebula, "absolute inset-0")} />
      <div
        className={cn(
          styles.earthGlow,
          "absolute top-25 right-[5%] aspect-square w-[clamp(300px,39vw,560px)] rounded-full max-sm:top-17 max-sm:-right-27.5 max-sm:w-80 max-sm:opacity-60",
        )}
      />
      <div className={cn(styles.field, "absolute inset-0")}>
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
      </div>
      {meteors.map(([x, y, len, angle, t, delay], i) => (
        <span
          key={i}
          className={cn(styles.meteor, "absolute h-[1.5px]")}
          style={
            {
              "--x": `${x}%`,
              "--y": `${y}%`,
              "--len": `${len}px`,
              "--angle": `${angle}deg`,
              "--t": `${t}s`,
              "--delay": `${delay}s`,
            } as CSSProperties
          }
        />
      ))}
      {asteroids.map(([y, w, o, t, delay], i) => (
        <svg
          key={i}
          className={cn(styles.asteroid, "absolute left-0")}
          viewBox="0 0 40 40"
          style={
            {
              "--y": `${y}%`,
              "--w": `${w}px`,
              "--o": o,
              "--t": `${t}s`,
              "--delay": `${delay}s`,
            } as CSSProperties
          }
        >
          <path d={rocks[i % rocks.length]} />
          <circle cx="15" cy="16" r="3" />
          <circle cx="24" cy="24" r="2" />
        </svg>
      ))}
      <div
        className={cn(
          styles.moon,
          "absolute top-12 right-[max(40px,8vw)] aspect-square w-16 rounded-full max-sm:top-5 max-sm:right-5 max-sm:w-9.5",
        )}
      />
    </InView>
  );
}

export const crisisSky = { stars: styles.stars };

const layer = "pointer-events-none absolute inset-0 z-0 overflow-hidden";

const dots = [
  [3, 8, 1.5, 0],
  [9, 31, 1, -1.2],
  [14, 14, 2, -2.6],
  [19, 52, 1, -0.4],
  [23, 6, 1.5, -3.1],
  [27, 38, 1, -1.9],
  [31, 21, 1, -0.8],
  [36, 58, 1.5, -2.2],
  [40, 9, 1, -3.6],
  [44, 33, 2, -1.4],
  [48, 18, 1, -0.2],
  [52, 47, 1, -2.9],
  [55, 4, 1.5, -1.7],
  [59, 27, 1, -3.3],
  [62, 61, 1, -0.6],
  [66, 13, 2, -2.4],
  [70, 42, 1, -1.1],
  [73, 24, 1.5, -3.8],
  [77, 55, 1, -0.9],
  [80, 7, 1, -2.1],
  [84, 36, 1.5, -1.5],
  [88, 17, 1, -3.4],
  [91, 49, 2, -0.3],
  [95, 28, 1, -2.7],
  [97, 63, 1.5, -1.8],
  [6, 66, 1, -2.3],
  [33, 70, 1, -0.7],
  [57, 72, 1.5, -3.0],
  [86, 70, 1, -1.3],
  [12, 45, 1, -3.9],
] as const;

const meteors = [
  [8, 6, 130, 22, 9, 1],
  [16, 2, 90, 24, 9, 1.35],
  [4, 18, 110, 21, 9, 1.7],
  [22, 10, 70, 23, 9, 2.1],
  [40, 4, 120, 26, 13, 5],
  [48, 14, 80, 27, 13, 5.3],
  [34, 20, 100, 25, 13, 5.75],
  [60, 3, 140, 30, 17, 9],
  [70, 12, 90, 31, 17, 9.4],
  [56, 24, 70, 29, 17, 9.7],
  [66, 30, 110, 30, 17, 10.2],
  [28, 30, 60, 20, 7, 3.2],
  [78, 6, 80, 33, 11, 7.4],
] as const;

const asteroids = [
  [14, 12, 0.55, 140, -30],
  [38, 8, 0.4, 170, -110],
  [6, 6, 0.35, 190, -60],
  [52, 10, 0.45, 155, -140],
  [26, 5, 0.3, 210, -20],
  [62, 7, 0.35, 180, -90],
] as const;

const rocks = [
  "M9 12L17 5L28 7L35 15L34 26L27 34L15 35L7 28L5 19Z",
  "M7 15L14 7L25 6L33 11L36 22L30 31L19 35L10 31L5 23Z",
  "M10 9L21 5L31 10L34 20L31 30L21 35L11 32L6 22Z",
];

export function HeroEmbers() {
  return (
    <>
      <div
        className="pointer-events-none absolute inset-0 -z-1 bg-white/50"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-[16%] -right-[20%] z-1 aspect-[1000/589] w-[112%] -rotate-9 max-sm:top-[13%] max-sm:-right-[26%] max-sm:w-[120%]"
        aria-hidden="true"
      >
        {shown.map(([x, y], i) => {
          const t = 2 * (5 + ((i * 7) % 11) * 0.4);
          return (
            <span
              key={i}
              className={cn(
                styles.city,
                "absolute -m-[2.5px] size-1.25 rounded-full opacity-80",
              )}
              style={
                {
                  left: `${x}%`,
                  top: `${y}%`,
                  "--t": `${t.toFixed(1)}s`,
                  "--d": `${(-((i * 7.4) % t)).toFixed(2)}s`,
                } as CSSProperties
              }
            >
              {i % 2 === 0 && <i />}
            </span>
          );
        })}
      </div>
    </>
  );
}

const cities = [
  [20.3, 10], // Seattle
  [26.7, 12.3], // Spokane
  [19.3, 16.8], // Portland
  [17.9, 22], // Eugene
  [26.8, 26.5], // Boise
  [16.6, 41], // Sacramento
  [17, 41.8], // SF
  [18.4, 48.3], // Fresno
  [20.5, 56.8], // LA
  [22.3, 59.5], // San Diego
  [19.6, 38.8], // Reno
  [25.6, 52.6], // Las Vegas
  [32.3, 38], // Salt Lake
  [29.8, 63.3], // Phoenix
  [31.3, 67.9], // Tucson
  [39.3, 59.2], // Albuquerque
  [42.7, 43.2], // Denver
  [43.2, 38.4], // Cheyenne
  [38.6, 21.6], // Billings
  [31.2, 16.3], // Missoula
  [49.8, 19], // Bismarck
  [55.6, 30.2], // Sioux Falls
  [56.9, 38.1], // Omaha
  [54.8, 50.7], // Wichita
  [54.5, 58.4], // Oklahoma City
  [55.8, 67.7], // Dallas
  [54.2, 76.5], // Austin
  [58.5, 78], // Houston
  [52.9, 79.5], // San Antonio
  [38.9, 69.7], // El Paso
  [60.6, 24.8], // Minneapolis
  [60.4, 36.6], // Des Moines
  [59.1, 45.5], // Kansas City
  [66.2, 46.2], // St Louis
  [63.3, 60.2], // Little Rock
  [67.9, 76.2], // New Orleans
  [67.3, 68.1], // Jackson
  [67, 58.2], // Memphis
  [72.2, 53.6], // Nashville
  [72.8, 62.8], // Birmingham
  [76.8, 61], // Atlanta
  [82.7, 71.3], // Jacksonville
  [84.1, 77.2], // Orlando
  [83.9, 79.3], // Tampa
  [87, 85.8], // Miami
  [82.2, 54.1], // Charlotte
  [85.6, 50.9], // Raleigh
  [86.8, 44.2], // Richmond
  [86.8, 39.3], // DC
  [89.5, 34.6], // Philadelphia
  [90.5, 31.2], // NYC
  [94, 23.5], // Boston
  [93.8, 19.1], // Portland ME
  [89.7, 18], // Burlington
  [89.9, 24.5], // Albany
  [81.6, 35.8], // Pittsburgh
  [77.1, 39], // Columbus
  [79.4, 34.7], // Cleveland
  [76.3, 30.8], // Detroit
  [72.3, 40.9], // Indianapolis
  [69.5, 34.2], // Chicago
  [68.8, 30.2], // Milwaukee
  [66.6, 30.6], // Madison
  [73.3, 46], // Louisville
  [84.7, 61.9], // Charleston
] as const;

const shown = cities.filter((_, i) => i % 2 === 0);

export function InvolvedFire() {
  return (
    <InView className={cn(styles.fire, layer)} aria-hidden="true">
      <div
        className={cn(
          styles.involvedFireGlow,
          "absolute inset-x-[-20%] -bottom-[20%] h-[95%]",
        )}
      />
      {embers.map(([x, size, duration, delay], i) => (
        <i
          key={i}
          style={
            {
              left: `${x}%`,
              "--s": `${size}px`,
              "--t": `${duration}s`,
              "--d": `${delay}s`,
              "--drift": `${(i % 2 ? -1 : 1) * (10 + (i % 5) * 6)}px`,
            } as CSSProperties
          }
        />
      ))}
    </InView>
  );
}

const embers = [
  [4, 3, 7, 0],
  [9, 4, 9, -3],
  [14, 2, 6, -1.5],
  [19, 3, 8, -5],
  [24, 5, 10, -2],
  [29, 2, 7, -6],
  [34, 3, 9, -0.5],
  [39, 4, 8, -4],
  [44, 2, 6, -2.5],
  [49, 3, 10, -7],
  [54, 4, 7, -1],
  [59, 2, 9, -5.5],
  [64, 3, 8, -3.5],
  [69, 5, 10, -8],
  [74, 2, 6, -0.8],
  [79, 3, 9, -4.5],
  [84, 4, 7, -2.2],
  [89, 2, 8, -6.5],
  [94, 3, 10, -1.8],
  [97, 2, 7, -3.8],
] as const;

type Point = readonly [number, number];

export function StepNetwork({ step }: { step: 0 | 1 | 2 }) {
  const { nodes, links, lit } = networks[step];
  return (
    <InView
      className={cn(
        styles.network,
        "pointer-events-none absolute top-7 right-7 w-[min(44%,210px)] max-lg:top-1/2 max-lg:w-37.5 max-lg:-translate-y-1/2 max-sm:w-24 max-sm:opacity-80",
      )}
      data-step={step}
      style={{ "--step": step } as CSSProperties}
      aria-hidden="true"
    >
      <svg className="block w-full overflow-visible" viewBox="0 0 160 100">
        {links.map(([a, b], i) => {
          const [x1, y1] = nodes[a];
          const [x2, y2] = nodes[b];
          return (
            <line
              key={i}
              className={styles.link}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              pathLength={1}
              style={{ "--i": i } as CSSProperties}
            />
          );
        })}
        {nodes.map(([x, y], i) => (
          <g
            key={i}
            className={i < lit ? styles.lit : styles.dim}
            style={{ "--i": i } as CSSProperties}
          >
            {i < lit && <circle className={styles.halo} cx={x} cy={y} r="9" />}
            <circle className={styles.node} cx={x} cy={y} r="3.2" />
          </g>
        ))}
      </svg>
    </InView>
  );
}

const networks: {
  nodes: Point[];
  links: [number, number][];
  lit: number;
}[] = [
  {
    nodes: [
      [48, 52],
      [96, 30],
      [118, 68],
      [140, 40],
    ],
    links: [],
    lit: 1,
  },
  {
    nodes: [
      [22, 52],
      [56, 26],
      [60, 74],
      [94, 48],
      [128, 28],
      [134, 74],
    ],
    links: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
    ],
    lit: 6,
  },
  {
    nodes: [
      [12, 40],
      [30, 72],
      [44, 20],
      [60, 50],
      [78, 82],
      [86, 26],
      [104, 58],
      [120, 14],
      [128, 84],
      [144, 44],
      [152, 74],
    ],
    links: [
      [0, 2],
      [0, 3],
      [1, 3],
      [1, 4],
      [2, 5],
      [3, 5],
      [3, 6],
      [4, 6],
      [5, 7],
      [6, 9],
      [6, 8],
      [7, 9],
      [8, 10],
      [9, 10],
    ],
    lit: 11,
  },
];

export function VisionDaybreak() {
  return (
    <InView className={cn(styles.daybreak, layer)} aria-hidden="true">
      <div
        className={cn(
          styles.rays,
          "absolute -bottom-[12%] left-1/2 aspect-square w-[min(1700px,220vw)] -translate-x-1/2 translate-y-[17%]",
        )}
      />
      <div
        className={cn(
          styles.sun,
          "absolute -bottom-[12%] left-1/2 aspect-square w-[min(1500px,170vw)] -translate-x-1/2 rounded-full",
        )}
      />
      <div
        className={cn(styles.horizon, "absolute inset-x-0 bottom-0 h-[45%]")}
      />
    </InView>
  );
}

const stats = [
  {
    value: "300M",
    text: "Jobs exposed to AI automation",
    className: "bg-accent text-foreground",
  },
  {
    value: "73%",
    text: "Of Americans favor stronger AI oversight",
    className: "bg-blue-soft text-foreground",
  },
  {
    value: "$100M",
    text: "Raised by industry lobbyists in 2026",
    className: "bg-purple text-white",
  },
];

export function StatGrid() {
  return (
    <div className="relative z-2 -mx-7 mt-16 -mb-20 grid grid-cols-3 border-t-2 border-white/35 text-base tracking-normal max-lg:grid-cols-1 max-sm:-mx-5 max-sm:mt-8 max-sm:-mb-11 sm:-mx-12 lg:-mx-20 lg:-mb-24">
      {stats.map((stat, index) => (
        <div
          className={cn(
            "relative flex min-h-56 flex-col justify-start gap-5 border-border-strong px-8 py-9 font-body max-lg:min-h-0 max-sm:items-start max-sm:gap-6 max-sm:px-5 max-sm:py-7",
            index < stats.length - 1 &&
              "border-r-2 max-lg:border-r-0 max-lg:border-b-2",
            stat.className,
          )}
          key={stat.value}
        >
          <strong className="relative w-max font-display text-7xl leading-none font-extrabold tracking-tight after:absolute after:right-0 after:-bottom-2 after:left-[4%] after:h-1.5 after:-rotate-1 after:rounded-full after:bg-inverse after:opacity-70 after:content-[''] max-sm:text-6xl xl:text-8xl">
            {stat.value}
          </strong>
          <span className="max-w-sm text-xl leading-normal font-medium tracking-normal max-sm:text-left">
            {stat.text}
          </span>
        </div>
      ))}
    </div>
  );
}

export function NtkFeature({ className }: { className?: string }) {
  return (
    <Link
      href="/no-tech-kings"
      className={cn(
        "group relative isolate flex flex-col items-center overflow-hidden border-2 border-border-strong px-6 pt-14 pb-16 text-center text-inverse-foreground max-sm:px-5 max-sm:pt-10 max-sm:pb-12",
        className,
      )}
      style={{
        background:
          "linear-gradient(in oklch to bottom, var(--color-black) 0%, var(--color-navy) 34%, color-mix(in oklch, var(--color-purple) 38%, var(--color-navy)) 58%, color-mix(in oklch, var(--color-pink) 62%, var(--color-navy)) 80%, var(--color-coral) 100%)",
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/2 -z-1 size-96 -translate-x-1/2 rounded-full opacity-80 blur-2xl transition-transform duration-1000 ease-out group-hover:-translate-y-4"
        style={{
          background:
            "radial-gradient(circle, var(--color-glow-soft) 0%, var(--color-glow) 30%, color-mix(in oklch, var(--color-coral) 50%, transparent) 55%, transparent 72%)",
        }}
      />
      <Image
        src={crown}
        alt=""
        className="h-auto w-24 drop-shadow-[0_4px_24px_color-mix(in_oklch,var(--color-yellow)_35%,transparent)] max-sm:w-20"
      />
      <p className="mt-5 text-sm font-bold tracking-widest text-yellow uppercase">
        Our campaign
      </p>
      <Heading
        as="h3"
        size="display"
        className="mt-3 text-yellow [text-shadow:0_2px_28px_color-mix(in_oklch,var(--color-black)_45%,transparent)]"
      >
        No Tech Kings.
      </Heading>
      <Text className="mt-5 max-w-lg text-balance xl:text-xl">
        We call on Gavin Newsom to stand up to Big Tech.
      </Text>
      <span className="mt-8 inline-flex items-center gap-2 border-2 border-border-strong bg-yellow px-4 py-3 text-sm font-extrabold text-foreground uppercase transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-background">
        Learn more <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}
