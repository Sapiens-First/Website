"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./ntk.module.css";

const FIRST_LIGHT = 0.22;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function NtkStage({
  className,
  children,
  firstLightId = "demand",
  sunUpId = "involved",
}: {
  className?: string;
  children: ReactNode;
  firstLightId?: string;
  sunUpId?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const demand = document.getElementById(firstLightId);
    const signup = document.getElementById(sunUpId);
    if (!root || !demand || !signup) return;
    const targets = root.querySelectorAll<HTMLElement>("[data-rise]");

    let firstLight = 1;
    let sunUp = 2;
    const measure = () => {
      const vh = window.innerHeight;
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const at = (el: HTMLElement) =>
        el.getBoundingClientRect().top + y - vh * 0.15;
      sunUp = Math.max(1, Math.min(at(signup), maxScroll));
      firstLight = Math.max(1, Math.min(at(demand), sunUp - 1));
    };

    let frame = 0;
    let last = "";
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const rise =
        y <= firstLight
          ? FIRST_LIGHT * (y / firstLight) ** 2
          : FIRST_LIGHT +
            (1 - FIRST_LIGHT) *
              smooth(Math.min(1, (y - firstLight) / (sunUp - firstLight)));
      const value = rise.toFixed(3);
      if (value === last) return;
      last = value;
      targets.forEach((el) => el.style.setProperty("--rise", value));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLayout = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    const layout = new ResizeObserver(onLayout);
    layout.observe(root);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLayout);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      layout.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayout);
    };
  }, [firstLightId, sunUpId]);

  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.setAttribute("data-reveal", "");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-in", "");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    root
      .querySelectorAll<HTMLElement>("[data-inview]")
      .forEach((block) => io.observe(block));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`${styles.page} ${className ?? ""}`}>
      {children}
    </div>
  );
}
