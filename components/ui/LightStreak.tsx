"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/format";

/** One 1px orange light streak that sweeps across its parent once, when it first enters view. Hidden under reduced motion. */
export function LightStreak({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.run = "1";
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el.parentElement ?? el);
    return () => io.disconnect();
  }, []);
  return <span ref={ref} aria-hidden className={cn("hud-streak", className)} />;
}
