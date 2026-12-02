import type { CSSProperties } from "react";
import styles from "./hero-horizon.module.css";

const H = 560;
const SUN_X = 440;

const dome = (r: number) =>
  `M${SUN_X - r} ${H}A${r} ${r} 0 0 1 ${SUN_X + r} ${H}Z`;

export function HeroHorizon() {
  return (
    <svg
      className={styles.scene}
      viewBox="0 0 720 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <rect className={styles.sky} width="720" height={H} />
      {halos.map(([r, tone], i) => (
        <path
          key={r}
          className={styles.halo}
          d={dome(r)}
          style={{ "--tone": tone, "--i": i } as CSSProperties}
        />
      ))}
      <path className={styles.sun} d={dome(150)} />

      <rect className={styles.ground} y={H} width="720" height={900 - H} />
      <path className={styles.horizon} d={`M0 ${H}H720`} />

      {light.map(([y, w, h], i) => (
        <rect
          key={y}
          className={styles.light}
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
  [420, "color-mix(in oklch, var(--color-coral) 78%, var(--color-paper))"],
  [320, "color-mix(in oklch, var(--color-coral) 52%, var(--color-paper))"],
  [228, "var(--color-brand-peach)"],
] as const;

const light = [
  [580, 280, 12],
  [612, 236, 14],
  [652, 192, 16],
  [702, 150, 18],
  [764, 110, 20],
  [838, 72, 22],
] as const;
