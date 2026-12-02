"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Flag, Plus, Star, X } from "lucide-react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { localReviewStore } from "@/lib/demo-stores";
import type { AdminData } from "@/lib/data";
import type { Coupon, FlashSale } from "@/lib/types";
import { cn } from "@/lib/format";
import { AdminHeader, Card, DemoNote, Stat, Toggle, field, inr, tbl } from "./ui";

// ---------------- Coupons ----------------
export function CouponsAdmin({ coupons }: { coupons: Coupon[] }) {
  const { toast } = useToast();
  const [list, setList] = useState(coupons.map((c) => ({ ...c, uses: Math.floor(c.value * 7.3) % 90 + 4 })));
  const [draft, setDraft] = useState({ code: "", type: "percent" as Coupon["type"], value: "10", minCart: "1999", expires: "2027-01-31" });
  const [now] = useState(() => Date.now());
  const expired = (c: Coupon) => Date.parse(c.expires + "T23:59:59+05:30") < now;
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const code = draft.code.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,16}$/.test(code)) return toast({ tone: "error", title: "Code needs 4–16 letters or digits" });
    if (list.some((c) => c.code === code)) return toast({ tone: "error", title: `${code} already exists` });
    setList((l) => [{ code, type: draft.type, value: Number(draft.value), minCart: Number(draft.minCart), maxDiscount: null, active: true, description: `${draft.type === "percent" ? `${draft.value}%` : inr(Number(draft.value))} off over ${inr(Number(draft.minCart))}`, expires: draft.expires, uses: 0 }, ...l]);
    setDraft((d) => ({ ...d, code: "" }));
    toast({ tone: "success", title: `${code} created (demo)`, body: "Not saved: the storefront reads data/coupons.json." });
  };
  return (
    <div>
      <AdminHeader eyebrow="Marketing" title="Coupons" description="Codes shoppers type in the cart. Rules: minimum cart, cap, collection limit and expiry. The cart explains why a code doesn't apply." />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_340px]">
        <Card bodyClass="p-0">
          <table className={tbl.table} data-testid="admin-coupons">
            <thead className={tbl.thead}><tr><th className={tbl.th}>Code</th><th className={tbl.th}>Offer</th><th className={`${tbl.th} text-right`}>Min cart</th><th className={tbl.th}>Limited to</th><th className={tbl.th}>Expires</th><th className={`${tbl.th} text-right`}>Uses</th><th className={tbl.th}>Active</th></tr></thead>
            <tbody>
              {list.map((c, i) => (
                <tr key={c.code} className={tbl.tr}>
                  <td className={tbl.td}><span className="rounded bg-sunken px-1.5 py-0.5 font-mono text-[0.8125rem] font-semibold">{c.code}</span></td>
                  <td className={tbl.td}>{c.type === "percent" ? `${c.value}%` : inr(c.value)} off{c.maxDiscount ? <span className="block text-xs text-ink-3">up to {inr(c.maxDiscount)}</span> : null}</td>
                  <td className={`${tbl.td} text-right`}>{c.minCart ? inr(c.minCart) : "—"}</td>
                  <td className={`${tbl.td} text-ink-2`}>{c.collections?.join(", ") ?? "All parts"}</td>
                  <td className={tbl.td}>{c.expires}{expired(c) && <Badge tone="danger" className="ml-2">Expired</Badge>}</td>
                  <td className={`${tbl.td} text-right`}>{c.uses}</td>
                  <td className={tbl.td}>
                    <button type="button" role="switch" aria-checked={c.active} aria-label={`${c.code} active`} onClick={() => setList((l) => l.map((x, j) => (j === i ? { ...x, active: !x.active } : x)))} className={cn("relative h-5 w-9 rounded-full", c.active ? "bg-brand" : "bg-line-strong")}>
                      <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow", c.active ? "left-[18px]" : "left-0.5")} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card title="New coupon">
          <form onSubmit={add} className="space-y-3 text-sm">
            <label className="block text-xs font-semibold text-ink-3">Code<input value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value.toUpperCase() })} placeholder="DIWALI12" className={cn(field, "mt-1 font-mono uppercase")} /></label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block text-xs font-semibold text-ink-3">Type<select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as Coupon["type"] })} className={cn(field, "mt-1")}><option value="percent">Percent</option><option value="flat">Flat ₹</option></select></label>
              <label className="block text-xs font-semibold text-ink-3">Value<input inputMode="numeric" value={draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value.replace(/\D/g, "") })} className={cn(field, "nums mt-1")} /></label>
              <label className="block text-xs font-semibold text-ink-3">Min cart ₹<input inputMode="numeric" value={draft.minCart} onChange={(e) => setDraft({ ...draft, minCart: e.target.value.replace(/\D/g, "") })} className={cn(field, "nums mt-1")} /></label>
              <label className="block text-xs font-semibold text-ink-3">Expires<input type="date" value={draft.expires} onChange={(e) => setDraft({ ...draft, expires: e.target.value })} className={cn(field, "nums mt-1")} /></label>
            </div>
            <Button size="sm" type="submit" className="w-full"><Plus className="size-4" /> Create coupon</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

// ---------------- Flash sales ----------------
export function FlashSalesAdmin({ sales }: { sales: FlashSale[] }) {
  const config = useCommerce();
  const [list, setList] = useState(sales);
  return (
    <div>
      <AdminHeader eyebrow="Marketing" title="Flash sales" description="Time-boxed prices with a per-customer cap and a total unit cap. The cart blocks quantities above the cap and says why." actions={<Button size="sm"><Plus className="size-4" /> Schedule a flash sale</Button>} />
      <div className="space-y-4">
        {list.map((f, i) => {
          const p = config.products[f.productSlug];
          const pctSold = Math.round((f.unitsSold / f.totalUnits) * 100);
          return (
            <Card key={f.id} title={<span className="flex items-center gap-2">{f.title} <Badge tone={f.active ? "success" : "neutral"}>{f.active ? "Live" : "Paused"}</Badge></span>} actions={<Toggle checked={f.active} onChange={(v) => setList((l) => l.map((x, j) => (j === i ? { ...x, active: v } : x)))} label="Active" />}>
              <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
                <div className="flex items-center gap-4">
                  {p && <span className="relative size-20 shrink-0 rounded-md border border-line"><Image src={p.image} unoptimized={p.image.endsWith(".svg")} alt="" fill sizes="80px" className="object-contain p-1" /></span>}
                  <div className="text-sm">
                    <p className="font-semibold">{p?.name ?? f.productSlug}</p>
                    <p className="nums mt-1"><b className="text-brand">{inr(f.flashPrice)}</b> <span className="text-ink-3 line-through">{p ? inr(p.salePrice ?? p.price) : ""}</span></p>
                    <p className="nums text-ink-3">{new Date(f.startsAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} → {new Date(f.endsAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <label className="block text-xs font-semibold text-ink-3">Cap per customer
                    <input type="number" min={1} value={f.perCustomerCap} onChange={(e) => setList((l) => l.map((x, j) => (j === i ? { ...x, perCustomerCap: Math.max(1, parseInt(e.target.value, 10) || 1) } : x)))} className={cn(field, "nums mt-1")} data-testid="flash-cap-input" />
                  </label>
                  <label className="block text-xs font-semibold text-ink-3">Total units
                    <input type="number" min={f.unitsSold} value={f.totalUnits} onChange={(e) => setList((l) => l.map((x, j) => (j === i ? { ...x, totalUnits: Math.max(f.unitsSold, parseInt(e.target.value, 10) || 0) } : x)))} className={cn(field, "nums mt-1")} />
                  </label>
                  <div className="col-span-2">
                    <p className="nums flex justify-between text-xs text-ink-3"><span>{f.unitsSold} of {f.totalUnits} sold</span><span>{f.totalUnits - f.unitsSold} left</span></p>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-sunken"><div className="h-full rounded-full bg-brand-signal" style={{ width: `${pctSold}%` }} /></div>
                  </div>
                </div>
              </div>
              <p className="mt-4 rounded bg-sunken px-3 py-2 text-sm text-ink-2">Shoppers see: “{f.title}: limit {f.perCustomerCap} per customer” on the product page and in the cart.</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ---------------- Reviews ----------------
type QueueReview = AdminData["reviewQueue"][number] & { source?: "storefront" };

export function ReviewsAdmin({ queue, productNames }: { queue: AdminData["reviewQueue"]; productNames: Record<string, string> }) {
  const { toast } = useToast();
  const local = localReviewStore.useValue();
  const [decided, setDecided] = useState<Record<string, "approved" | "rejected">>({});
  const [tab, setTab] = useState<"pending" | "done">("pending");
  const all: QueueReview[] = [
    ...local.map((r) => ({ id: r.id, productSlug: r.slug, author: r.author, rating: r.rating, title: r.title, body: r.body, date: r.date, verified: false, flags: ["Written in this browser"], source: "storefront" as const })),
    ...queue,
  ];
  const shown = all.filter((r) => (tab === "pending" ? !decided[r.id] : !!decided[r.id]));
  const decide = (r: QueueReview, d: "approved" | "rejected") => {
    setDecided((x) => ({ ...x, [r.id]: d }));
    toast({ tone: d === "approved" ? "success" : "info", title: d === "approved" ? "Review published (demo)" : "Review rejected", body: `${r.author} · ${productNames[r.productSlug] ?? r.productSlug}` });
  };
  return (
    <div>
      <AdminHeader eyebrow="Marketing" title="Review moderation" description="New reviews wait here before they appear on product pages. Reviews written on the storefront in this browser show up at the top." />
      <div className="mb-4 grid grid-cols-3 gap-4">
        <Stat label="Waiting" value={all.filter((r) => !decided[r.id]).length} />
        <Stat label="Flagged" value={all.filter((r) => r.flags.length && !decided[r.id]).length} tone="warn" />
        <Stat label="Average rating (queue)" value={`${(all.reduce((n, r) => n + r.rating, 0) / Math.max(1, all.length)).toFixed(1)} ★`} />
      </div>
      <div className="mb-3 flex gap-2">
        {(["pending", "done"] as const).map((t) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={cn("rounded-full border px-3 py-1 text-sm", tab === t ? "border-ink bg-ink text-white" : "border-line text-ink-2")}>{t === "pending" ? "Waiting" : "Decided"}</button>
        ))}
      </div>
      <ul className="space-y-3" data-testid="review-queue">
        {shown.length === 0 && <li className="rounded-lg border border-dashed border-line p-10 text-center text-sm text-ink-3">{tab === "pending" ? "All caught up. New reviews will appear here." : "Nothing decided yet."}</li>}
        {shown.map((r) => (
          <li key={r.id} className="rounded-lg border border-line bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm">
                  <span className="flex text-brand-signal" role="img" aria-label={`${r.rating} out of 5`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} className={cn("size-4", i < r.rating ? "fill-current" : "text-line-strong")} />)}</span>
                  <b>{r.title}</b>
                </p>
                <p className="mt-1 text-sm text-ink-2">{r.body}</p>
                <p className="mt-1.5 text-xs text-ink-3">{r.author}{r.verified ? " · verified buyer" : ""} · {r.date} · <Link href={`/products/${r.productSlug}`} className="hover:text-brand">{productNames[r.productSlug] ?? r.productSlug}</Link></p>
                {r.flags.length > 0 && <p className="mt-2 flex flex-wrap gap-1.5">{r.flags.map((f) => <Badge key={f} tone={r.source ? "info" : "warning"}><Flag className="size-3" /> {f}</Badge>)}</p>}
              </div>
              {decided[r.id] ? (
                <Badge tone={decided[r.id] === "approved" ? "success" : "neutral"}>{decided[r.id]}</Badge>
              ) : (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => decide(r, "approved")}><Check className="size-4" /> Publish</Button>
                  <Button size="sm" variant="ghost" onClick={() => decide(r, "rejected")}><X className="size-4" /> Reject</Button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------- Homepage marketing ----------------
export function HomepageAdmin({ home }: { home: AdminData["homepage"] }) {
  const { toast } = useToast();
  const [hero, setHero] = useState(home.hero);
  const [ann, setAnn] = useState(home.announcements);
  const [sections, setSections] = useState(home.sections);
  const move = (i: number, d: -1 | 1) => setSections((s) => {
    const n = [...s];
    const j = i + d;
    if (j < 0 || j >= n.length) return s;
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  });
  return (
    <div>
      <AdminHeader eyebrow="Marketing" title="Homepage" description="Hero, announcement bar and section order. Edits preview here; the live home page reads data/settings.json." actions={<><Link href="/" className="inline-flex h-9 items-center rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold hover:bg-sunken">Open home page</Link><Button size="sm" onClick={() => toast({ tone: "success", title: "Published (demo)", body: "Nothing changes on the storefront in the prototype." })}>Publish changes</Button></>} />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Card title="Hero">
            <div className="grid grid-cols-2 gap-3">
              {(["tag", "title", "subtitle", "cta", "ctaHref"] as const).map((k) => (
                <label key={k} className={cn("block text-xs font-semibold capitalize text-ink-3", (k === "subtitle" || k === "title") && "col-span-2")}>{k === "ctaHref" ? "Button link" : k === "cta" ? "Button label" : k}
                  <input value={hero[k]} onChange={(e) => setHero({ ...hero, [k]: e.target.value })} className={cn(field, "mt-1")} />
                </label>
              ))}
            </div>
            <div className="clip-slash relative mt-4 overflow-hidden rounded-lg border border-line bg-paper p-6" aria-label="Hero preview">
              <div aria-hidden className="absolute right-[28%] top-0 h-full w-2 -skew-x-[12deg] bg-brand-signal" />
              <p className="eyebrow">{hero.tag}</p>
              <p className="mt-1 max-w-md font-display text-3xl font-bold leading-tight">{hero.title}</p>
              <p className="mt-2 max-w-md text-sm text-ink-2">{hero.subtitle}</p>
              <span className="mt-4 inline-flex h-9 items-center rounded-md bg-brand px-4 text-sm font-semibold text-white">{hero.cta}</span>
            </div>
          </Card>
          <Card title="Announcement bar" actions={<button type="button" onClick={() => setAnn((a) => [...a, "New message"])} className="text-sm font-semibold text-brand hover:underline">Add message</button>}>
            <ul className="space-y-2">
              {ann.map((a, i) => (
                <li key={i} className="flex gap-2">
                  <input value={a} onChange={(e) => setAnn((x) => x.map((y, j) => (j === i ? e.target.value : y)))} aria-label={`Message ${i + 1}`} className={field} />
                  <button type="button" aria-label="Remove message" onClick={() => setAnn((x) => x.filter((_, j) => j !== i))} className="grid size-9 shrink-0 place-items-center rounded-md text-ink-3 hover:bg-sunken hover:text-danger"><X className="size-4" /></button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-ink-3">Rotates every 5 seconds and pauses on hover or focus. Prices like the free-shipping threshold convert to the shopper&apos;s currency.</p>
          </Card>
        </div>
        <Card title="Sections, top to bottom">
          <ol className="space-y-2" data-testid="home-sections">
            {sections.map((s, i) => (
              <li key={s.id} className={cn("flex items-center gap-2 rounded-md border px-3 py-2 text-sm", s.on ? "border-line" : "border-dashed border-line bg-sunken text-ink-3")}>
                <span className="nums w-5 text-xs text-ink-3">{i + 1}</span>
                <span className="flex-1 font-semibold">{s.name}</span>
                <button type="button" aria-label={`Move ${s.name} up`} onClick={() => move(i, -1)} className="grid size-7 place-items-center rounded hover:bg-sunken"><ArrowUp className="size-3.5" /></button>
                <button type="button" aria-label={`Move ${s.name} down`} onClick={() => move(i, 1)} className="grid size-7 place-items-center rounded hover:bg-sunken"><ArrowDown className="size-3.5" /></button>
                <button type="button" role="switch" aria-checked={s.on} aria-label={`Show ${s.name}`} onClick={() => setSections((x) => x.map((y, j) => (j === i ? { ...y, on: !y.on } : y)))} className={cn("relative h-5 w-9 rounded-full", s.on ? "bg-brand" : "bg-line-strong")}>
                  <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow", s.on ? "left-[18px]" : "left-0.5")} />
                </button>
              </li>
            ))}
          </ol>
          <DemoNote className="mt-4">Section order and visibility are visual only in the prototype.</DemoNote>
        </Card>
      </div>
    </div>
  );
}
