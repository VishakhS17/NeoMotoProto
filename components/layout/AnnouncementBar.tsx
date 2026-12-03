"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Phone, Truck } from "lucide-react";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import type { ShellData } from "@/lib/shell";
import { TechText } from "@/components/ui/Price";

/** Thin ink band above the header. Messages rotate; the free-shipping threshold follows the display currency. */
export function AnnouncementBar({ data }: { data: ShellData }) {
  const { format } = useCurrency();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const items = data.announcements;

  useEffect(() => {
    if (paused || items.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [paused, items.length]);

  const text = (s: string) => s.replace("{freeShipping}", format(data.freeShippingInr));
  const step = (d: number) => setI((n) => (n + d + items.length) % items.length);
  const cur = items[i];

  return (
    <div className="bg-ink text-white" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
      <div className="mx-auto flex h-9 max-w-[1320px] items-center gap-1 px-1 text-xs md:px-8">
        <button type="button" aria-label="Previous announcement" onClick={() => step(-1)} className="grid size-7 shrink-0 place-items-center rounded text-white/70 hover:text-white md:hidden">
          <ChevronLeft className="size-4" />
        </button>
        <div className="relative min-w-0 flex-1 text-center md:text-left" aria-live="polite">
          <span aria-hidden className="float-left mr-2 mt-[5px] hidden h-3 w-1.5 -skew-x-[12deg] bg-brand-signal align-[-1px] md:inline-block" />
          {cur.href ? (
            <Link href={cur.href} className="tech block truncate font-medium tracking-[0.04em] hover:underline"><TechText>{text(cur.text)}</TechText></Link>
          ) : (
            <span className="tech block truncate font-medium tracking-[0.04em]"><TechText>{text(cur.text)}</TechText></span>
          )}
        </div>
        <button type="button" aria-label="Next announcement" onClick={() => step(1)} className="grid size-7 shrink-0 place-items-center rounded text-white/70 hover:text-white md:hidden">
          <ChevronRight className="size-4" />
        </button>
        <div className="hidden shrink-0 items-center gap-5 text-white/80 md:flex">
          <a href={`tel:${data.store.salesPhone.replace(/\s/g, "")}`} className="nums inline-flex items-center gap-1.5 hover:text-white">
            <Phone className="size-3.5" /> Sales {data.store.salesPhone}
          </a>
          <Link href="/track" className="inline-flex items-center gap-1.5 hover:text-white">
            <Truck className="size-3.5" /> Track order
          </Link>
          <Link href="/wholesale" className="hover:text-white">Wholesale</Link>
        </div>
      </div>
    </div>
  );
}
