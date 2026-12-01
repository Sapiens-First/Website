import type { ReactNode } from "react";
import { InView } from "@/components/story/InView";
import { cn } from "@/lib/cn";
import styles from "./founder-stack.module.css";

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
