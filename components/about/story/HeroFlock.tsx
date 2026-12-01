import { InView } from "@/components/story/InView";
import type { CSSProperties } from "react";
import { Bird } from "@/components/ui/Doodles";
import styles from "./hero-flock.module.css";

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
