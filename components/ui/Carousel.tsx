"use client";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";

/** Scroll-snap carousel. Optional trailing "See all N" card. */
export function Carousel({
  children,
  seeAll,
  itemClassName = "w-[46%] sm:w-[31%] lg:w-[23%] xl:w-[18.6%]",
  label,
}: {
  children: React.ReactNode[];
  seeAll?: { href: string; count: number; label?: string };
  itemClassName?: string;
  label: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={track} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-3 pt-1 -mt-1 -mb-2 md:mx-0 md:gap-5 md:scroll-px-0 md:px-0">
        {children.map((child, i) => (
          <div key={i} className={cn("flex shrink-0 snap-start [&>*]:w-full", itemClassName)}>{child}</div>
        ))}
        {seeAll && (
          <div className={cn("shrink-0 snap-start", itemClassName)}>
            <Link
              href={seeAll.href}
              className="group flex h-full min-h-60 flex-col justify-between rounded-lg border border-dashed border-line-strong bg-sunken p-5 transition-colors hover:border-brand hover:bg-brand-tint"
            >
              <span className="eyebrow">{seeAll.label ?? "Keep browsing"}</span>
              <span>
                <span className="nums block font-display text-3xl font-bold text-ink">See all {seeAll.count}</span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                  View collection <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-[34%] hidden justify-between md:flex [&>button]:-mx-4 [&>button]:size-10 [&>button]:shadow-pop">
        <button type="button" aria-label="Previous" onClick={() => scroll(-1)} className="pointer-events-auto grid size-9 place-items-center rounded-full border border-line-strong bg-surface text-ink hover:border-ink">
          <ChevronLeft className="size-4" />
        </button>
        <button type="button" aria-label="Next" onClick={() => scroll(1)} className="pointer-events-auto grid size-9 place-items-center rounded-full border border-line-strong bg-surface text-ink hover:border-ink">
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
