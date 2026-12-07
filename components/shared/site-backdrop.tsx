"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import styles from "./site-backdrop.module.css";

export function SiteBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (CSS.supports("animation-timeline: scroll()")) return;
    const html = document.documentElement;

    let frame = 0;
    const update = () => {
      frame = 0;
      const max = Math.max(1, html.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      el.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        styles.backdrop,
        "pointer-events-none fixed inset-0 -z-1 overflow-hidden bg-background",
      )}
      aria-hidden="true"
    >
      <i />
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
