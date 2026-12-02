"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, X } from "lucide-react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { checkPin, codBlockReason, quoteCarriers, zoneRate } from "@/lib/shipping";
import { emiPerMonth, cn, formatMoney } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { AdminHeader, Card, DemoNote, Toggle, field, inr, tbl } from "./ui";

const SaveBar = ({ what }: { what: string }) => {
  const { toast } = useToast();
  return <Button size="sm" onClick={() => toast({ tone: "success", title: `${what} saved (demo)`, body: "Visual only: the storefront reads the JSON files in /data." })}>Save changes</Button>;
};

// ---------------- Zones, countries and currencies ----------------
export function ZonesAdmin() {
  const config = useCommerce();
  const { currencies } = useCurrency();
  const [zones, setZones] = useState(config.zones);
  const [rates, setRates] = useState(currencies.map((c) => ({ ...c })));
  const [testKg, setTestKg] = useState(2);
  return (
    <div>
      <AdminHeader isNew eyebrow="Settings" title="Zones, countries and currencies" description="International orders use a flat zone rate plus a per-kg charge, ship DDU (buyer pays duties) and are charged in the shopper's currency at a fixed rate. Domestic orders use the courier comparison." actions={<SaveBar what="Zones and currencies" />} />
      <div className="space-y-4">
        <Card title="Shipping zones" bodyClass="p-0">
          <table className={tbl.table} data-testid="admin-zones">
            <thead className={tbl.thead}><tr><th className={tbl.th}>Zone</th><th className={tbl.th}>Countries</th><th className={`${tbl.th} text-right`}>First kg ₹</th><th className={`${tbl.th} text-right`}>Each extra kg ₹</th><th className={tbl.th}>Delivery</th><th className={`${tbl.th} text-right`}>Rate at {testKg} kg</th></tr></thead>
            <tbody>
              {zones.map((z, i) => (
                <tr key={z.id} className={tbl.tr}>
                  <td className={tbl.td}><span className="font-semibold">{z.name}</span>{z.type === "domestic" && <Badge tone="neutral" className="ml-2">Courier comparison</Badge>}</td>
                  <td className={tbl.td}><span className="flex flex-wrap gap-1">{z.countries.map((c) => <span key={c} className="rounded bg-sunken px-1.5 text-xs font-semibold">{c}</span>)}</span></td>
                  {z.type === "domestic" ? (
                    <td className={`${tbl.td} text-right text-ink-3`} colSpan={2}>Courier rates · free over {inr(config.shipping.freeAboveInr)}</td>
                  ) : (
                    <>
                      <td className={`${tbl.td} text-right`}><input inputMode="numeric" aria-label={`${z.name} first kg`} value={z.rateInr ?? 0} onChange={(e) => setZones((zs) => zs.map((x, j) => (j === i ? { ...x, rateInr: parseInt(e.target.value.replace(/\D/g, ""), 10) || 0 } : x)))} className={cn(field, "nums ml-auto w-24 text-right")} /></td>
                      <td className={`${tbl.td} text-right`}><input inputMode="numeric" aria-label={`${z.name} per extra kg`} value={z.perKgInr ?? 0} onChange={(e) => setZones((zs) => zs.map((x, j) => (j === i ? { ...x, perKgInr: parseInt(e.target.value.replace(/\D/g, ""), 10) || 0 } : x)))} className={cn(field, "nums ml-auto w-24 text-right")} /></td>
                    </>
                  )}
                  <td className={tbl.td}>{z.etaDays} days</td>
                  <td className={`${tbl.td} text-right font-semibold`}>{z.type === "domestic" ? "—" : inr(zoneRate(z, testKg * 1000))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center gap-3 border-t border-line px-5 py-3 text-sm">
            <label className="flex items-center gap-2 text-ink-2">Test weight <input type="number" min={1} max={30} value={testKg} onChange={(e) => setTestKg(Math.max(1, parseInt(e.target.value, 10) || 1))} className={cn(field, "nums w-20")} /> kg</label>
            <span className="text-ink-3">Live international courier rates and duty calculation are out of scope; parcels ship DDU.</span>
          </div>
        </Card>
        <div className="grid gap-4 xl:grid-cols-2">
          <Card title="Countries" bodyClass="p-0">
            <table className={tbl.table}>
              <thead className={tbl.thead}><tr><th className={tbl.th}>Country</th><th className={tbl.th}>Currency</th><th className={tbl.th}>Zone</th><th className={tbl.th}>Address fields</th></tr></thead>
              <tbody>
                {config.countries.map((c) => (
                  <tr key={c.code} className={tbl.tr}>
                    <td className={tbl.td}><span className="font-semibold">{c.name}</span> <span className="text-xs text-ink-3">{c.code} · {c.phoneCode}</span></td>
                    <td className={tbl.td}>{c.currency}</td>
                    <td className={`${tbl.td} text-ink-2`}>{config.zones.find((z) => z.id === c.zone)?.name.split(" · ")[0] ?? c.zone}</td>
                    <td className={`${tbl.td} text-xs text-ink-2`}>{[c.postalLabel, c.regionLabel, c.taxIdLabel].filter(Boolean).join(" · ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card title="Currencies (fixed demo rates)" bodyClass="p-0">
            <table className={tbl.table} data-testid="admin-currencies">
              <thead className={tbl.thead}><tr><th className={tbl.th}>Currency</th><th className={`${tbl.th} text-right`}>Per ₹1</th><th className={`${tbl.th} text-right`}>₹10,000 shows as</th></tr></thead>
              <tbody>
                {rates.map((c, i) => (
                  <tr key={c.code} className={tbl.tr}>
                    <td className={tbl.td}><span className="font-semibold">{c.symbol} {c.code}</span> <span className="text-xs text-ink-3">{c.name}</span></td>
                    <td className={`${tbl.td} text-right`}>{c.code === "INR" ? "1 (base)" : <input aria-label={`${c.code} rate`} value={c.ratePerInr} onChange={(e) => setRates((r) => r.map((x, j) => (j === i ? { ...x, ratePerInr: parseFloat(e.target.value) || 0 } : x)))} className={cn(field, "nums ml-auto w-24 text-right")} />}</td>
                    <td className={`${tbl.td} text-right font-semibold`}>{formatMoney(10000, c)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-line px-5 py-3 text-xs text-ink-3">Shoppers see converted prices everywhere; GST invoices stay in INR with the rate printed.</p>
          </Card>
        </div>
        <Card title="Duties notice (shown at international checkout)"><p className="text-sm text-ink-2">{config.dutiesNotice}</p></Card>
      </div>
    </div>
  );
}

// ---------------- Couriers ----------------
export function CouriersAdmin() {
  const config = useCommerce();
  const [list, setList] = useState(config.carriers.map((c) => ({ ...c, enabled: true })));
  const [cod, setCod] = useState(config.cod);
  const [pin, setPin] = useState("400050");
  const [kg, setKg] = useState("1.5");
  const [pay, setPay] = useState<"prepaid" | "cod">("prepaid");
  const move = (i: number, d: -1 | 1) => setList((l) => { const n = [...l]; const j = i + d; if (j < 0 || j >= n.length) return l; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const p = checkPin(pin);
  const active = list.filter((c) => c.enabled);
  const quotes = p.ok && active.length ? quoteCarriers(active, { weightGrams: Math.round(parseFloat(kg || "0") * 1000) || 500, valueInr: 5000, payment: pay, metro: p.metro }, config.shipping) : [];
  const codReason = pay === "cod" ? codBlockReason(cod, { valueInr: 5000, collections: [], pin }) : null;
  return (
    <div>
      <AdminHeader isNew eyebrow="Settings" title="Courier settings" description="Three mock domestic couriers. Shoppers compare them by PIN, weight and payment type; the first enabled courier in the fallback order is used when a booking fails." actions={<SaveBar what="Courier settings" />} />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Card title="Couriers and fallback order" bodyClass="p-0">
            <table className={tbl.table} data-testid="admin-couriers">
              <thead className={tbl.thead}><tr><th className={tbl.th}>Order</th><th className={tbl.th}>Courier</th><th className={`${tbl.th} text-right`}>Base ₹</th><th className={`${tbl.th} text-right`}>Per 0.5 kg ₹</th><th className={tbl.th}>Days</th><th className={tbl.th}>COD</th><th className={tbl.th}>Enabled</th></tr></thead>
              <tbody>
                {list.map((c, i) => (
                  <tr key={c.id} className={cn(tbl.tr, !c.enabled && "opacity-55")}>
                    <td className={tbl.td}>
                      <span className="flex items-center gap-1">
                        <span className="nums w-4 text-xs text-ink-3">{i + 1}</span>
                        <button type="button" aria-label={`Move ${c.name} up`} onClick={() => move(i, -1)} className="grid size-6 place-items-center rounded hover:bg-sunken"><ArrowUp className="size-3.5" /></button>
                        <button type="button" aria-label={`Move ${c.name} down`} onClick={() => move(i, 1)} className="grid size-6 place-items-center rounded hover:bg-sunken"><ArrowDown className="size-3.5" /></button>
                      </span>
                    </td>
                    <td className={tbl.td}><span className="font-semibold">{c.name}</span><span className="block text-xs text-ink-3">{c.note} · {c.reliability}★ on-time</span></td>
                    <td className={`${tbl.td} text-right`}><input aria-label={`${c.name} base`} value={c.baseInr} onChange={(e) => setList((l) => l.map((x, j) => (j === i ? { ...x, baseInr: parseInt(e.target.value.replace(/\D/g, ""), 10) || 0 } : x)))} className={cn(field, "nums ml-auto w-20 text-right")} /></td>
                    <td className={`${tbl.td} text-right`}><input aria-label={`${c.name} per half kg`} value={c.perHalfKgInr} onChange={(e) => setList((l) => l.map((x, j) => (j === i ? { ...x, perHalfKgInr: parseInt(e.target.value.replace(/\D/g, ""), 10) || 0 } : x)))} className={cn(field, "nums ml-auto w-20 text-right")} /></td>
                    <td className={tbl.td}>{c.etaDays[0]}–{c.etaDays[1]}</td>
                    <td className={tbl.td}>{c.supportsCod ? <Badge tone="success">₹{c.codFeeInr} + {c.codPercent}%</Badge> : <Badge tone="neutral">No COD</Badge>}</td>
                    <td className={tbl.td}><button type="button" role="switch" aria-checked={c.enabled} aria-label={`${c.name} enabled`} onClick={() => setList((l) => l.map((x, j) => (j === i ? { ...x, enabled: !x.enabled } : x)))} className={cn("relative h-5 w-9 rounded-full", c.enabled ? "bg-brand" : "bg-line-strong")}><span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow", c.enabled ? "left-[18px]" : "left-0.5")} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card title="Cash on delivery rules">
            <div className="grid gap-4 md:grid-cols-2">
              <Toggle checked={cod.enabled} onChange={(v) => setCod({ ...cod, enabled: v })} label="Offer cash on delivery" />
              <div className="grid grid-cols-3 gap-2">
                {([["minInr", "Min ₹"], ["maxInr", "Max ₹"], ["feeInr", "Fee ₹"]] as const).map(([k, l]) => (
                  <label key={k} className="block text-xs font-semibold text-ink-3">{l}<input value={cod[k]} onChange={(e) => setCod({ ...cod, [k]: parseInt(e.target.value.replace(/\D/g, ""), 10) || 0 })} className={cn(field, "nums mt-1")} /></label>
                ))}
              </div>
              <p className="text-sm text-ink-2">Not offered on: <b>{cod.blockedCollections.map((c) => config.collectionNames[c] ?? c).join(", ")}</b></p>
              <p className="text-sm text-ink-2">Blocked PIN prefixes: <b className="nums">{cod.blockedPinPrefixes.join(", ")}</b></p>
            </div>
          </Card>
        </div>
        <Card title="Rate tester">
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-xs font-semibold text-ink-3">Delivery PIN<input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} className={cn(field, "nums mt-1")} /></label>
            <label className="block text-xs font-semibold text-ink-3">Weight kg<input value={kg} onChange={(e) => setKg(e.target.value.replace(/[^\d.]/g, ""))} className={cn(field, "nums mt-1")} /></label>
          </div>
          <div className="mt-2 flex gap-3 text-sm">
            {(["prepaid", "cod"] as const).map((x) => <label key={x} className="flex items-center gap-1.5"><input type="radio" name="rt-pay" checked={pay === x} onChange={() => setPay(x)} className="accent-[var(--color-brand)]" /> {x === "cod" ? "COD" : "Prepaid"}</label>)}
          </div>
          {!p.ok ? <p className="mt-3 text-sm font-semibold text-danger">{p.reason}</p> : codReason ? <p className="mt-3 text-sm font-semibold text-warning">{codReason}</p> : (
            <ul className="mt-3 space-y-2" data-testid="rate-tester">
              {quotes.map((q) => (
                <li key={q.carrier.id} className="nums flex items-center justify-between gap-2 rounded-md border border-line px-3 py-2 text-sm">
                  <span><b>{q.carrier.name}</b><span className="block text-xs text-ink-3">{q.etaMin}–{q.etaMax} days · cost to us {inr(q.costInr)}</span></span>
                  <span className="text-right"><b>{inr(q.chargeInr)}</b><span className="flex justify-end gap-1">{q.cheapest && <Badge tone="success">Cheapest</Badge>}{q.fastest && <Badge tone="info">Fastest</Badge>}{pay === "cod" && !q.codAvailable && <Badge tone="neutral">No COD</Badge>}</span></span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-ink-3">Order value ₹5,000 for the test. {p.ok && (p.metro ? "Metro PIN: faster delivery." : "Non-metro PIN.")}</p>
        </Card>
      </div>
    </div>
  );
}

// ---------------- EMI ----------------
export function EmiAdmin() {
  const config = useCommerce();
  const [emi, setEmi] = useState(config.emi);
  const [amount, setAmount] = useState(26000);
  const eligible = amount >= emi.minInr;
  return (
    <div>
      <AdminHeader isNew eyebrow="Settings" title="EMI and Pay Later" description="What shoppers see as “from ₹x/month”, which banks and tenures checkout offers, the one no-cost EMI offer, and the minimum below which EMI is hidden." actions={<SaveBar what="EMI settings" />} />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Card title="Rules">
            <div className="grid grid-cols-3 gap-3">
              <label className="block text-xs font-semibold text-ink-3">EMI from (order value ₹)<input value={emi.minInr} onChange={(e) => setEmi({ ...emi, minInr: parseInt(e.target.value.replace(/\D/g, ""), 10) || 0 })} className={cn(field, "nums mt-1")} data-testid="emi-min" /></label>
              <label className="block text-xs font-semibold text-ink-3">Default rate % a year<input value={emi.annualRatePercent} onChange={(e) => setEmi({ ...emi, annualRatePercent: parseFloat(e.target.value) || 0 })} className={cn(field, "nums mt-1")} /></label>
              <div className="text-xs font-semibold text-ink-3">Tenures (months)
                <div className="mt-1 flex gap-1.5">{[3, 6, 9, 12, 18, 24].map((t) => <button key={t} type="button" aria-pressed={emi.tenures.includes(t)} onClick={() => setEmi({ ...emi, tenures: emi.tenures.includes(t) ? emi.tenures.filter((x) => x !== t) : [...emi.tenures, t].sort((a, b) => a - b) })} className={cn("nums h-9 min-w-9 rounded-md border px-2 text-sm", emi.tenures.includes(t) ? "border-brand bg-brand-tint text-brand-strong" : "border-line text-ink-3")}>{t}</button>)}</div>
              </div>
            </div>
          </Card>
          <Card title="No-cost EMI offer">
            <div className="grid grid-cols-3 gap-3 text-sm">
              <label className="col-span-3 block text-xs font-semibold text-ink-3">Label<input value={emi.noCostOffer.label} onChange={(e) => setEmi({ ...emi, noCostOffer: { ...emi.noCostOffer, label: e.target.value } })} className={cn(field, "mt-1")} /></label>
              <p><span className="block text-xs text-ink-3">Collections</span><b>{emi.noCostOffer.collections.map((c) => config.collectionNames[c] ?? c).join(", ")}</b></p>
              <p><span className="block text-xs text-ink-3">Tenures</span><b className="nums">{emi.noCostOffer.tenures.join(" and ")} months</b></p>
              <p><span className="block text-xs text-ink-3">From</span><b className="nums">{inr(emi.noCostOffer.minInr)}</b></p>
            </div>
            <p className="mt-3 text-xs text-ink-3">Neomoto pays the bank&apos;s interest as an instant discount, so the shopper pays the order total.</p>
          </Card>
          <Card title="Banks" bodyClass="p-0">
            <table className={tbl.table}>
              <thead className={tbl.thead}><tr><th className={tbl.th}>Bank</th><th className={`${tbl.th} text-right`}>Rate % a year</th><th className={`${tbl.th} text-right`}>12-month EMI on {inr(amount)}</th></tr></thead>
              <tbody>
                {emi.banks.map((b, i) => (
                  <tr key={b.id} className={tbl.tr}>
                    <td className={`${tbl.td} font-semibold`}>{b.name}</td>
                    <td className={`${tbl.td} text-right`}><input aria-label={`${b.name} rate`} value={b.annualRatePercent} onChange={(e) => setEmi({ ...emi, banks: emi.banks.map((x, j) => (j === i ? { ...x, annualRatePercent: parseFloat(e.target.value) || 0 } : x)) })} className={cn(field, "nums ml-auto w-20 text-right")} /></td>
                    <td className={`${tbl.td} text-right`}>{eligible ? inr(Math.ceil(emiPerMonth(amount, 12, b.annualRatePercent))) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card title="Pay Later providers (mock)">
            <ul className="space-y-2 text-sm">{emi.payLater.map((p) => <li key={p.id} className="flex justify-between rounded-md border border-line px-3 py-2"><span className="font-semibold">{p.name}</span><span className="nums text-ink-2">up to {inr(p.maxInr)}</span></li>)}</ul>
          </Card>
        </div>
        <Card title="Shopper preview">
          <label className="block text-xs font-semibold text-ink-3">Product price ₹<input value={amount} onChange={(e) => setAmount(parseInt(e.target.value.replace(/\D/g, ""), 10) || 0)} className={cn(field, "nums mt-1")} /></label>
          <div className="mt-4 rounded-md border border-line p-4 text-sm" data-testid="emi-preview">
            {eligible ? (
              <>
                <p className="nums">EMI from <b className="text-brand">{inr(Math.ceil(emiPerMonth(amount, Math.max(...emi.tenures), emi.annualRatePercent)))}/month</b></p>
                {amount >= emi.noCostOffer.minInr && <p className="mt-1 font-semibold text-success">{emi.noCostOffer.label} (on {emi.noCostOffer.collections.join(", ")})</p>}
                <ul className="nums mt-3 space-y-1 text-ink-2">{emi.tenures.map((t) => <li key={t} className="flex justify-between"><span>{t} months</span><span>{inr(Math.ceil(emiPerMonth(amount, t, emi.annualRatePercent)))}</span></li>)}</ul>
              </>
            ) : (
              <p className="font-semibold text-ink-2">EMI not available below {inr(emi.minInr)}. Pay Later is still offered.</p>
            )}
          </div>
          <DemoNote className="mt-4">{emi.note}</DemoNote>
        </Card>
      </div>
    </div>
  );
}

// ---------------- WhatsApp ----------------
export function WhatsAppAdmin({ template, topics }: { template: string; topics: { id: string; label: string; message: string }[] }) {
  const config = useCommerce();
  const [number, setNumber] = useState(config.whatsappNumber);
  const [tpl, setTpl] = useState(template);
  const [list, setList] = useState(topics);
  const [floating, setFloating] = useState(true);
  const [productBtn, setProductBtn] = useState(true);
  const sample = tpl.replace("{product}", "Neo MX Exhaust (KTM)").replace("{variant}", " (Matte black)").replace("{price}", "₹19,499").replace("{url}", "https://neomoto.in/products/neo-mx-exhaust-ktm");
  const valid = /^\d{11,13}$/.test(number.replace(/\D/g, ""));
  return (
    <div>
      <AdminHeader isNew eyebrow="Settings" title="WhatsApp" description="Click-to-chat links (wa.me) with a prefilled message. Nothing is sent by the store: the shopper's own WhatsApp opens. The WhatsApp Business API is out of scope." actions={<SaveBar what="WhatsApp settings" />} />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Card title="Number and buttons">
            <label className="block text-xs font-semibold text-ink-3">WhatsApp number (country code, digits only)
              <input value={number} onChange={(e) => setNumber(e.target.value.replace(/[^\d+ ]/g, ""))} className={cn(field, "nums mt-1 max-w-xs", !valid && "border-danger")} />
            </label>
            {!valid && <p className="mt-1 text-xs font-semibold text-danger">Use the full number with country code, like 917996366686.</p>}
            <p className="mt-1 text-xs text-ink-3">Overridden by NEXT_PUBLIC_WHATSAPP_NUMBER when it is set.</p>
            <div className="mt-4 space-y-3">
              <Toggle checked={productBtn} onChange={setProductBtn} label="“Ask about this product on WhatsApp” on product pages" />
              <Toggle checked={floating} onChange={setFloating} label="Floating WhatsApp button on every page" />
            </div>
          </Card>
          <Card title="Product message template">
            <textarea value={tpl} onChange={(e) => setTpl(e.target.value)} rows={3} aria-label="Product message template" className="w-full rounded-md border border-line-strong px-3 py-2 text-sm" />
            <p className="mt-1 flex flex-wrap gap-1.5 text-xs text-ink-3">Placeholders: {["{product}", "{variant}", "{price}", "{url}"].map((p) => <code key={p} className={cn("rounded px-1", tpl.includes(p) ? "bg-success-tint text-success" : "bg-warning-tint text-warning")}>{p}</code>)}</p>
          </Card>
          <Card title="Contact page topics" actions={<button type="button" onClick={() => setList((l) => [...l, { id: `t${l.length}`, label: "New topic", message: "Hi Neomoto," }])} className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"><Plus className="size-3.5" /> Add topic</button>}>
            <ul className="space-y-2" data-testid="wa-topics">
              {list.map((t, i) => (
                <li key={t.id} className="grid grid-cols-[180px_1fr_auto_auto] items-center gap-2">
                  <input value={t.label} onChange={(e) => setList((l) => l.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} aria-label="Topic label" className={field} />
                  <input value={t.message} onChange={(e) => setList((l) => l.map((x, j) => (j === i ? { ...x, message: e.target.value } : x)))} aria-label="Prefilled message" className={field} />
                  <a href={waLink(number, t.message)} target="_blank" rel="noopener noreferrer" aria-label={`Test ${t.label} link`} className="grid size-9 place-items-center rounded-md text-ink-3 hover:bg-sunken hover:text-whatsapp"><ExternalLink className="size-4" /></a>
                  <button type="button" aria-label="Remove topic" onClick={() => setList((l) => l.filter((_, j) => j !== i))} className="grid size-9 place-items-center rounded-md text-ink-3 hover:bg-sunken hover:text-danger"><X className="size-4" /></button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <Card title="Preview">
          <div className="rounded-lg bg-[#e8f3ea] p-4">
            <p className="ml-auto max-w-[90%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3 py-2 text-sm text-ink shadow-sm" data-testid="wa-preview">{sample}</p>
          </div>
          <p className="mt-3 break-all text-xs text-ink-3">{waLink(number, sample).slice(0, 90)}…</p>
          <a href={waLink(number, sample)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-9 items-center gap-2 rounded-md bg-whatsapp px-3 text-sm font-semibold text-white hover:brightness-95">Open test link</a>
        </Card>
      </div>
    </div>
  );
}
