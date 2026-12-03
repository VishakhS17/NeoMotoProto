"use client";
import { useState } from "react";
import { Globe2, MapPin, Truck, Zap } from "lucide-react";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { Badge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/format";
import type { Carrier, Zone } from "@/lib/types";
import { checkPin, codBlockReason, deliveryDate, quoteCarriers, zoneRate, type CodRules, type ShippingRules } from "@/lib/shipping";
import { shipPrefStore } from "@/lib/demo-stores";
import { MoneyText } from "@/components/ui/Price";

/**
 * A4 (India): three mock courier quotes by PIN code, weight and payment type, tagged cheapest and fastest.
 * I1 (abroad): the zone's flat rate and the "buyer pays import duties" notice. Courier comparison stays domestic.
 */
export function DeliveryEstimator({
  weightGrams,
  valueInr,
  collection,
  collectionName,
  carriers,
  zones,
  shipping,
  cod,
  dutiesNotice,
}: {
  weightGrams: number;
  valueInr: number;
  collection: string;
  collectionName: string;
  carriers: Carrier[];
  zones: Zone[];
  shipping: ShippingRules;
  cod: CodRules;
  dutiesNotice: string;
}) {
  const { country, countries, setCountry, format } = useCurrency();
  const intl = country != null && country.code !== "IN";
  const pref = shipPrefStore.useValue();

  return (
    <section className="rounded-lg border border-line bg-surface" aria-labelledby="dl-h">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line px-4 py-3">
        <h2 id="dl-h" className="flex items-center gap-2 whitespace-nowrap font-sans text-[0.9375rem] font-semibold">
          {intl ? <Globe2 className="size-[18px] text-brand" /> : <Truck className="size-[18px] text-brand" />} Delivery
          <Badge tone="demo">Demo rates</Badge>
        </h2>
        <label className="flex items-center gap-1.5 text-sm text-ink-2">
          <span className="sr-only">Ship to</span>
          <select
            value={country?.code ?? "IN"}
            onChange={(e) => setCountry(e.target.value)}
            className="h-8 max-w-[10rem] rounded-md border border-line-strong bg-surface px-2 text-sm font-semibold text-ink"
            aria-label="Ship to country"
          >
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </label>
      </div>
      <div className="p-4">
        {intl ? (
          <Intl zone={zones.find((z) => z.id === country!.zone)} countryName={country!.name} weightGrams={weightGrams} dutiesNotice={dutiesNotice} format={format} />
        ) : (
          <Domestic
            key={pref?.pin ?? "none"}
            initialPin={pref?.pin ?? ""}
            initialCarrier={pref?.carrierId ?? null}
            initialPayment={pref?.payment ?? "prepaid"}
            {...{ weightGrams, valueInr, collection, collectionName, carriers, shipping, cod, format }}
          />
        )}
      </div>
    </section>
  );
}

function Intl({ zone, countryName, weightGrams, dutiesNotice, format }: { zone?: Zone; countryName: string; weightGrams: number; dutiesNotice: string; format: (n: number) => string }) {
  if (!zone) return <p className="text-sm text-ink-2">We don&apos;t ship to this country yet.</p>;
  const rate = zoneRate(zone, weightGrams);
  return (
    <div className="text-sm" data-testid="intl-estimate">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">Tracked international delivery to {countryName}</p>
          <p className="mt-0.5 text-ink-3">{zone.name} · {zone.etaDays} business days</p>
        </div>
        <p className="nums shrink-0 text-right">
          <span className="block font-tech text-lg font-bold text-ink"><MoneyText value={format(rate)} /></span>
          <span className="text-xs text-ink-3">{(weightGrams / 1000).toFixed(1)} kg</span>
        </p>
      </div>
      <p className="mt-3 rounded-md border border-warning/30 bg-warning-tint px-3 py-2.5 text-ink">
        <span className="font-semibold">Import duties are paid by you on delivery.</span> {dutiesNotice.replace(/^International orders ship DDU: the buyer pays any import duties and taxes on delivery\. /, "")}
      </p>
      <p className="mt-2 text-xs text-ink-3">One flat zone rate. Courier comparison and cash on delivery are for Indian addresses only.</p>
    </div>
  );
}

function Domestic({
  initialPin,
  initialCarrier,
  initialPayment,
  weightGrams,
  valueInr,
  collection,
  collectionName,
  carriers,
  shipping,
  cod,
  format,
}: {
  initialPin: string;
  initialCarrier: string | null;
  initialPayment: "prepaid" | "cod";
  weightGrams: number;
  valueInr: number;
  collection: string;
  collectionName: string;
  carriers: Carrier[];
  shipping: ShippingRules;
  cod: CodRules;
  format: (n: number) => string;
}) {
  const [input, setInput] = useState(initialPin);
  const [pin, setPin] = useState(initialPin);
  const [payment, setPayment] = useState<"prepaid" | "cod">(initialPayment);
  const [chosen, setChosen] = useState<string | null>(initialCarrier);
  const check = pin ? checkPin(pin) : null;
  const codReason = codBlockReason(cod, { valueInr, collections: [collection], pin: check?.ok ? pin : undefined, collectionNames: { [collection]: collectionName } });
  const pay = codReason ? "prepaid" : payment;
  const quotes = check?.ok ? quoteCarriers(carriers, { weightGrams, valueInr, payment: pay, metro: check.metro }, shipping) : [];
  const usable = quotes.filter((q) => pay === "prepaid" || q.codAvailable);
  const selected = usable.find((q) => q.carrier.id === chosen) ?? usable.find((q) => q.cheapest) ?? null;

  const save = (carrierId: string, p = pay) => {
    setChosen(carrierId);
    shipPrefStore.set({ pin, carrierId, payment: p });
  };

  return (
    <div className="text-sm">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setPin(input.trim());
          const c = checkPin(input.trim());
          if (c.ok) shipPrefStore.set({ pin: input.trim(), carrierId: chosen ?? "", payment: pay });
        }}
      >
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">PIN code</span>
          <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="Enter PIN code"
            aria-invalid={check != null && !check.ok}
            aria-describedby="pin-msg"
            className="nums h-11 w-full rounded-md border border-line-strong bg-surface pl-9 pr-3 text-[0.9375rem] text-ink"
          />
        </label>
        <button type="submit" className={buttonClass("secondary", "md", "!px-4")}>Check</button>
      </form>

      <div id="pin-msg" aria-live="polite">
        {!pin && <p className="mt-2 text-ink-3">Compare three couriers by speed and price. Try 560038 (metro), 682001, or 790001 (no COD).</p>}
        {check && !check.ok && <p className="mt-2 font-semibold text-danger">{check.reason}</p>}
      </div>

      {check?.ok && (
        <>
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="nums text-ink-2">
              To <span className="font-semibold text-ink">{pin}</span>{check.metro && " · metro"} · {(weightGrams / 1000).toFixed(1)} kg
            </p>
            <div role="radiogroup" aria-label="Payment type" className="inline-flex rounded-md border border-line-strong p-0.5">
              {(["prepaid", "cod"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={pay === p}
                  disabled={p === "cod" && !!codReason}
                  onClick={() => { setPayment(p); if (selected) save(selected.carrier.id, p); }}
                  className={cn("h-7 rounded px-2.5 text-xs font-semibold", pay === p ? "bg-ink text-white" : "text-ink-2 hover:text-ink", "disabled:text-ink-3/60 disabled:line-through")}
                >
                  {p === "prepaid" ? "Prepaid" : "COD"}
                </button>
              ))}
            </div>
          </div>
          {codReason && <p className="mt-2 rounded-md bg-sunken px-3 py-2 text-xs text-ink-2" data-testid="cod-reason"><span className="font-semibold text-ink">COD unavailable:</span> {codReason}</p>}

          <ul className="mt-3 space-y-2" role="radiogroup" aria-label="Courier options">
            {quotes.map((q) => {
              const ok = pay === "prepaid" || q.codAvailable;
              const on = ok && selected?.carrier.id === q.carrier.id;
              return (
                <li key={q.carrier.id}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={!ok}
                    onClick={() => save(q.carrier.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-md border p-3 text-left transition-colors",
                      on ? "border-brand bg-brand-tint/50" : "border-line hover:border-line-strong",
                      !ok && "opacity-55",
                    )}
                  >
                    <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-full border-2", on ? "border-brand" : "border-line-strong")}>
                      {on && <span className="size-2 rounded-full bg-brand" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-ink">{q.carrier.name}</span>
                        {q.cheapest && <Badge tone="success">Cheapest</Badge>}
                        {q.fastest && <Badge tone="info"><Zap className="size-3" />Fastest</Badge>}
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-3">
                        {ok ? <>Get it by <span className="font-semibold text-ink-2">{deliveryDate(q.etaMax)}</span> · {q.etaMin}–{q.etaMax} days · ★ {q.carrier.reliability}</> : "No cash on delivery with this courier"}
                      </span>
                    </span>
                    <span className="nums shrink-0 text-right font-semibold text-ink">{ok ? (q.chargeInr === 0 ? <span className="text-success">Free</span> : format(q.chargeInr)) : "—"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="nums mt-2 text-xs text-ink-3">
            {valueInr >= shipping.freeAboveInr ? `Standard delivery is free over ${format(shipping.freeAboveInr)}; faster couriers add the difference.` : `Free standard delivery over ${format(shipping.freeAboveInr)}.`}
            {pay === "cod" && " COD fee included."} Your choice is saved for checkout.
          </p>
        </>
      )}
    </div>
  );
}
