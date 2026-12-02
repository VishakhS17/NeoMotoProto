"use client";
import Link from "next/link";
import { useCart } from "@/components/cart/useCart";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { InvoiceView } from "@/components/orders/Invoice";
import { Skeleton } from "@/components/ui/Skeleton";
import { STATES } from "@/lib/india";
import { computeTotals, priceLines, type PricedLine } from "@/lib/pricing";
import type { Order } from "@/lib/orders";
import type { CartLine } from "@/components/providers/ShopProvider";

const SAMPLE: { slug: string; qty: number }[] = [
  { slug: "neo-mx-exhaust-ktm", qty: 10 },
  { slug: "ktm-fork-cover", qty: 25 },
  { slug: "cnc-adjustable-foldable-lever-set", qty: 5 },
];

/**
 * A1 B2B invoice preview. Uses the shopper's trade-priced cart when there is one, otherwise a sample
 * trade order. Nothing is saved: the order object only exists for this render.
 */
export function B2BInvoicePreview() {
  const hydrated = useHydrated();
  const cart = useCart();
  if (!hydrated) return <div className="mx-auto max-w-[210mm] p-6"><Skeleton className="h-[60vh]" /></div>;

  const config = cart.config;
  const account = cart.trade.approved && cart.trade.account ? cart.trade.account : { businessName: "Demo Garage Pvt Ltd", gstin: "29ABCDE1234F1Z5", email: "trade@example.com" };
  const fromCart = cart.trade.approved && cart.lines.some((l) => l.trade?.applied);
  let lines: PricedLine[] = cart.lines;
  if (!fromCart) {
    const sample: CartLine[] = SAMPLE.flatMap(({ slug, qty }) => {
      const m = config.products[slug];
      if (!m) return [];
      const v = m.variants[0];
      return [{ key: v ? `${slug}:${v.id}` : slug, slug, name: m.name, brandName: m.brandName, image: m.image, price: v?.price ?? m.price, salePrice: v ? v.salePrice : m.salePrice, variantId: v?.id, variantLabel: v?.label, qty, maxPerOrder: 999, stock: 999 }];
    });
    lines = priceLines(sample, config, {}, true);
  }

  // Place of supply from the GSTIN's state code: same state as the store = CGST + SGST, otherwise IGST.
  const stateNo = account.gstin.slice(0, 2);
  const state = STATES.find((s) => s.code === stateNo)?.name ?? "Karnataka";
  const supply = stateNo === config.store.stateCode ? "intra" : "inter";
  const totals = computeTotals({
    lines: lines.map((l) => ({ key: l.key, name: l.name, qty: l.qty, amount: l.amount, hsn: l.meta?.hsn ?? "8714", gstRate: l.meta?.gstRate ?? 18 })),
    shipping: 0,
    supply,
  });
  const savings = lines.reduce((n, l) => n + (l.trade?.applied ? (l.trade.retailUnit - l.unit) * l.qty : 0), 0);
  const now = new Date().toISOString();
  const order: Order = {
    id: "preview",
    number: "NM-PREVIEW",
    createdAt: now,
    email: account.email,
    phone: "+91 90000 00002",
    guest: false,
    lines: lines.map((l) => ({ key: l.key, slug: l.slug, name: l.name, brandName: l.brandName, image: l.image, variantLabel: l.variantLabel, qty: l.qty, unitInr: l.unit, mrpInr: l.price, hsn: l.meta?.hsn ?? "8714", gstRate: l.meta?.gstRate ?? 18, collection: l.meta?.collection ?? "", weightGrams: l.meta?.weightGrams ?? 500 })),
    address: { name: "Accounts desk", company: account.businessName, line1: "Plot 3, Example Industrial Area", line2: "Peenya 2nd Stage", city: "Bengaluru", region: state, postal: "560058", country: "IN", countryName: "India", phone: "+91 90000 00002", taxId: account.gstin },
    gift: null,
    shipping: { type: "domestic", carrierName: "Trade freight (free above trade minimum)", etaMin: 2, etaMax: 4, chargeInr: 0 },
    payment: { method: "netbanking", status: "unpaid", attempts: [] },
    coupon: null,
    trade: { businessName: account.businessName, gstin: account.gstin, savingsInr: savings, tierKeys: lines.filter((l) => l.trade?.applied).map((l) => l.key) },
    totals,
    currency: { code: "INR", ratePerInr: 1, symbol: "₹", locale: "en-IN", decimals: 0 },
    status: "awaiting_payment",
    events: [],
    fulfilment: { stage: 0, stageTimes: [now] },
  };

  return (
    <InvoiceView
      o={order}
      store={config.store}
      back={{ href: "/wholesale", label: "Back to wholesale" }}
      banner={
        <p className="rounded-md bg-info-tint px-3 py-2 text-sm text-info" data-testid="b2b-preview-note">
          <b>Preview</b> · {fromCart ? "built from the trade-priced parts in your cart" : "a sample trade order (10 exhausts, 25 fork covers, 5 lever sets)"}. Not a real invoice; nothing is saved.{" "}
          {!cart.trade.approved && <Link href="/wholesale#apply" className="font-semibold underline">Apply for a trade account</Link>}
        </p>
      }
    />
  );
}
