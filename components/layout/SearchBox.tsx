"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { SearchItem, ShellData } from "@/lib/shell";
import { cn } from "@/lib/format";
import { Price } from "@/components/ui/Price";

function match(items: SearchItem[], q: string) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return items
    .map((it) => {
      if (!words.every((w) => it.terms.includes(w))) return null;
      const score = it.name.toLowerCase().startsWith(words[0]) ? 2 : it.name.toLowerCase().includes(words[0]) ? 1 : 0;
      return { it, score };
    })
    .filter((x): x is { it: SearchItem; score: number } => !!x)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.it);
}

/** Search with live suggestions: products (with converted prices), matching collections and popular searches. */
export function SearchBox({ data, autoFocus, onNavigate, className }: { data: ShellData; autoFocus?: boolean; onNavigate?: () => void; className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  const results = useMemo(() => match(data.search, q).slice(0, 6), [data.search, q]);
  const colls = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? data.collections.filter((c) => c.name.toLowerCase().includes(s)).slice(0, 3) : [];
  }, [data.collections, q]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    onNavigate?.();
    router.push(href);
  };
  const submit = (term = q) => term.trim() && go(`/products?q=${encodeURIComponent(term.trim())}`);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    else if (e.key === "Escape") { setOpen(false); input.current?.blur(); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && results[active]) go(`/products/${results[active].slug}`);
      else submit();
    }
  };

  const showPanel = open;
  return (
    <div ref={wrap} className={cn("relative", className)}>
      <form role="search" onSubmit={(e) => { e.preventDefault(); submit(); }} className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-ink-3" aria-hidden />
        <input
          ref={input}
          type="search"
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder="Search exhausts, suspension, intercoms…"
          aria-label="Search products"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          className="h-11 w-full rounded-md border border-line-strong bg-surface pl-10 pr-10 text-[0.9375rem] placeholder:text-ink-3 focus:border-ink focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button type="button" aria-label="Clear search" onClick={() => { setQ(""); input.current?.focus(); }} className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded text-ink-3 hover:text-ink">
            <X className="size-4" />
          </button>
        )}
      </form>

      {showPanel && (
        <div id={listId} className="absolute inset-x-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-lg border border-line bg-surface p-2 shadow-pop">
          {!q.trim() ? (
            <div className="p-2">
              <p className="eyebrow mb-2">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {data.popularSearches.map((s) => (
                  <button key={s} type="button" onClick={() => { setQ(s); submit(s); }} className="h-8 rounded-full border border-line-strong px-3 text-sm text-ink hover:border-ink">
                    {s}
                  </button>
                ))}
              </div>
              <p className="eyebrow mb-1 mt-4">Collections</p>
              <ul className="grid grid-cols-2 gap-x-2">
                {data.collections.map((c) => (
                  <li key={c.slug}>
                    <button type="button" onClick={() => go(`/collections/${c.slug}`)} className="flex w-full items-baseline justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-sunken">
                      <span className="font-medium">{c.name}</span>
                      <span className="nums text-xs text-ink-3">{c.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : results.length === 0 && colls.length === 0 ? (
            <p className="p-3 text-sm text-ink-2">
              No matches for <span className="font-semibold text-ink">“{q}”</span>. Try a bike model, a part or a brand.
            </p>
          ) : (
            <>
              {colls.length > 0 && (
                <div className="flex flex-wrap gap-2 border-b border-line p-2 pb-3">
                  {colls.map((c) => (
                    <button key={c.slug} type="button" onClick={() => go(`/collections/${c.slug}`)} className="h-8 rounded-full bg-brand-tint px-3 text-sm font-semibold text-brand-strong">
                      {c.name} <span className="nums font-normal">· {c.count}</span>
                    </button>
                  ))}
                </div>
              )}
              <ul role="listbox" aria-label="Product suggestions" className="py-1">
                {results.map((r, idx) => (
                  <li key={r.slug} role="option" aria-selected={idx === active}>
                    <Link
                      href={`/products/${r.slug}`}
                      onClick={() => { setOpen(false); onNavigate?.(); }}
                      onMouseEnter={() => setActive(idx)}
                      className={cn("flex items-center gap-3 rounded-md p-2", idx === active && "bg-sunken")}
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-md border border-line bg-surface">
                        <Image src={r.image} unoptimized={r.image.endsWith(".svg")} alt="" fill sizes="48px" className="object-contain p-1" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">{r.name}</span>
                        <span className="block truncate text-xs text-ink-3">{r.brandName} · {r.collectionName}</span>
                      </span>
                      <Price price={r.price} salePrice={r.salePrice} size="sm" showBadge={false} className="shrink-0 text-right [&>div]:justify-end [&_s]:hidden" />
                    </Link>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => submit()} className="flex w-full items-center justify-between rounded-md border-t border-line px-2 pb-1 pt-3 text-sm font-semibold text-brand hover:text-brand-strong">
                See all results for “{q}” <ArrowUpRight className="size-4" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
