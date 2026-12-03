"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";

const REVEAL_KEY = "nm-hero-reveal";
const REVEAL_STYLE = "nm-hero-reveal-style";

/*
 * Runs while the HTML is parsed, before first paint, so letters never flash visible and then
 * vanish. It hides the letters only when motion is allowed and the reveal has not played this
 * session, and it gives up after 3 s, so a page without JavaScript still shows the headline.
 */
const ARM = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("${REVEAL_KEY}"))return;var s=document.createElement("style");s.id="${REVEAL_STYLE}";s.textContent=".hud-letters:not([data-run]) .hud-ch{opacity:0;transform:translateY(12px)}";document.head.appendChild(s);setTimeout(function(){s.remove()},3000)}catch(e){}})();`;

/**
 * Hero H1 with a one-shot letter-by-letter reveal (25 ms stagger, once per session).
 * Screen readers get the whole headline from aria-label; the letters are aria-hidden.
 */
export function HeroHeadline({ lines, className }: { lines: { text: string; className?: string }[]; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    const armed = document.getElementById(REVEAL_STYLE);
    if (!el || !armed) return;
    el.dataset.run = "1";
    try { sessionStorage.setItem(REVEAL_KEY, "1"); } catch {}
    const count = el.querySelectorAll(".hud-ch").length;
    const t = window.setTimeout(() => armed.remove(), count * 25 + 600);
    return () => window.clearTimeout(t);
  }, []);

  let i = 0;
  return (
    <>
      <h1 ref={ref} aria-label={lines.map((l) => l.text).join(" ")} className={cn("hud-letters", className)}>
        <span aria-hidden>
          {lines.map((line) => (
            <span key={line.text} className={cn("block", line.className)}>
              {line.text.split(" ").map((word, w, words) => (
                <span key={w}>
                  <span className="inline-block whitespace-nowrap">
                    {Array.from(word).map((ch) => <span key={i} className="hud-ch" style={{ ["--i" as string]: i++ }}>{ch}</span>)}
                  </span>
                  {w < words.length - 1 && " "}
                </span>
              ))}
            </span>
          ))}
        </span>
      </h1>
      {/* A string, not a <script> element: the browser runs it while parsing server HTML; React
          never renders a script tag, and on client navigation it simply does not run (no reveal). */}
      <span hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `<script>${ARM}</script>` }} />
    </>
  );
}

/** Counts a stat up from 0 once when it scrolls into view. Server HTML and reduced motion show the final value. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const target = parseFloat(value);
  const decimals = (value.split(".")[1] ?? "").length;
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || Number.isNaN(target) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen at load: leave the final number rather than flashing back to 0.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    let raf = 0;
    const zero = (0).toFixed(decimals);
    const start = () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / 1200);
        const eased = 1 - Math.pow(1 - k, 3);
        setShown((target * eased).toFixed(decimals));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
    }, { threshold: 0.6 });
    // Reset to 0 only once we know it will animate, in the same frame the observer is attached.
    raf = requestAnimationFrame(() => { setShown(zero); io.observe(el); });
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target, decimals]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      <span aria-hidden>{shown}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
