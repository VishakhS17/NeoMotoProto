"use client";
import { useState } from "react";
import { Check, Send, X } from "lucide-react";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { quoteStore, sendDemoMail, tradeStore } from "@/lib/demo-stores";
import { approveTrade, rejectTrade } from "@/lib/trade";
import type { AdminData } from "@/lib/data";
import { cn, percentOff } from "@/lib/format";
import { AdminHeader, Card, DemoNote, Stat, field, inr, tbl } from "./ui";

type TierProduct = { slug: string; name: string; retail: number; moq: number; tiers: { min: number; price: number }[] };
const TABS = ["Approvals", "Trade accounts", "Tier ladders", "Quotes"] as const;

/** M2 wholesale: approvals queue (includes this browser's application), accounts, tier ladders, quotes. */
export function WholesaleAdmin({ data, products, minOrderInr }: { data: AdminData["trade"]; products: TierProduct[]; minOrderInr: number }) {
  const hydrated = useHydrated();
  const { toast } = useToast();
  const trade = tradeStore.useValue();
  const localQuotes = quoteStore.useValue();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Approvals");
  const [decided, setDecided] = useState<Record<string, "approved" | "rejected">>({});
  const [ladders, setLadders] = useState(products);
  const [quoted, setQuoted] = useState<Record<string, number>>({});
  const [tierChoice, setTierChoice] = useState("Workshop");

  const mine = hydrated && trade?.status === "pending" ? [{ id: trade.id ?? "TA-LOCAL", businessName: trade.businessName, contact: trade.contact ?? "—", email: trade.email, gstin: trade.gstin, city: trade.city ?? "—", type: trade.type ?? "—", volume: trade.volume ?? "—", appliedAt: trade.appliedAt ?? new Date().toISOString(), check: "GSTIN format valid · applied in this browser", local: true }] : [];
  const apps = [...mine, ...data.applications.map((a) => ({ ...a, local: false }))].filter((a) => !decided[a.id]);
  const accounts = [
    ...(hydrated && trade?.status === "approved" ? [{ id: trade.id ?? "TA-LOCAL", businessName: trade.businessName, gstin: trade.gstin, city: trade.city ?? "Bengaluru", tier: trade.tier ?? "Workshop", since: (trade.approvedAt ?? "").slice(0, 10), ordersInr: 0, local: true }] : []),
    ...data.accounts.map((a) => ({ ...a, local: false })),
  ];
  const quotes = [
    ...(hydrated ? localQuotes.map((q) => ({ id: q.id, business: q.businessName, product: q.productName, qty: q.qty, status: quoted[q.id] ? "Sent" : "New", valueInr: quoted[q.id] ?? 0, date: q.createdAt.slice(0, 10), email: q.email, local: true })) : []),
    ...data.quotes.map((q) => ({ ...q, email: "", local: false })),
  ];

  const decide = (a: (typeof apps)[number], d: "approved" | "rejected") => {
    setDecided((x) => ({ ...x, [a.id]: d }));
    if (a.local && d === "approved") approveTrade("admin", tierChoice);
    if (a.local && d === "rejected") rejectTrade("the GSTIN couldn't be verified (demo).");
    toast({ tone: d === "approved" ? "success" : "info", title: `${a.businessName} ${d}`, body: a.local ? "The storefront's trade status updated, and an email is in the outbox." : "Mock application (demo)." });
  };
  const setTier = (pi: number, ti: number, price: number) => setLadders((l) => l.map((p, i) => (i !== pi ? p : { ...p, tiers: p.tiers.map((t, j) => (j === ti ? { ...t, price } : t)) })));
  const sendQuote = (q: (typeof quotes)[number]) => {
    const p = products.find((x) => x.name === q.product);
    const unit = p ? (p.tiers.filter((t) => q.qty >= t.min).pop()?.price ?? p.retail) : 0;
    const value = unit * q.qty;
    setQuoted((x) => ({ ...x, [q.id]: value }));
    sendDemoMail({ type: "quote", to: q.email, subject: `Your Neomoto quote ${q.id}`, body: `Quote for ${q.business}\n\n${q.qty} × ${q.product} at ${inr(unit)}/unit (GST included)\nTotal ${inr(value)}\nValid for 14 days. Reply to confirm and we'll raise a B2B invoice.` });
    toast({ tone: "success", title: `Quote ${q.id} sent`, body: "The email is in the demo outbox." });
  };

  return (
    <div>
      <AdminHeader isNew eyebrow="Wholesale" title="Tiers, approvals and quotes" description={`Trade accounts get tier prices from a part's MOQ when the trade lines reach ${inr(minOrderInr)}, lifted order limits and B2B GST invoices.`} />
      <div className="mb-4 grid grid-cols-4 gap-4">
        <Stat label="Applications waiting" value={apps.length} tone={apps.length ? "warn" : undefined} />
        <Stat label="Active trade accounts" value={accounts.length} />
        <Stat label="Open quotes" value={quotes.filter((q) => q.status !== "Sent").length} />
        <Stat label="Trade revenue (mock, 90 days)" value={inr(data.accounts.reduce((n, a) => n + a.ordersInr, 0))} />
      </div>
      <div className="mb-4 flex gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("rounded-full border px-3 py-1 text-sm", tab === t ? "border-ink bg-ink text-white" : "border-line text-ink-2")}>{t}</button>
        ))}
      </div>

      {tab === "Approvals" && (
        <div className="space-y-3" data-testid="trade-approvals">
          <label className="flex items-center gap-2 text-sm text-ink-2">Approve into tier
            <select value={tierChoice} onChange={(e) => setTierChoice(e.target.value)} className={cn(field, "w-40")}>{data.tiers.map((t) => <option key={t.id}>{t.name}</option>)}</select>
          </label>
          {apps.length === 0 && <p className="rounded-lg border border-dashed border-line p-10 text-center text-sm text-ink-3">No applications waiting. Apply on /wholesale to see one arrive here.</p>}
          {apps.map((a) => (
            <Card key={a.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="text-sm">
                  <p className="flex items-center gap-2 text-base font-semibold">{a.businessName} {a.local && <Badge tone="demo">This browser</Badge>}</p>
                  <p className="nums mt-1 text-ink-2">{a.id} · GSTIN <b className="text-ink">{a.gstin}</b> · {a.city} · {a.type}</p>
                  <p className="text-ink-2">{a.contact} · {a.email} · {a.volume}</p>
                  <p className="mt-2 text-xs"><span className={cn("rounded px-1.5 py-0.5 font-semibold", a.check.includes("differs") ? "bg-warning-tint text-warning" : "bg-success-tint text-success")}>{a.check}</span> <span className="text-ink-3">· applied {new Date(a.appliedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span></p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => decide(a, "approved")} data-testid="admin-approve"><Check className="size-4" /> Approve</Button>
                  <Button size="sm" variant="ghost" onClick={() => decide(a, "rejected")}><X className="size-4" /> Reject</Button>
                </div>
              </div>
            </Card>
          ))}
          <DemoNote>The GSTIN check is simulated. A live build would verify it against the GST registry before approval.</DemoNote>
        </div>
      )}

      {tab === "Trade accounts" && (
        <Card bodyClass="p-0">
          <table className={tbl.table}>
            <thead className={tbl.thead}><tr><th className={tbl.th}>Business</th><th className={tbl.th}>GSTIN</th><th className={tbl.th}>City</th><th className={tbl.th}>Tier</th><th className={tbl.th}>Since</th><th className={`${tbl.th} text-right`}>Orders (90 days)</th></tr></thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id} className={tbl.tr}>
                  <td className={tbl.td}><span className="font-semibold">{a.businessName}</span> {a.local && <Badge tone="demo">This browser</Badge>}<span className="block text-xs text-ink-3">{a.id}</span></td>
                  <td className={tbl.td}>{a.gstin}</td>
                  <td className={tbl.td}>{a.city}</td>
                  <td className={tbl.td}><Badge tone="info">{a.tier}</Badge></td>
                  <td className={`${tbl.td} text-ink-2`}>{a.since}</td>
                  <td className={`${tbl.td} text-right font-semibold`}>{inr(a.ordersInr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="grid grid-cols-3 gap-4 border-t border-line p-5">
            {data.tiers.map((t) => (
              <div key={t.id} className="rounded-md border border-line p-3 text-sm">
                <p className="font-semibold">{t.name}</p>
                <p className="text-ink-2">{t.discountNote}</p>
                <p className="nums text-xs text-ink-3">Min order {inr(t.minOrderInr)} · {t.creditDays ? `${t.creditDays}-day credit` : "prepaid"}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === "Tier ladders" && (
        <Card bodyClass="p-0">
          <table className={tbl.table} data-testid="tier-ladders">
            <thead className={tbl.thead}><tr><th className={tbl.th}>Part</th><th className={`${tbl.th} text-right`}>Retail</th><th className={`${tbl.th} text-right`}>MOQ</th>{products[0]?.tiers.map((t) => <th key={t.min} className={`${tbl.th} text-right`}>{t.min}+ units</th>)}</tr></thead>
            <tbody>
              {ladders.map((p, pi) => (
                <tr key={p.slug} className={tbl.tr}>
                  <td className={`${tbl.td} font-semibold`}>{p.name}</td>
                  <td className={`${tbl.td} text-right`}>{inr(p.retail)}</td>
                  <td className={`${tbl.td} text-right`}>{p.moq}</td>
                  {p.tiers.map((t, ti) => (
                    <td key={t.min} className={`${tbl.td} text-right`}>
                      <input inputMode="numeric" aria-label={`${p.name} ${t.min}+ price`} value={t.price} onChange={(e) => setTier(pi, ti, parseInt(e.target.value.replace(/\D/g, ""), 10) || 0)} className={cn(field, "nums ml-auto w-24 text-right", (t.price >= p.retail || (ti > 0 && t.price >= p.tiers[ti - 1].price)) && "border-danger")} />
                      <span className={cn("block text-xs", t.price >= p.retail ? "text-danger" : "text-success")}>{t.price >= p.retail ? "Not below retail" : `−${percentOff(p.retail, t.price)}%`}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-line px-5 py-3 text-xs text-ink-3">Each tier must be below retail and below the tier before it. Edits are visual only; the storefront reads data/products.json.</p>
        </Card>
      )}

      {tab === "Quotes" && (
        <Card bodyClass="p-0">
          <table className={tbl.table} data-testid="admin-quotes">
            <thead className={tbl.thead}><tr><th className={tbl.th}>Quote</th><th className={tbl.th}>Business</th><th className={tbl.th}>Part</th><th className={`${tbl.th} text-right`}>Qty</th><th className={tbl.th}>Status</th><th className={`${tbl.th} text-right`}>Value</th><th className={tbl.th}><span className="sr-only">Action</span></th></tr></thead>
            <tbody>
              {quotes.map((q) => (
                <tr key={q.id} className={tbl.tr}>
                  <td className={tbl.td}><span className="font-semibold">{q.id}</span>{q.local && <Badge tone="demo" className="ml-1.5">This browser</Badge>}<span className="block text-xs text-ink-3">{q.date}</span></td>
                  <td className={tbl.td}>{q.business}</td>
                  <td className={`${tbl.td} max-w-[260px]`}>{q.product}</td>
                  <td className={`${tbl.td} text-right`}>{q.qty}</td>
                  <td className={tbl.td}><Badge tone={q.status === "Sent" ? "success" : q.status === "New" ? "warning" : "info"}>{q.status}</Badge></td>
                  <td className={`${tbl.td} text-right`}>{q.valueInr ? inr(q.valueInr) : "—"}</td>
                  <td className={tbl.td}>{q.local && q.status === "New" && <Button size="sm" variant="secondary" onClick={() => sendQuote(q)}><Send className="size-3.5" /> Send quote</Button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
