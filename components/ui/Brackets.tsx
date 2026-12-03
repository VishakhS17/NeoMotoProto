import { cn } from "@/lib/format";

/**
 * HUD corner brackets: four 14px L-corners (2px, brand-signal) like a camera viewfinder.
 * "always" shows them; "hover" slides them in from 6px outside when the nearest `.group` is
 * hovered or focused. Used only on the product gallery image, the hero product image and
 * product cards (hover). Decorative, so hidden from assistive tech.
 */
export function Brackets({ mode = "always", inset = 8, className }: { mode?: "always" | "hover"; inset?: number; className?: string }) {
  return (
    <span
      aria-hidden
      data-mode={mode}
      className={cn("hud-brackets pointer-events-none absolute inset-0", className)}
      style={{ ["--b-inset" as string]: `${inset}px` }}
    >
      <i /><i /><i /><i />
    </span>
  );
}
