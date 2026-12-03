import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";

/** Left-aligned section header with the orange slash motif and an optional right-aligned "See all N" link. */
export function SectionHeader({
  eyebrow,
  title,
  description,
  href,
  count,
  linkLabel,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  count?: number;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-5 flex items-end justify-between gap-4 md:mb-7", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h2 className="display flex items-center gap-3 text-[1.25rem] text-ink sm:text-[1.5rem] md:text-[1.9rem]">
          <span aria-hidden className="inline-block h-6 w-2.5 -skew-x-[12deg] rounded-[1px] bg-brand-signal md:h-7" />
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
