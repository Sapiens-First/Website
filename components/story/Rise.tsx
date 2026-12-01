import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { InView } from "./InView";
import styles from "./rise.module.css";

export function Rise({ className, ...props }: ComponentProps<"div">) {
  return <InView className={cn(styles.rise, className)} {...props} />;
}
