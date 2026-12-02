import { cn } from "@/lib/format";

/**
 * Neomoto logo, redrawn for light backgrounds: the "Neo" and N-mark are in ink instead of
 * white, and "moto" plus the slash stay in Neomoto orange. This is a placeholder until the client
 * supplies the vector master (see HUMAN_TASKS.md). The original raster is in reference/neomoto/.
 */
export function Logo({ className, showMark = true }: { className?: string; showMark?: boolean }) {
  return (
    <span className={cn("inline-flex items-end gap-1.5 leading-none", className)} role="img" aria-label="Neomoto">
      {showMark && (
        <svg viewBox="0 0 56 44" className="h-[1.15em] w-auto shrink-0" aria-hidden>
          <path d="M1 44 L17 2 H30 L41 27 L35 41 L24 15 L14 44 Z" fill="currentColor" className="text-ink" />
          <path d="M39 9 L55 44 H42 L33 24 Z" fill="var(--color-brand-signal)" />
        </svg>
      )}
      <span className="inline-block -skew-x-[10deg] font-display text-[1em] font-extrabold tracking-[-0.02em]" aria-hidden>
        <span className="text-ink">Neo</span>
        <span className="text-brand-signal">moto</span>
      </span>
    </span>
  );
}
