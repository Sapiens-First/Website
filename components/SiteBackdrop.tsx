"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import styles from "./site-backdrop.module.css";

export default function SiteBackdrop() {
  const path = usePathname();
  const skip =
    path === "/no-tech-kings" ||
    path.startsWith("/no-tech-kings/") ||
    path.startsWith("/preview");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (skip || !el) return;
    const html = document.documentElement;
    html.setAttribute("data-site-bg", "");
    const clear = () => html.removeAttribute("data-site-bg");
    if (CSS.supports("animation-timeline: scroll()")) return clear;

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
      clear();
    };
  }, [skip]);

  if (skip) return null;
  return (
    <div ref={ref} className={styles.backdrop} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
