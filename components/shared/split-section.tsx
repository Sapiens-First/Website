import type { ComponentProps, CSSProperties } from "react";
import { Bird, Doodle } from "@/components/shared/doodles";
import { cn } from "@/lib/cn";
import { Heading } from "@/components/shared/heading";
import { Section } from "@/components/shared/section";
import styles from "./split-section.module.css";
import { Text } from "@/components/shared/text";

export function SplitHero({
  className = "",
  ...props
}: ComponentProps<"section">) {
  return (
    <Section
      tone="clear"
      spacing="none"
      className={cn(
        "grid min-h-screen grid-cols-1 border-b-2 max-sm:min-h-0 lg:grid-cols-2",
        className,
      )}
      {...props}
    />
  );
}

export function HeroCopy({
  circle = true,
  className = "",
  ...props
}: ComponentProps<"div"> & { circle?: boolean }) {
  return (
    <div
      className={cn(
        "relative flex flex-col justify-center overflow-hidden px-7 py-20 max-sm:px-5 max-sm:pt-14 max-sm:pb-12 sm:px-12 sm:max-md:px-8 sm:max-md:py-16 lg:px-20 lg:py-24",
        circle &&
          "before:absolute before:top-[31%] before:-right-28 before:size-48 before:rounded-full before:border-2 before:border-dashed before:border-border-strong before:opacity-20 before:content-['']",
        className,
      )}
      {...props}
    />
  );
}

export function HeroLede({ className = "", ...props }: ComponentProps<"p">) {
  return (
    <Text
      size="lg"
      className={cn(
        "relative z-2 mt-7.5 mb-6.5 max-w-md font-bold max-sm:max-w-none max-sm:text-base",
        className,
      )}
      {...props}
    />
  );
}

export function HeroArt({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden border-border-strong bg-primary max-lg:min-h-105 max-lg:border-t-2 max-sm:min-h-80 lg:border-l-2",
        className,
      )}
      {...props}
    />
  );
}

export function HeroCollage({
  posters,
  children,
}: {
  posters?: [React.ReactNode, React.ReactNode];
  children?: React.ReactNode;
}) {
  const poster =
    "absolute z-2 -rotate-5 border-2 border-border-strong px-4 py-3 text-[clamp(0.95rem,1.7vw,1.4rem)] leading-none font-extrabold uppercase max-sm:px-3 max-sm:py-2 max-sm:text-sm";
  return (
    <HeroArt className="bg-peach">
      <HeroHorizon />
      {posters && (
        <>
          <div
            className={cn(
              poster,
              "right-[6%] bottom-[8%] bg-inverse text-white",
            )}
          >
            {posters[0]}
          </div>
          <div
            className={cn(
              poster,
              "top-[34%] left-[7%] rotate-4 bg-background max-sm:left-[5%]",
            )}
          >
            {posters[1]}
          </div>
        </>
      )}
      <Doodle className="top-[8%] left-[10%] z-2 -rotate-6">
        <Bird />
      </Doodle>
      <Doodle className="top-[16%] left-[20%] z-2 scale-70 rotate-4">
        <Bird />
      </Doodle>
      {children}
    </HeroArt>
  );
}

const focusNumberColors = ["text-emphasis", "text-blue-dark", "text-purple"];

export function FocusList({
  items,
}: {
  items: { title: React.ReactNode; text?: React.ReactNode }[];
}) {
  return (
    <div className="border-t-2 border-border-strong">
      {items.map((item, index) => (
        <div
          className="flex items-start gap-4 border-b border-border py-6 max-sm:gap-3"
          key={index}
        >
          <span
            className={cn(
              "w-8 shrink-0 text-xs font-extrabold",
              focusNumberColors[index % focusNumberColors.length],
            )}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            <Heading as="h3" size="title">
              {item.title}
            </Heading>
            {item.text && (
              <Text size="base" className="mt-2">
                {item.text}
              </Text>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageHero({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "relative flex flex-col justify-center overflow-hidden border-b-2 border-border-strong bg-background px-0 py-40 max-md:pt-28 max-md:pb-20",
        className,
      )}
      {...props}
    />
  );
}

export function PageTitle({ className = "", ...props }: ComponentProps<"h1">) {
  return (
    <Heading
      as="h1"
      size="display"
      className={cn(
        "relative z-2 text-left sm:max-w-md lg:max-w-xl",
        className,
      )}
      {...props}
    />
  );
}

const H = 560;

const SUN_X = 440;

const dome = (r: number) =>
  `M${SUN_X - r} ${H}A${r} ${r} 0 0 1 ${SUN_X + r} ${H}Z`;

function HeroHorizon() {
  return (
    <svg
      className="absolute inset-0 size-full"
      stroke="var(--color-foreground)"
      viewBox="0 0 720 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <rect width="720" height={H} fill="var(--color-coral)" stroke="none" />
      {halos.map(([r, tone], i) => (
        <path
          key={r}
          className={styles.halo}
          d={dome(r)}
          stroke="none"
          style={{ fill: tone, "--i": i } as CSSProperties}
        />
      ))}
      <path
        className={styles.sun}
        d={dome(150)}
        fill="var(--color-yellow)"
        strokeWidth="2.5"
      />
      <rect
        y={H}
        width="720"
        height={900 - H}
        fill="var(--color-background)"
        stroke="none"
      />
      <path d={`M0 ${H}H720`} fill="none" strokeWidth="2.5" />

      {light.map(([y, w, h], i) => (
        <rect
          key={y}
          className={styles.light}
          fill="var(--color-yellow)"
          strokeWidth="2"
          x={SUN_X - w / 2}
          y={y}
          width={w}
          height={h}
          rx={h / 2}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
    </svg>
  );
}

const halos = [
  [420, "color-mix(in oklch, var(--color-coral) 78%, var(--color-background))"],
  [320, "color-mix(in oklch, var(--color-coral) 52%, var(--color-background))"],
  [228, "var(--color-peach)"],
] as const;

const light = [
  [580, 280, 12],
  [612, 236, 14],
  [652, 192, 16],
  [702, 150, 18],
  [764, 110, 20],
  [838, 72, 22],
] as const;
