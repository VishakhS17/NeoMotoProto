"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, ExternalLink, Minus, Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/format";
import { AdminHeader, Card, DemoNote, Stat, field, inr, tbl } from "./ui";

export type AdminProduct = {
  slug: string;
  name: string;
  brand: string;
  collection: string;
  image: string;
  price: number;
  salePrice: number | null;
  stock: number;
  variants: { id: string; label: string; stock: number }[];
  hsn: string;
  gstRate: number;
  wholesale: boolean;
  placeholder: boolean;
  reviews: number;
  rating: number | null;
  weightGrams: number;
};

const stockTone = (n: number) => (n <= 0 ? "stock-out" : n <= 3 ? "stock-low" : "stock-in") as "stock-out" | "stock-low" | "stock-in";

/** M1 products table with search, collection and status filters. */
export function ProductsAdmin({ products, collections }: { products: AdminProduct[]; collections: { slug: string; name: string }[] }) {
  const [q, setQ] = useState("");
  const [col, setCol] = useState("all");
  const [status, setStatus] = useState("all");
  const shown = products.filter(
    (p) =>
      (!q || `${p.name} ${p.brand} ${p.slug}`.toLowerCase().includes(q.toLowerCase())) &&
      (col === "all" || p.collection === col) &&
      (status === "all" || (status === "sale" && p.salePrice) || (status === "placeholder" && p.placeholder) || (status === "trade" && p.wholesale) || (status === "low" && p.stock <= 3)),
  );
  return (
    <div>
      <AdminHeader
        eyebrow="Catalogue"
        title="Products"
        description={`${products.length} products across ${collections.length} collections. Placeholder products stand in until Neomoto sends real ones.`}
        actions={
          <>
            <Link href="/admin/import" className="inline-flex h-9 items-center rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold hover:bg-sunken">Import CSV</Link>
            <Button size="sm">Add product</Button>
          </>
        }
      />
      <Card bodyClass="p-0">
        <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, brand, slug" aria-label="Search products" className={cn(field, "w-64")} />
          <select value={col} onChange={(e) => setCol(e.target.value)} aria-label="Collection" className={cn(field, "w-48")}>
            <option value="all">All collections</option>
            {collections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className={cn(field, "w-44")}>
            <option value="all">Any status</option><option value="sale">On sale</option><option value="low">Low or sold out</option><option value="trade">In trade programme</option><option value="placeholder">Placeholder</option>
          </select>
          <span className="nums ml-auto self-center text-sm text-ink-3">{shown.length} shown</span>
        </div>
        <div className={tbl.wrap}>
          <table className={tbl.table} data-testid="admin-products">
            <thead className={tbl.thead}>
              <tr><th className={tbl.th}>Product</th><th className={tbl.th}>Collection</th><th className={`${tbl.th} text-right`}>Price</th><th className={`${tbl.th} text-right`}>Stock</th><th className={tbl.th}>Tax</th><th className={tbl.th}>Reviews</th><th className={tbl.th}>Tags</th><th className={tbl.th}><span className="sr-only">Open</span></th></tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.slug} className={tbl.tr}>
                  <td className={tbl.td}>
                    <span className="flex items-center gap-3">
                      <span className="relative size-10 shrink-0 rounded border border-line bg-surface"><Image src={p.image} unoptimized={p.image.endsWith(".svg")} alt="" fill sizes="40px" className="object-contain p-0.5" /></span>
                      <span className="min-w-0"><span className="line-clamp-1 font-semibold">{p.name}</span><span className="text-xs text-ink-3">{p.brand}{p.variants.length ? ` · ${p.variants.length} variants` : ""}</span></span>
                    </span>
                  </td>
                  <td className={`${tbl.td} text-ink-2`}>{p.collection}</td>
                  <td className={`${tbl.td} text-right`}>{p.salePrice ? <><b>{inr(p.salePrice)}</b><span className="block text-xs text-ink-3 line-through">{inr(p.price)}</span></> : <b>{inr(p.price)}</b>}</td>
                  <td className={`${tbl.td} text-right`}><Badge tone={stockTone(p.stock)}>{p.stock <= 0 ? "Sold out" : p.stock}</Badge></td>
                  <td className={`${tbl.td} text-ink-2`}>HSN {p.hsn} · {p.gstRate}%</td>
                  <td className={`${tbl.td} text-ink-2`}>{p.reviews ? `${p.rating?.toFixed(1)} ★ (${p.reviews})` : "—"}</td>
                  <td className={tbl.td}><span className="flex flex-wrap gap-1">{p.wholesale && <Badge tone="info">Trade</Badge>}{p.placeholder && <Badge tone="warning">Placeholder</Badge>}</span></td>
                  <td className={tbl.td}><Link href={`/products/${p.slug}`} aria-label={`View ${p.name} in the store`} className="text-ink-3 hover:text-brand"><ExternalLink className="size-4" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/** M1 inventory: stock per product and variant, with demo adjustments and a reorder view. */
export function InventoryAdmin({ products }: { products: AdminProduct[] }) {
  const { toast } = useToast();
  const rows = useMemo(
    () => products.flatMap((p) => (p.variants.length ? p.variants.map((v) => ({ key: `${p.slug}:${v.id}`, p, label: v.label, stock: v.stock })) : [{ key: p.slug, p, label: "", stock: p.stock }])),
    [products],
  );
  const [stock, setStock] = useState<Record<string, number>>(() => Object.fromEntries(rows.map((r) => [r.key, r.stock])));
  const [view, setView] = useState<"all" | "low">("all");
  const [threshold, setThreshold] = useState(5);
  const shown = rows.filter((r) => view === "all" || stock[r.key] <= threshold);
  const value = rows.reduce((n, r) => n + stock[r.key] * (r.p.salePrice ?? r.p.price), 0);
  const out = rows.filter((r) => stock[r.key] <= 0).length;
  const low = rows.filter((r) => stock[r.key] > 0 && stock[r.key] <= threshold).length;
  const adj = (k: string, d: number) => setStock((s) => ({ ...s, [k]: Math.max(0, s[k] + d) }));

  return (
    <div>
      <AdminHeader eyebrow="Catalogue" title="Inventory" description="Stock by product and variant. Adjustments here are visual only and reset on reload." actions={<Button size="sm" variant="secondary" onClick={() => toast({ tone: "info", title: "Export prepared (demo)", body: "A CSV would download in the live admin." })}><Download className="size-4" /> Export CSV</Button>} />
      <div className="mb-4 grid grid-cols-4 gap-4">
        <Stat label="SKUs tracked" value={rows.length} />
        <Stat label="Stock value (retail)" value={inr(value)} />
        <Stat label={`Low stock (≤ ${threshold})`} value={low} tone={low ? "warn" : undefined} />
        <Stat label="Sold out" value={out} tone={out ? "warn" : undefined} />
      </div>
      <Card bodyClass="p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 text-sm">
          {(["all", "low"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("rounded-full border px-3 py-1", view === v ? "border-ink bg-ink text-white" : "border-line text-ink-2")}>{v === "all" ? "All SKUs" : "Reorder list"}</button>
          ))}
          <label className="ml-auto flex items-center gap-2 text-ink-2">Low-stock threshold
            <input type="number" min={0} value={threshold} onChange={(e) => setThreshold(Math.max(0, parseInt(e.target.value, 10) || 0))} className={cn(field, "nums w-20")} />
          </label>
        </div>
        <div className={tbl.wrap}>
          <table className={tbl.table} data-testid="admin-inventory">
            <thead className={tbl.thead}><tr><th className={tbl.th}>SKU</th><th className={tbl.th}>Variant</th><th className={tbl.th}>Status</th><th className={`${tbl.th} text-right`}>On hand</th><th className={`${tbl.th} text-center`}>Adjust</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.key} className={tbl.tr}>
                  <td className={tbl.td}><span className="font-semibold">{r.p.name}</span><span className="block text-xs text-ink-3">{r.key}</span></td>
                  <td className={`${tbl.td} text-ink-2`}>{r.label || "—"}</td>
                  <td className={tbl.td}><Badge tone={stockTone(stock[r.key] <= threshold && stock[r.key] > 3 ? 3 : stock[r.key])}>{stock[r.key] <= 0 ? "Sold out" : stock[r.key] <= threshold ? "Low" : "In stock"}</Badge></td>
                  <td className={`${tbl.td} text-right font-semibold`}>{stock[r.key]}</td>
                  <td className={tbl.td}>
                    <span className="flex items-center justify-center gap-1">
                      <button type="button" aria-label={`Remove one ${r.p.name}`} onClick={() => adj(r.key, -1)} className="grid size-7 place-items-center rounded border border-line hover:bg-sunken"><Minus className="size-3.5" /></button>
                      <button type="button" aria-label={`Add one ${r.p.name}`} onClick={() => adj(r.key, 1)} className="grid size-7 place-items-center rounded border border-line hover:bg-sunken"><Plus className="size-3.5" /></button>
                      <button type="button" onClick={() => adj(r.key, 10)} className="nums ml-1 rounded border border-line px-2 py-1 text-xs hover:bg-sunken">+10</button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <DemoNote className="mt-4">Unpaid checkouts hold stock for 15 minutes; the hold is released automatically if payment doesn&apos;t arrive (see the failure-scenarios demo).</DemoNote>
    </div>
  );
}
