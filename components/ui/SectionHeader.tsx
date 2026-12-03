import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";

/** Left-aligned section header with the orange slash motif and an optional right-aligned "See all N" link. */
export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  href,
  count,
  linkLabel,
  className,
}: {
  /** HUD section index (1 renders "01"), shown in Orbitron before the eyebrow. */
  index?: number;
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  count?: number;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-5 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4 md:mb-7", className)}>
      <div className="min-w-0">
        {(eyebrow || index != null) && (
          <p className="eyebrow mb-2">
            {index != null && <span className="text-ink-2" data-testid="section-index">{String(index).padStart(2, "0")} <span className="text-brand-signal" aria-hidden>{"//"}</span> </span>}
            {eyebrow}
          </p>
        )}
        <h2 className="display flex items-center gap-3 text-[1.5rem] text-ink md:text-[1.9rem]">
          <span aria-hidden className="inline-flex shrink-0 items-stretch gap-[3px] self-stretch py-0.5">
            <span className="inline-block min-h-7 w-2.5 -skew-x-[12deg] rounded-[1px] bg-brand-signal md:min-h-9" />
            <span className="inline-block w-[3px] -skew-x-[12deg] bg-brand-signal/70" />
          </span>
          {title}
        </h2>
        {description && <p className="mt-2 max-w-2xl text-ink-2">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-strong">
          {linkLabel ?? (count != null ? `See all ${count}` : "See all")}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
