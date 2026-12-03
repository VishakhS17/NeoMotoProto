"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, Check, ChevronDown, FlaskConical, Gift, Globe2, Pencil, ShoppingBag, Zap } from "lucide-react";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { cartStore } from "@/components/providers/ShopProvider";
import { applyCoupon, useCart } from "@/components/cart/useCart";
import { CouponBox } from "@/components/cart/CouponBox";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Checkbox, Field, TextInput } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { INR, cn, formatMoney } from "@/lib/format";
import { checkPin, codBlockReason, deliveryDate, quoteCarriers, zoneRate } from "@/lib/shipping";
import { computeTotals, emiPlans, GIFT_WRAP_INR, priceLines, type PricedLine } from "@/lib/pricing";
import { shipPrefStore, stockOverrideStore } from "@/lib/demo-stores";
import { addressStore, signOut, useSession, validEmail, type Account } from "@/lib/auth";
import { HOLD_MINUTES, METHOD_LABEL, mailOrderConfirmation, nextOrderNumber, saveOrder, type Order, type PaymentMethod } from "@/lib/orders";
import type { Address } from "@/lib/types";
import { AddressForm, emptyAddress, validateAddress, type AddressDraft } from "./AddressForm";
import { GstBreakdown } from "./GstBreakdown";
import { PaymentOptions } from "./PaymentOptions";
import { MoneyText } from "@/components/ui/Price";

/** C2 checkout: contact, address (+gift), delivery, payment. Guest or signed in. */
export function Checkout() {
  const hydrated = useHydrated();
  const { lines } = useCart();
  const { account } = useSession();
  const addresses = addressStore.useValue();
  const [placed, setPlaced] = useState<string | null>(null);

  if (!hydrated)
    return (
      <div className="mx-auto grid max-w-[1180px] gap-6 px-4 py-8 md:px-6 lg:grid-cols-[1fr_380px]" aria-busy="true">
        <div className="space-y-4"><Skeleton className="h-24" /><Skeleton className="h-64" /><Skeleton className="h-24" /></div>
        <Skeleton className="h-96" />
      </div>
    );
  if (placed) return <p className="px-4 py-24 text-center text-ink-2" role="status">Placing your order…</p>;
  if (!lines.length)
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyState icon={<ShoppingBag />} title="Nothing to check out" body="Your cart is empty. Add a part or two and come back." action={<Link href="/products" className={buttonClass("primary", "md")}>Shop parts</Link>} />
      </div>
    );
  return <CheckoutFlow key={account?.id ?? "guest"} account={account} saved={account ? addresses[account.id] ?? [] : []} onPlaced={setPlaced} />;
}

const fromSaved = (a: Address): AddressDraft => ({ name: a.name, company: "", line1: a.line1, line2: a.line2, city: a.city, region: a.state, postal: a.pin, phone: a.phone.replace(/^\+\d{1,3}\s*/, ""), taxId: "" });

function CheckoutFlow({ account, saved, onPlaced }: { account: Account | null; saved: Address[]; onPlaced: (id: string) => void }) {
  const router = useRouter();
  const cart = useCart();
  const config = cart.config;
  const { country, countries, setCountry, currency } = useCurrency();
  const ctry = country ?? countries[0];
  const intl = ctry.code !== "IN";
  const pref = shipPrefStore.read();
  const savedHere = saved.filter((a) => a.country === ctry.code);
  const defaultSaved = savedHere.find((a) => a.default) ?? savedHere[0];

  const [step, setStep] = useState(account?.email ? 2 : 1);
  const [email, setEmail] = useState(account?.email ?? "");
  const [marketing, setMarketing] = useState(false);
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(defaultSaved?.id ?? null);
  const [addr, setAddr] = useState<AddressDraft>(() =>
    {
      const base = defaultSaved ? fromSaved(defaultSaved) : { ...emptyAddress, name: account?.name ?? "", phone: account?.phone ?? "", postal: !intl && pref?.pin ? pref.pin : "" };
      // A1: an approved trade account bills to the business with its GSTIN (B2B invoice).
      const t = cart.trade.approved && !intl ? cart.trade.account : null;
      return t ? { ...base, company: base.company || t.businessName, taxId: base.taxId || t.gstin } : base;
    },
  );
  const [errors, setErrors] = useState<Partial<Record<keyof AddressDraft, string>>>({});
  const [saveAddr, setSaveAddr] = useState(true);
  const [gift, setGift] = useState({ on: false, message: "", hidePrices: true, wrap: false });
  const [carrierId, setCarrierId] = useState<string | null>(pref?.carrierId || null);
  const [method, setMethod] = useState<PaymentMethod>(intl ? "intl_card" : pref?.payment === "cod" ? "cod" : "upi");
  const [bankId, setBankId] = useState(config.emi.banks[0]?.id ?? "");
  const [tenure, setTenure] = useState<number | null>(null);
  const [payLaterId, setPayLaterId] = useState(config.emi.payLater[0]?.id ?? "");
  const [dutiesAck, setDutiesAck] = useState(false);
  const [payErr, setPayErr] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [soldOut, setSoldOut] = useState<PricedLine[] | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // ---------- Derived pricing ----------
  const net = cart.subtotal - cart.discount;
  const pin = !intl ? checkPin(addr.postal.trim()) : null;
  const quotes = pin?.ok ? quoteCarriers(config.carriers, { weightGrams: cart.weightGrams, valueInr: net, payment: "prepaid", metro: pin.metro }, config.shipping) : [];
  const quote = quotes.find((q) => q.carrier.id === carrierId) ?? quotes.find((q) => q.cheapest) ?? null;
  const zone = intl ? config.zones.find((z) => z.id === ctry.zone) ?? null : null;
  const shippingInr = intl ? (zone ? zoneRate(zone, cart.weightGrams) : 0) : quote ? quote.chargeInr : net >= config.shipping.freeAboveInr ? 0 : config.shipping.flatBelowInr;
  const codReason = intl
    ? "Cash on delivery is for Indian addresses only."
    : codBlockReason(config.cod, { valueInr: net, collections: cart.collections, pin: pin?.ok ? addr.postal : undefined, collectionNames: config.collectionNames }) ??
      (quote && !quote.codAvailable ? `${quote.carrier.name} doesn't collect cash. Pick another courier under Delivery to pay by COD.` : null);
  const codFee = method === "cod" && !codReason && quote ? quote.codFeeInr : 0;
  const supply = intl ? "export" : addr.region === "Karnataka" ? "intra" : "inter";
  const totals = computeTotals({
    lines: cart.lines.map((l) => ({ key: l.key, name: l.name, qty: l.qty, amount: l.amount, hsn: l.meta?.hsn ?? "8714", gstRate: l.meta?.gstRate ?? 18 })),
    discount: cart.coupon?.ok ? { amount: cart.coupon.discount, eligibleKeys: cart.coupon.eligibleKeys } : null,
    shipping: shippingInr,
    codFee,
    giftWrap: gift.on && gift.wrap,
    supply,
  });
  const chargeCurrency = intl ? currency : INR;
  const fmt = (n: number) => formatMoney(n, chargeCurrency);
  const bank = config.emi.banks.find((b) => b.id === bankId) ?? config.emi.banks[0];
  const emi = emiPlans(totals.total, cart.collections, config.emi, bank.annualRatePercent);
  const chosenTenure = tenure ?? emi.plans.find((p) => p.noCost)?.tenure ?? 6;
  const plan = emi.plans.find((p) => p.tenure === chosenTenure) ?? emi.plans[0];

  // ---------- Steps ----------
  const submitContact = () => {
    if (!validEmail(email)) return setEmailErr("Enter an email address for the order confirmation.");
    setEmailErr(null);
    setStep(2);
  };
  const submitAddress = () => {
    const e = validateAddress(addr, ctry);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`ad-${Object.keys(e)[0] === "region" ? "region" : Object.keys(e)[0] === "taxId" ? "tax" : Object.keys(e)[0]}`)?.focus();
      return;
    }
    setStep(3);
  };
  const submitShipping = () => {
    if (!intl && quote) {
      setCarrierId(quote.carrier.id);
      shipPrefStore.set({ pin: addr.postal, carrierId: quote.carrier.id, payment: method === "cod" ? "cod" : "prepaid" });
    }
    setStep(4);
  };
  const onCountry = (code: string) => {
    setCountry(code);
    setAddr((a) => ({ ...a, postal: "", region: "", taxId: "", line1: savedId ? "" : a.line1, line2: savedId ? "" : a.line2, city: savedId ? "" : a.city }));
    setSavedId(null);
    setErrors({});
    setMethod(code === "IN" ? "upi" : "intl_card");
  };

  // ---------- Place order ----------
  const place = () => {
    setPayErr(null);
    const fresh = priceLines(cartStore.read(), config, stockOverrideStore.read(), cart.trade.approved);
    const bad = fresh.filter((l) => l.issue?.blocking);
    if (bad.length) return setSoldOut(bad);
    if (method === "cod" && codReason) return setPayErr(`COD isn't available: ${codReason}`);
    if (method === "emi" && !emi.eligible) return setPayErr(`EMI not available below ${fmt(config.emi.minInr)}. Choose another method.`);
    if (method === "paylater" && !config.emi.payLater.some((p) => p.id === payLaterId && totals.total <= p.maxInr)) return setPayErr("This Pay Later option doesn't cover the order total. Choose another.");
    if (intl && !dutiesAck) return setPayErr("Please confirm that you'll pay any import duties on delivery.");
    setPlacing(true);

    const now = new Date();
    const id = `ord_${now.getTime().toString(36)}`;
    const cod = method === "cod";
    const pl = config.emi.payLater.find((p) => p.id === payLaterId);
    const order: Order = {
      id,
      number: nextOrderNumber(),
      createdAt: now.toISOString(),
      email: email.trim().toLowerCase(),
      phone: `${ctry.phoneCode} ${addr.phone}`,
      guest: !account,
      lines: cart.lines.map((l) => ({
        key: l.key, slug: l.slug, name: l.name, brandName: l.brandName, image: l.image, variantLabel: l.variantLabel, qty: l.qty,
        unitInr: l.unit, mrpInr: l.price, hsn: l.meta?.hsn ?? "8714", gstRate: l.meta?.gstRate ?? 18, collection: l.meta?.collection ?? "", weightGrams: l.meta?.weightGrams ?? 500,
      })),
      address: {
        name: addr.name.trim(), company: addr.company.trim() || undefined, line1: addr.line1.trim(), line2: addr.line2.trim() || undefined, city: addr.city.trim(),
        region: addr.region || undefined, postal: addr.postal.trim(), country: ctry.code, countryName: ctry.name, phone: `${ctry.phoneCode} ${addr.phone}`, taxId: addr.taxId.trim() || undefined,
      },
      gift: gift.on ? { message: gift.message.trim(), hidePrices: gift.hidePrices, wrap: gift.wrap } : null,
      shipping: intl
        ? { type: "international", carrierName: "International tracked (zone rate)", etaMin: parseInt(zone?.etaDays ?? "7", 10), etaMax: parseInt((zone?.etaDays ?? "7–14").split("–")[1] ?? "14", 10), chargeInr: shippingInr, zoneName: zone?.name }
        : { type: "domestic", carrierId: quote?.carrier.id, carrierName: quote?.carrier.name ?? "Standard", etaMin: quote?.etaMin ?? 3, etaMax: quote?.etaMax ?? 6, chargeInr: shippingInr },
      payment: {
        method,
        status: cod ? "cod" : "unpaid",
        attempts: [],
        detail: method === "emi" ? `${bank.name} · ${plan.tenure} months${plan.noCost ? " · no-cost" : ""}` : method === "paylater" ? pl?.name : undefined,
        emi: method === "emi" ? { bank: bank.name, tenure: plan.tenure, monthly: plan.monthly, noCost: plan.noCost, interest: plan.interest } : undefined,
      },
      coupon: cart.coupon?.ok ? { code: cart.coupon.coupon.code, discountInr: cart.coupon.discount } : null,
      trade: cart.trade.approved && cart.trade.account
        ? { businessName: cart.trade.account.businessName, gstin: cart.trade.account.gstin, savingsInr: cart.trade.savings, tierKeys: cart.lines.filter((l) => l.trade?.applied).map((l) => l.key) }
        : undefined,
      totals,
      currency: { code: chargeCurrency.code, ratePerInr: chargeCurrency.ratePerInr, symbol: chargeCurrency.symbol, locale: chargeCurrency.locale, decimals: chargeCurrency.decimals },
      status: cod ? "cod_confirmed" : "awaiting_payment",
      holdUntil: cod ? undefined : new Date(now.getTime() + HOLD_MINUTES * 60000).toISOString(),
      events: [
        { at: now.toISOString(), who: "shopper", text: `Order placed${account ? "" : " as a guest"} · ${METHOD_LABEL[method]}${marketing ? " · opted in to offers" : ""}.` },
        cod
          ? { at: now.toISOString(), who: "store", text: "COD order confirmed. Stock committed.", tone: "ok" }
          : { at: now.toISOString(), who: "store", text: `Stock held for ${HOLD_MINUTES} minutes while the shopper pays.` },
      ],
      fulfilment: { stage: cod ? 1 : 0, stageTimes: cod ? [now.toISOString(), now.toISOString()] : [now.toISOString()] },
    };
    saveOrder(order);
    if (account && saveAddr && !savedId) {
      addressStore.set((prev) => {
        const list = prev[account.id] ?? [];
        const a: Address = { id: `addr-${now.getTime()}`, label: list.length ? "Other" : "Home", name: order.address.name, line1: order.address.line1, line2: order.address.line2 ?? "", city: order.address.city, state: order.address.region ?? "", pin: order.address.postal, country: ctry.code, phone: order.address.phone, default: list.length === 0 };
        return { ...prev, [account.id]: [...list, a] };
      });
    }
    if (cod) mailOrderConfirmation(order);
    onPlaced(id);
    router.push(cod ? `/checkout/confirmation/${id}` : `/pay/${id}`);
    // Clear after navigation starts so the page doesn't flash the empty state.
    setTimeout(() => {
      cart.clearCart();
      applyCoupon(null);
    }, 0);
  };

  const fixSoldOut = () => {
    for (const l of soldOut ?? []) {
      if (l.issue?.kind === "short") cart.setQty(l.key, l.issue.stock);
      else cart.removeLine(l.key);
    }
    setSoldOut(null);
  };

  const summary = (
    <Summary
      lines={cart.lines}
      totals={totals}
      fmt={fmt}
      shippingLabel={intl ? zone?.name ?? "International" : quote ? `${quote.carrier.name} · by ${deliveryDate(quote.etaMax)}` : "Enter your PIN code"}
      shippingKnown={intl || !!quote}
      stateName={addr.region}
      notice={
        intl
          ? `Charged in ${chargeCurrency.code} at a fixed demo rate (₹1 = ${chargeCurrency.symbol}${chargeCurrency.ratePerInr}).`
          : currency.code !== "INR"
            ? "Orders to India are charged in INR."
            : null
      }
      emiLine={method === "emi" && emi.eligible ? `${fmt(plan.monthly)}/month × ${plan.tenure}${plan.noCost ? " · no-cost" : ""}` : null}
    />
  );

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-10 pt-5 md:px-6 md:pt-8">
      {/* Mobile summary toggle */}
      <div className="mb-4 rounded-lg border border-line bg-surface lg:hidden">
        <button type="button" onClick={() => setSummaryOpen((v) => !v)} aria-expanded={summaryOpen} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm font-semibold">
          <span className="inline-flex items-center gap-1.5 text-brand">{summaryOpen ? "Hide" : "Show"} order summary <ChevronDown className={cn("size-4 transition-transform", summaryOpen && "rotate-180")} /></span>
          <span className="nums font-tech text-lg"><MoneyText value={fmt(totals.total)} /></span>
        </button>
        {summaryOpen && <div className="border-t border-line p-4">{summary}</div>}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px] lg:gap-10">
        <div className="space-y-3">
          <h1 className="sr-only">Checkout</h1>

          {/* 1. Contact */}
          <Step n={1} title="Contact" active={step === 1} done={step > 1} onEdit={() => setStep(1)} summary={<>{email}{account && <span className="text-ink-3"> · signed in</span>}</>}>
            {account ? (
              <p className="text-sm text-ink-2">
                Signed in as <b className="text-ink">{account.name}</b>{account.email ? ` (${account.email})` : ""}.{" "}
                <button type="button" className="font-semibold text-brand hover:underline" onClick={() => signOut()}>Not you? Sign out</button>
              </p>
            ) : (
              <p className="text-sm text-ink-2">
                Checking out as a guest. <Link href="/account/login?next=/checkout" className="font-semibold text-brand hover:underline">Sign in</Link> for saved addresses, or set a password after you order.
              </p>
            )}
            <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); submitContact(); }}>
              <Field id="co-email" label="Email" error={emailErr} hint="Order confirmation and GST invoice go here.">
                <TextInput id="co-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" invalid={!!emailErr} />
              </Field>
              <Checkbox id="co-mkt" checked={marketing} onChange={setMarketing}>Email me new launches and offers (no spam, unsubscribe any time)</Checkbox>
              <Button type="submit" size="lg" className="w-full sm:w-auto">Continue to address</Button>
            </form>
          </Step>

          {/* 2. Address and gift */}
          <Step
            n={2}
            title="Delivery address"
            active={step === 2}
            done={step > 2}
            onEdit={() => setStep(2)}
            summary={<>{addr.name}, {addr.line1}, {addr.city} {addr.postal}, {ctry.name}{gift.on && <span className="text-brand"> · gift</span>}</>}
          >
            {savedHere.length > 0 && (
              <fieldset className="mb-5">
                <legend className="mb-2 text-sm font-semibold">Saved addresses</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {savedHere.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={savedId === s.id}
                      onClick={() => { setSavedId(s.id); setAddr(fromSaved(s)); setErrors({}); }}
                      className={cn("rounded-md border p-3 text-left text-sm", savedId === s.id ? "border-brand bg-brand-tint/50" : "border-line hover:border-line-strong")}
                    >
                      <span className="flex items-center gap-2 font-semibold">{s.label}{s.default && <Badge>Default</Badge>}</span>
                      <span className="mt-1 block text-ink-2">{s.name}, {s.line1}, {s.city} {s.pin}</span>
                    </button>
                  ))}
                  <button type="button" aria-pressed={savedId === null} onClick={() => { setSavedId(null); setAddr({ ...emptyAddress, name: account?.name ?? "" }); }} className={cn("rounded-md border border-dashed p-3 text-left text-sm font-semibold", savedId === null ? "border-brand text-brand" : "border-line-strong text-ink-2 hover:text-brand")}>
                    + New address
                  </button>
                </div>
              </fieldset>
            )}
            <form onSubmit={(e) => { e.preventDefault(); submitAddress(); }} noValidate>
              <AddressForm country={ctry} countries={countries} onCountry={onCountry} value={addr} onChange={(a) => { setAddr(a); if (savedId) setSavedId(null); }} errors={errors} />
              {account && !savedId && <Checkbox id="co-save" className="mt-4" checked={saveAddr} onChange={setSaveAddr}>Save this address to my account</Checkbox>}

              <div className="mt-5 rounded-md border border-line p-4">
                <Checkbox id="co-gift" checked={gift.on} onChange={(v) => setGift((g) => ({ ...g, on: v }))}>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-ink"><Gift className="size-4 text-brand" /> This is a gift</span>
                </Checkbox>
                {gift.on && (
                  <div className="mt-3 space-y-3 pl-6" data-testid="gift-options">
                    <Field id="co-gift-msg" label="Gift message" optional hint={`${gift.message.length}/200 · printed on a card in the box`}>
                      <textarea id="co-gift-msg" value={gift.message} maxLength={200} rows={3} onChange={(e) => setGift((g) => ({ ...g, message: e.target.value }))} className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-[0.9375rem]" placeholder="Happy riding! Enjoy the new exhaust." />
                    </Field>
                    <Checkbox id="co-gift-hide" checked={gift.hidePrices} onChange={(v) => setGift((g) => ({ ...g, hidePrices: v }))}>Hide prices on the packing slip (the GST invoice is emailed to you)</Checkbox>
                    <Checkbox id="co-gift-wrap" checked={gift.wrap} onChange={(v) => setGift((g) => ({ ...g, wrap: v }))}><span className="nums">Gift wrap in Neomoto kraft paper (+{fmt(GIFT_WRAP_INR)})</span></Checkbox>
                  </div>
                )}
              </div>
              <Button type="submit" size="lg" className="mt-5 w-full sm:w-auto">Continue to delivery</Button>
            </form>
          </Step>

          {/* 3. Delivery */}
          <Step
            n={3}
            title="Delivery"
            active={step === 3}
            done={step > 3}
            onEdit={() => setStep(3)}
            summary={intl ? `${zone?.name ?? ""} · ${fmt(shippingInr)}` : quote ? `${quote.carrier.name} · by ${deliveryDate(quote.etaMax)} · ${quote.chargeInr === 0 ? "Free" : fmt(quote.chargeInr)}` : ""}
          >
            {intl ? (
              <div className="text-sm" data-testid="intl-shipping">
                <div className="flex items-start justify-between gap-3 rounded-md border border-brand bg-brand-tint/40 p-4">
                  <div>
                    <p className="flex items-center gap-2 font-semibold"><Globe2 className="size-4 text-brand" /> Tracked international delivery to {ctry.name}</p>
                    <p className="mt-0.5 text-ink-3">{zone?.name} · {zone?.etaDays} business days · {(cart.weightGrams / 1000).toFixed(1)} kg</p>
                  </div>
                  <p className="nums shrink-0 font-tech text-lg font-bold"><MoneyText value={fmt(shippingInr)} /></p>
                </div>
                <p className="mt-3 rounded-md border border-warning/30 bg-warning-tint px-3 py-2.5 text-ink" data-testid="duties-notice">
                  <b>Import duties are paid by you on delivery.</b> {config.dutiesNotice.replace(/^International orders ship DDU: the buyer pays any import duties and taxes on delivery\. /, "")}
                </p>
                <p className="mt-2 text-xs text-ink-3">One flat zone rate from our settings (no live international rates). Courier comparison is for Indian addresses.</p>
              </div>
            ) : (
              <div>
                <p className="text-sm text-ink-2">
                  Three couriers to <b className="nums text-ink">{addr.postal}</b>{pin?.ok && pin.metro ? " (metro)" : ""} for {(cart.weightGrams / 1000).toFixed(1)} kg. <Badge tone="demo">Demo rates</Badge>
                </p>
                <ul className="mt-3 space-y-2" role="radiogroup" aria-label="Courier">
                  {quotes.map((q) => {
                    const on = quote?.carrier.id === q.carrier.id;
                    return (
                      <li key={q.carrier.id}>
                        <button type="button" role="radio" aria-checked={on} onClick={() => setCarrierId(q.carrier.id)} data-testid={`carrier-${q.carrier.id}`} className={cn("flex w-full items-center gap-3 rounded-md border p-3.5 text-left transition-colors", on ? "border-brand bg-brand-tint/50" : "border-line hover:border-line-strong")}>
                          <Radio on={on} />
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold">{q.carrier.name}</span>
                              {q.cheapest && <Badge tone="success">Cheapest</Badge>}
                              {q.fastest && <Badge tone="info"><Zap className="size-3" />Fastest</Badge>}
                              {!q.carrier.supportsCod && <Badge>No COD</Badge>}
                            </span>
                            <span className="mt-0.5 block text-xs text-ink-3">Get it by <b className="text-ink-2">{deliveryDate(q.etaMax)}</b> · {q.etaMin}–{q.etaMax} days · ★ {q.carrier.reliability}</span>
                          </span>
                          <span className="nums shrink-0 font-semibold">{q.chargeInr === 0 ? <span className="text-success">Free</span> : fmt(q.chargeInr)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="nums mt-2 text-xs text-ink-3">
                  {net >= config.shipping.freeAboveInr ? `Standard delivery is free over ${fmt(config.shipping.freeAboveInr)}; faster couriers add the difference.` : `Flat ${fmt(config.shipping.flatBelowInr)} below ${fmt(config.shipping.freeAboveInr)}; faster couriers add the difference.`}
                  {pref?.pin === addr.postal && pref.carrierId ? " Pre-selected from your product-page estimate." : ""}
                </p>
              </div>
            )}
            <Button size="lg" className="mt-5 w-full sm:w-auto" onClick={submitShipping}>Continue to payment</Button>
          </Step>

          {/* 4. Payment */}
          <Step n={4} title="Payment" active={step === 4} done={false} onEdit={() => setStep(4)} summary={null}>
            <PaymentOptions
              intl={intl}
              method={method}
              setMethod={(m) => { setMethod(m); setPayErr(null); }}
              fmt={fmt}
              total={totals.total}
              codReason={codReason}
              codFeeInr={quote?.codFeeInr ?? 0}
              codRules={{ minInr: config.cod.minInr, maxInr: config.cod.maxInr, blocked: config.cod.blockedCollections.map((c) => config.collectionNames[c]?.toLowerCase() ?? c).join(" or ") }}
              onChangeCourier={() => setStep(3)}
              emi={{ settings: config.emi, bankId, setBankId: (b) => { setBankId(b); setTenure(null); }, plans: emi, tenure: chosenTenure, setTenure }}
              payLater={{ id: payLaterId, setId: setPayLaterId }}
              currencyCode={chargeCurrency.code}
            />
            {intl && (
              <Checkbox id="co-duties" className="mt-4 rounded-md border border-warning/30 bg-warning-tint p-3 !text-ink" checked={dutiesAck} onChange={setDutiesAck}>
                I understand that import duties and taxes in {ctry.name} are not included and are paid by me on delivery.
              </Checkbox>
            )}
            {payErr && <p className="mt-4 rounded-md bg-danger-tint px-3 py-2 text-sm font-semibold text-danger" role="alert">{payErr}</p>}
            {cart.blocking.length > 0 && <p className="mt-4 rounded-md bg-danger-tint px-3 py-2 text-sm font-semibold text-danger" role="alert">An item in your cart has a stock problem. See the summary.</p>}
            <Button size="lg" className="mt-5 w-full" loading={placing} onClick={place} data-testid="place-order">
              {method === "cod" ? `Place COD order · ${fmt(totals.total)}` : `Pay ${fmt(totals.total)}`}
            </Button>
            <p className="mt-2 text-center text-xs text-ink-3">
              {method === "cod" ? "No payment now. Pay the courier in cash or UPI." : "You'll finish on the demo payment gateway. No real money moves."} By placing the order you accept the{" "}
              <Link href="/policies/terms" className="underline">terms</Link>.
            </p>
          </Step>

          <DemoControls lines={cart.lines} />
        </div>

        <aside className="hidden rounded-lg border border-line bg-surface p-5 lg:sticky lg:top-6 lg:block" aria-label="Order summary">
          {summary}
        </aside>
      </div>

      <Modal open={!!soldOut} onClose={() => setSoldOut(null)} title="Stock changed while you were checking out" size="sm"
        footer={<div className="flex flex-wrap justify-end gap-2"><Link href="/cart" className={buttonClass("secondary", "md")}>Back to cart</Link><Button onClick={fixSoldOut}>Update cart and continue</Button></div>}>
        <div className="space-y-3 text-sm" data-testid="soldout-modal">
          <p className="text-ink-2">Another shopper bought the last units before you paid. Nothing was charged.</p>
          <ul className="space-y-2">
            {soldOut?.map((l) => (
              <li key={l.key} className="flex items-start gap-2 rounded-md bg-danger-tint p-2.5">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" />
                <span><b>{l.name}</b>{l.variantLabel ? ` (${l.variantLabel})` : ""}: {l.issue?.kind === "short" ? `only ${l.issue.stock} left, quantity will be reduced.` : "sold out, it will be removed."}</span>
              </li>
            ))}
          </ul>
        </div>
      </Modal>
    </div>
  );
}

function Radio({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-full border-2", on ? "border-brand" : "border-line-strong")}>
      {on && <span className="size-2 rounded-full bg-brand" />}
    </span>
  );
}
export { Radio };

function Step({ n, title, active, done, onEdit, summary, children }: { n: number; title: string; active: boolean; done: boolean; onEdit: () => void; summary: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-lg border bg-surface", active ? "border-ink/70 shadow-pop" : "border-line")} aria-labelledby={`step-${n}`}>
      <div className="flex items-center gap-3 px-4 py-3.5 md:px-5">
        <span className={cn("nums grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold", done ? "bg-success text-white" : active ? "bg-brand text-white" : "bg-sunken text-ink-3")}>
          {done ? <Check className="size-4" /> : n}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`step-${n}`} className={cn("font-sans text-base font-semibold", !active && !done && "text-ink-3")}>{title}</h2>
          {done && summary && <p className="truncate text-sm text-ink-2">{summary}</p>}
        </div>
        {done && (
          <button type="button" onClick={onEdit} className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm font-semibold text-brand hover:bg-brand-tint">
            <Pencil className="size-3.5" /> Edit
          </button>
        )}
      </div>
      {active && <div className="border-t border-line px-4 pb-5 pt-4 md:px-5">{children}</div>}
    </section>
  );
}

function Summary({
  lines,
  totals,
  fmt,
  shippingLabel,
  shippingKnown,
  stateName,
  notice,
  emiLine,
}: {
  lines: PricedLine[];
  totals: ReturnType<typeof computeTotals>;
  fmt: (n: number) => string;
  shippingLabel: string;
  shippingKnown: boolean;
  stateName: string;
  notice: string | null;
  emiLine: string | null;
}) {
  const [gstOpen, setGstOpen] = useState(false);
  return (
    <div>
      <h2 className="font-sans text-base font-semibold">Order summary</h2>
      <ul className="mt-3 space-y-3">
        {lines.map((l) => (
          <li key={l.key} className="flex gap-3">
            <span className="relative size-14 shrink-0 rounded-md border border-line bg-surface">
              <Image src={l.image} unoptimized={l.image.endsWith(".svg")} alt="" fill sizes="56px" className="object-contain p-1" />
              <span className="nums absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ink text-[0.6875rem] font-bold text-white">{l.qty}</span>
            </span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="line-clamp-2 font-semibold leading-snug">{l.name}</span>
              {l.variantLabel && <span className="block text-xs text-ink-3">{l.variantLabel}</span>}
              {l.trade?.applied && <span className="mt-0.5 block text-xs font-semibold text-success" data-testid="summary-trade">Trade price · {fmt(l.unit)}/unit</span>}
              {l.issue?.blocking && <span className="mt-0.5 block text-xs font-semibold text-danger">{l.issue.kind === "soldout" ? "Sold out" : `Only ${l.issue.stock} left`}</span>}
            </span>
            <span className="nums shrink-0 text-sm font-semibold">{fmt(l.amount)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 border-t border-line pt-4"><CouponBox compact showHints={false} /></div>
      <dl className="nums mt-4 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd>{fmt(totals.subtotal)}</dd></div>
        {totals.discount > 0 && <div className="flex justify-between text-success"><dt>Coupon</dt><dd>−{fmt(totals.discount)}</dd></div>}
        <div className="flex justify-between gap-3">
          <dt className="min-w-0 text-ink-2">Shipping<span className="block truncate text-xs text-ink-3" data-testid="summary-carrier">{shippingLabel}</span></dt>
          <dd className={totals.shipping === 0 && shippingKnown ? "font-semibold text-success" : ""}>{!shippingKnown ? "—" : totals.shipping === 0 ? "Free" : fmt(totals.shipping)}</dd>
        </div>
        {totals.codFee > 0 && <div className="flex justify-between"><dt className="text-ink-2">COD fee</dt><dd>{fmt(totals.codFee)}</dd></div>}
        {totals.giftWrap > 0 && <div className="flex justify-between"><dt className="text-ink-2">Gift wrap</dt><dd>{fmt(totals.giftWrap)}</dd></div>}
        <div aria-hidden className="rule-ticks h-[5px]" />
        <div className="flex items-baseline justify-between pt-1">
          <dt className="font-semibold">Total</dt>
          <dd className="font-tech text-2xl font-bold" data-testid="summary-total"><MoneyText value={fmt(totals.total)} /></dd>
        </div>
        {emiLine && <div className="flex justify-between text-xs text-ink-2"><dt>EMI</dt><dd>{emiLine}</dd></div>}
      </dl>
      <button type="button" onClick={() => setGstOpen((v) => !v)} aria-expanded={gstOpen} className="nums mt-2 inline-flex items-center gap-1 text-xs font-semibold text-ink-2 hover:text-brand">
        {totals.supply === "export" ? "Export · GST zero-rated" : `Includes GST of ₹${totals.tax.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} <ChevronDown className={cn("size-3.5 transition-transform", gstOpen && "rotate-180")} />
      </button>
      {gstOpen && <div className="mt-2 rounded-md bg-sunken p-3"><GstBreakdown totals={totals} stateName={stateName} /></div>}
      {notice && <p className="mt-3 rounded-md bg-info-tint px-3 py-2 text-xs text-info">{notice}</p>}
    </div>
  );
}

/** Button-driven demo for C4 "sold out during checkout": make the first cart line sell out right now. */
function DemoControls({ lines }: { lines: PricedLine[] }) {
  const overrides = stockOverrideStore.useValue();
  const any = Object.keys(overrides).length > 0;
  const first = lines[0];
  return (
    <details className="rounded-lg border border-dashed border-info/40 bg-info-tint/40 px-4 py-3 text-sm">
      <summary className="flex cursor-pointer items-center gap-2 font-semibold text-info"><FlaskConical className="size-4" /> Demo controls</summary>
      <div className="mt-3 flex flex-wrap gap-2">
        {first && (
          <Button size="sm" variant="secondary" onClick={() => stockOverrideStore.set((o) => ({ ...o, [first.key]: 0 }))} data-testid="demo-sellout">
            Another shopper buys the last {first.name.split(" ").slice(0, 3).join(" ")}
          </Button>
        )}
        {any && <Button size="sm" variant="ghost" onClick={() => stockOverrideStore.set({})}>Reset demo stock</Button>}
        <Link href="/demo/failure-scenarios" className={buttonClass("link", "sm")}>All failure scenarios</Link>
      </div>
    </details>
  );
}
