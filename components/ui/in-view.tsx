"use client";

import { useEffect, useRef, type ComponentProps } from "react";

export function InView(props: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce || !("IntersectionObserver" in window)) {
      el.setAttribute("data-in", "");
      return;
    }
    el.setAttribute("data-wait", "");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        el.toggleAttribute("data-paused", !entry.isIntersecting);
        if (entry.intersectionRatio >= 0.25) el.setAttribute("data-in", "");
      },
      { threshold: [0, 0.25] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref} {...props} />;
}
