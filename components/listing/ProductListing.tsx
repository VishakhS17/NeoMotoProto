"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SearchX, SlidersHorizontal } from "lucide-react";
import type { ListingItem } from "@/lib/cards";
import {
  DISCOUNTS,
  EMPTY,
  PRICE_BUCKETS,
  SORTS,
  activeCount,
  applyFilters,
  facetCounts,
  toQuery,
  type Filters,
  type SortKey,
} from "@/lib/listing";
import { cn } from "@/lib/format";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { ShopProductCard } from "@/components/shop/ShopProductCard";
import { Chip } from "@/components/ui/Chip";
import { Drawer } from "@/components/ui/Drawer";
import { Button, buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

const PAGE = 12;

type Option = { slug: string; name: string };

export type ListingProps = {
  items: ListingItem[];
  initial: Filters;
  collections: Option[];
  brands: Option[];
  curated: Option[];
  /** On a collection or brand landing page that facet is fixed and hidden. */
  locked?: { cat?: string; brand?: string };
  popularSearches?: string[];
};

export function ProductListing({ items, initial, collections, brands, curated, locked = {}, popularSearches = [] }: ListingProps) {
  const [f, setF] = useState<Filters>(() => ({
    ...initial,
    cat: locked.cat ? [locked.cat] : initial.cat,
    brand: locked.brand ? [locked.brand] : initial.brand,
  }));
  const [shown, setShown] = useState(PAGE);
  const [drawer, setDrawer] = useState(false);

  const results = useMemo(() => applyFilters(items, f), [items, f]);
  const counts = useMemo(() => facetCounts(items, f), [items, f]);
  const nActive = activeCount(f, locked);

  // Keep the address bar in step so filtered views can be shared and survive a reload.
  const qs = toQuery(f, locked);
  useEffect(() => {
    const url = window.location.pathname + qs;
    if (url !== window.location.pathname + window.location.search) window.history.replaceState(window.history.state, "", url);
  }, [qs]);

  const update = (patch: Partial<Filters>) => {
    setF((prev) => ({ ...prev, ...patch }));
    setShown(PAGE);
  };
  const toggle = (key: "cat" | "brand" | "set", v: string) =>
    update({ [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] } as Partial<Filters>);
  const clearAll = () =>
    update({ ...EMPTY, q: f.q, sort: f.sort, cat: locked.cat ? [locked.cat] : [], brand: locked.brand ? [locked.brand] : [] });

  const panel = (
    <FilterPanel f={f} counts={counts} collections={collections} brands={brands} curated={curated} locked={locked} toggle={toggle} update={update} />
  );

  return (
    <div className="lg:grid lg:grid-cols-[248px_1fr] lg:gap-8">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="pb-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Filters</h2>
            {nActive > 0 && (
              <button type="button" onClick={clearAll} className="text-sm font-semibold text-brand hover:underline">
                Clear all
              </button>
            )}
          </div>
          {panel}
        </div>
      </aside>

      <div className="min-w-0">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <p className="nums text-sm text-ink-2" aria-live="polite">
            <span className="font-semibold text-ink">{results.length}</span> {results.length === 1 ? "product" : "products"}
            {f.q && <> for “<span className="font-semibold text-ink">{f.q}</span>”</>}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              className={cn(buttonClass("secondary", "sm"), "lg:hidden")}
              aria-label={`Filters${nActive ? `, ${nActive} active` : ""}`}
            >
              <SlidersHorizontal className="size-4" /> Filters
              {nActive > 0 && <span className="nums grid size-5 place-items-center rounded-full bg-brand text-[0.6875rem] text-white">{nActive}</span>}
            </button>
            <label className="flex items-center gap-2 text-sm text-ink-2">
              <span className="hidden sm:inline">Sort by</span>
              <select
                value={f.sort}
                onChange={(e) => update({ sort: e.target.value as SortKey })}
                aria-label="Sort products"
                className="h-9 rounded-md border border-line-strong bg-surface px-2.5 pr-8 text-sm font-semibold text-ink"
              >
                {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </label>
          </div>
        </div>

        {/* Active filter chips */}
        {nActive > 0 && (
          <ActiveChips f={f} collections={collections} brands={brands} curated={curated} locked={locked} toggle={toggle} update={update} clearAll={clearAll} />
        )}

        {/* Grid */}
        {results.length ? (
          <>
            <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
              {results.slice(0, shown).map((p, i) => (
                <li key={p.slug} className="flex [&>*]:w-full">
                  <ShopProductCard product={p} priority={i < 4} />
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col items-center gap-3">
              <p className="nums text-sm text-ink-3">Showing {Math.min(shown, results.length)} of {results.length}</p>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-sunken" aria-hidden>
                <div className="h-full -skew-x-[12deg] bg-brand-signal transition-[width]" style={{ width: `${(Math.min(shown, results.length) / results.length) * 100}%` }} />
              </div>
              {shown < results.length && (
                <Button variant="secondary" onClick={() => setShown((s) => s + PAGE)}>
                  Load {Math.min(PAGE, results.length - shown)} more
                </Button>
              )}
            </div>
          </>
        ) : (
          <EmptyState
            className="mt-6"
            icon={<SearchX />}
            title={f.q ? `No parts match “${f.q}”` : "No parts match these filters"}
            body={
              f.q
                ? "Check the spelling, try a shorter word like “exhaust” or a bike model, or ask us on WhatsApp. We stock more than we list."
                : "Try removing a filter or widening the price range."
            }
            action={
              <div className="flex flex-col items-center gap-4">
                <div className="flex flex-wrap justify-center gap-2">
                  {nActive > 0 && <Button onClick={clearAll}>Clear filters</Button>}
                  {f.q && <Link href="/products" className={buttonClass(nActive ? "secondary" : "primary", "md")}>Browse all parts</Link>}
                </div>
                {f.q && popularSearches.length > 0 && (
                  <div className="text-sm">
                    <p className="text-ink-3">Popular searches</p>
                    <div className="mt-2 flex flex-wrap justify-center gap-2">
                      {popularSearches.map((s) => (
                        <Link key={s} href={`/products?q=${encodeURIComponent(s)}`} className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-ink hover:border-ink">
                          {s}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            }
          />
        )}
      </div>

      {/* Mobile filter drawer */}
      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        side="left"
        title={`Filters${nActive ? ` (${nActive})` : ""}`}
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={clearAll} disabled={!nActive}>Clear all</Button>
            <Button className="flex-[1.4]" onClick={() => setDrawer(false)}>
              Show {results.length} {results.length === 1 ? "result" : "results"}
            </Button>
          </div>
        }
      >
        <div className="px-4 pb-4">{panel}</div>
      </Drawer>
    </div>
  );
}

type Counts = ReturnType<typeof facetCounts>;

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className="group border-b border-line py-3 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-[0.9375rem] font-semibold text-ink">
        {title}
        <span aria-hidden className="text-ink-3 transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="mt-2 space-y-0.5">{children}</div>
    </details>
  );
}

function Check({ checked, onChange, label, count, type = "checkbox", name }: { checked: boolean; onChange: () => void; label: string; count: number; type?: "checkbox" | "radio"; name?: string }) {
  const dim = count === 0 && !checked;
  return (
    <label className={cn("flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 text-sm hover:bg-sunken", dim && "text-ink-3")}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="size-4 shrink-0 accent-[var(--color-brand)]" />
      <span className="flex-1">{label}</span>
      <span className="nums text-xs text-ink-3">{count}</span>
    </label>
  );
}

function FilterPanel({
  f,
  counts,
  collections,
  brands,
  curated,
  locked,
  toggle,
  update,
}: {
  f: Filters;
  counts: Counts;
  collections: Option[];
  brands: Option[];
  curated: Option[];
  locked: { cat?: string; brand?: string };
  toggle: (key: "cat" | "brand" | "set", v: string) => void;
  update: (p: Partial<Filters>) => void;
}) {
  const { currency, format } = useCurrency();
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const toInr = (v: string) => {
    const n = Number(v.replace(/[^\d.]/g, ""));
    return Number.isFinite(n) && n > 0 ? Math.round(n / currency.ratePerInr) : null;
  };
  const bucket = PRICE_BUCKETS.find((b) => b.min === f.min && b.max === f.max);
  const custom = (f.min != null || f.max != null) && !bucket;

  return (
    <div>
      <Group title="Availability">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-1.5 py-1.5 text-sm hover:bg-sunken">
          <span>In stock only</span>
          <span className="flex items-center gap-2">
            <span className="nums text-xs text-ink-3">{counts.stock()}</span>
            <input type="checkbox" role="switch" checked={f.stock} onChange={() => update({ stock: !f.stock })} className="peer sr-only" />
            <span aria-hidden className={cn("relative h-5 w-9 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-brand-signal", f.stock ? "bg-brand" : "bg-line-strong")}>
              <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow transition-[left]", f.stock ? "left-[18px]" : "left-0.5")} />
            </span>
          </span>
        </label>
      </Group>

      {!locked.cat && (
        <Group title="Category">
          {collections.map((c) => (
            <Check key={c.slug} checked={f.cat.includes(c.slug)} onChange={() => toggle("cat", c.slug)} label={c.name} count={counts.cat(c.slug)} />
          ))}
        </Group>
      )}

      {!locked.brand && (
        <Group title="Brand">
          {brands.map((b) => (
            <Check key={b.slug} checked={f.brand.includes(b.slug)} onChange={() => toggle("brand", b.slug)} label={b.name} count={counts.brand(b.slug)} />
          ))}
        </Group>
      )}

      <Group title="Collection">
        {curated.map((c) => (
          <Check key={c.slug} checked={f.set.includes(c.slug)} onChange={() => toggle("set", c.slug)} label={c.name} count={counts.set(c.slug)} />
        ))}
      </Group>

      <Group title="Price">
        {PRICE_BUCKETS.map((b) => (
          <Check
            key={b.id}
            type="radio"
            name="price"
            checked={bucket?.id === b.id}
            onChange={() => update({ min: b.min, max: b.max })}
            label={b.min == null ? `Under ${format(b.max! + 1)}` : b.max == null ? `Over ${format(b.min)}` : `${format(b.min)} – ${format(b.max)}`}
            count={counts.price(b.min, b.max)}
          />
        ))}
        <form
          className="mt-2 flex items-end gap-2 px-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            let lo = toInr(min), hi = toInr(max);
            if (lo != null && hi != null && lo > hi) [lo, hi] = [hi, lo];
            update({ min: lo, max: hi });
          }}
        >
          <label className="min-w-0 flex-1 text-xs text-ink-3">
            Min ({currency.symbol})
            <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} placeholder="0" className="nums mt-1 h-9 w-full rounded-md border border-line-strong bg-surface px-2 text-sm text-ink" />
          </label>
          <label className="min-w-0 flex-1 text-xs text-ink-3">
            Max ({currency.symbol})
            <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Any" className="nums mt-1 h-9 w-full rounded-md border border-line-strong bg-surface px-2 text-sm text-ink" />
          </label>
          <button type="submit" className={buttonClass("secondary", "sm", "shrink-0")}>Go</button>
        </form>
        {custom && <p className="nums mt-2 px-1.5 text-xs text-ink-2">Custom: {f.min != null ? format(f.min) : "any"} – {f.max != null ? format(f.max) : "any"}</p>}
      </Group>

      <Group title="Discount">
        {DISCOUNTS.map((d) => (
          <Check key={d} type="radio" name="off" checked={f.off === d} onChange={() => update({ off: f.off === d ? 0 : d })} label={`${d}% off or more`} count={counts.off(d)} />
        ))}
        {f.off > 0 && (
          <button type="button" onClick={() => update({ off: 0 })} className="px-1.5 pt-1 text-xs font-semibold text-brand hover:underline">Any discount</button>
        )}
      </Group>
    </div>
  );
}

function ActiveChips({
  f,
  collections,
  brands,
  curated,
  locked,
  toggle,
  update,
  clearAll,
}: {
  f: Filters;
  collections: Option[];
  brands: Option[];
  curated: Option[];
  locked: { cat?: string; brand?: string };
  toggle: (key: "cat" | "brand" | "set", v: string) => void;
  update: (p: Partial<Filters>) => void;
  clearAll: () => void;
}) {
  const { format } = useCurrency();
  const name = (list: Option[], s: string) => list.find((x) => x.slug === s)?.name ?? s;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters">
      {f.stock && <Chip selected onRemove={() => update({ stock: false })}>In stock</Chip>}
      {f.cat.filter((c) => c !== locked.cat).map((c) => <Chip key={c} selected onRemove={() => toggle("cat", c)}>{name(collections, c)}</Chip>)}
      {f.brand.filter((b) => b !== locked.brand).map((b) => <Chip key={b} selected onRemove={() => toggle("brand", b)}>{name(brands, b)}</Chip>)}
      {f.set.map((s) => <Chip key={s} selected onRemove={() => toggle("set", s)}>{name(curated, s)}</Chip>)}
      {(f.min != null || f.max != null) && (
        <Chip selected onRemove={() => update({ min: null, max: null })}>
          <span className="nums">{f.min != null ? format(f.min) : "Any"} – {f.max != null ? format(f.max) : "any"}</span>
        </Chip>
      )}
      {f.off > 0 && <Chip selected onRemove={() => update({ off: 0 })}>{f.off}%+ off</Chip>}
      <button type="button" onClick={clearAll} className="ml-1 text-sm font-semibold text-brand hover:underline">Clear all</button>
    </div>
  );
}
