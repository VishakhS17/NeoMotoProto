"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";

export type MegaMenuData = {
  collections: { slug: string; name: string; count: number; tagline: string }[];
  brands: { slug: string; name: string; count: number }[];
  featured?: { slug: string; name: string; image: string; caption: string } | null;
};

/** Desktop mega-menu: opens on hover or click, closes on Esc or outside click. */
export function MegaMenu({ label, data }: { label: string; data: MegaMenuData }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const enter = () => { if (timer.current) clearTimeout(timer.current); setOpen(true); };
  const leave = () => { timer.current = setTimeout(() => setOpen(false), 120); };

  return (
    <div ref={wrap} onMouseEnter={enter} onMouseLeave={leave} className="static">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className={cn("flex h-12 items-center gap-1 text-[0.9375rem] font-semibold transition-colors", open ? "text-brand" : "text-ink hover:text-brand")}
      >
        {label}
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      <div
        className={cn(
          "absolute inset-x-0 top-full z-50 border-t border-line bg-surface shadow-pop transition-[opacity,transform] duration-150",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        <div className="mx-auto grid max-w-[1320px] grid-cols-[1fr_220px_280px] gap-10 px-8 py-8">
          <div>
            <p className="eyebrow mb-3">Shop by collection</p>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-1">
              {data.collections.map((c) => (
                <li key={c.slug}>
                  <Link href={`/collections/${c.slug}`} onClick={() => setOpen(false)} className="group flex items-baseline justify-between gap-3 rounded-md px-2 py-2 hover:bg-sunken">
                    <span>
                      <span className="block font-semibold text-ink group-hover:text-brand">{c.name}</span>
                      <span className="block text-xs text-ink-3">{c.tagline}</span>
                    </span>
                    <span className="nums text-xs text-ink-3">{c.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-3">Brands</p>
            <ul className="space-y-1">
              {data.brands.map((b) => (
                <li key={b.slug}>
                  <Link href={`/brands/${b.slug}`} onClick={() => setOpen(false)} className="flex items-baseline justify-between rounded-md px-2 py-2 font-semibold text-ink hover:bg-sunken hover:text-brand">
                    {b.name} <span className="nums text-xs font-normal text-ink-3">{b.count}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/products" onClick={() => setOpen(false)} className="mt-2 inline-flex items-center gap-1.5 px-2 text-sm font-semibold text-brand">
                  All products <ArrowRight className="size-4" />
                </Link>
              </li>
            </ul>
          </div>
          {data.featured && (
            <Link href={`/products/${data.featured.slug}`} onClick={() => setOpen(false)} className="group clip-slash relative block overflow-hidden rounded-lg border border-line bg-surface p-4">
              <p className="eyebrow">{data.featured.caption}</p>
              <div className="relative mt-2 aspect-[4/3]">
                <Image src={data.featured.image} alt="" fill sizes="280px" className="object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105" />
              </div>
              <p className="mt-2 font-semibold leading-snug text-ink group-hover:text-brand">{data.featured.name}</p>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
