import { InView } from "@/components/story/InView";
import styles from "./vision-daybreak.module.css";

export function VisionDaybreak() {
  return (
    <InView className={styles.daybreak} aria-hidden="true">
      <div className={styles.rays} />
      <div className={styles.sun} />
      <div className={styles.horizon} />
    </InView>
  );
}
