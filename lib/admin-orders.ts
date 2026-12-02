"use client";
// M1 admin view of orders. The admin reads the same browser order store as the storefront (nm_orders),
// so orders placed in the demo appear here, plus a few seeded mock orders so the screens aren't empty.
import { useEffect } from "react";
import type { CommerceConfig } from "@/lib/commerce-types";
import { createLocalStore } from "@/lib/local-store";
import { makeDemoOrder } from "@/lib/demo-orders";
import { addEvent, ordersStore, saveOrder, TRACK_STAGES, updateOrder, type Order } from "@/lib/orders";
import { sendDemoMail } from "@/lib/demo-stores";

const seededStore = createLocalStore<boolean>("nm_admin_seeded", false);

const SEEDS: { name: string; city: string; region: string; postal: string; items: { slug: string; qty?: number }[]; method: Order["payment"]["method"]; status: Order["status"]; stage: number; daysAgo: number; carrierId?: string }[] = [
  { name: "Arjun Rao", city: "Bengaluru", region: "Karnataka", postal: "560038", items: [{ slug: "neo-performance-suspension-bear-650" }], method: "emi", status: "paid", stage: 1, daysAgo: 0 },
  { name: "Meera Iyer", city: "Chennai", region: "Tamil Nadu", postal: "600020", items: [{ slug: "neomoto-1390-headlight-duke" }, { slug: "ktm-cnc-tank-cap" }], method: "upi", status: "paid", stage: 2, daysAgo: 1 },
  { name: "Kabir Shah", city: "Mumbai", region: "Maharashtra", postal: "400050", items: [{ slug: "neo-mx-exhaust-ktm" }], method: "card", status: "paid", stage: 3, daysAgo: 2, carrierId: "primeair" },
  { name: "Rohit Menon", city: "Kochi", region: "Kerala", postal: "682020", items: [{ slug: "mobile-phone-holder-rock-solid" }, { slug: "mobile-phone-holder-navigator" }], method: "cod", status: "cod_confirmed", stage: 1, daysAgo: 1, carrierId: "roadrunner" },
  { name: "Priya Nair", city: "Hyderabad", region: "Telangana", postal: "500034", items: [{ slug: "asmax-f1-pro-intercom" }], method: "upi", status: "payment_failed", stage: 0, daysAgo: 0 },
  { name: "Vikram Singh", city: "New Delhi", region: "Delhi", postal: "110017", items: [{ slug: "ryan-handguard" }], method: "netbanking", status: "paid", stage: 5, daysAgo: 6 },
  { name: "Ananya Das", city: "Kolkata", region: "West Bengal", postal: "700019", items: [{ slug: "neomoto-radar-mirrors" }], method: "card", status: "paid", stage: 4, daysAgo: 3, carrierId: "swiftship" },
];

/** Seeds the admin with a few mock orders the first time it is opened in this browser. */
export function useAdminSeed(config: CommerceConfig) {
  useEffect(() => {
    if (seededStore.read()) return;
    seededStore.set(true);
    SEEDS.slice().reverse().forEach((s, i) => {
      const o = makeDemoOrder(config, { items: s.items, method: s.method, status: s.status, stage: s.stage, daysAgo: s.daysAgo, carrierId: s.carrierId, name: s.name, email: `${s.name.split(" ")[0].toLowerCase()}${i + 1}@example.com` });
      saveOrder({
        ...o,
        guest: false,
        createdAt: new Date(Date.parse(o.createdAt) - i * 3600000).toISOString(),
        address: { ...o.address, city: s.city, region: s.region, postal: s.postal, line1: "Demo address line", line2: undefined },
        events: s.status === "payment_failed" ? [...o.events, { at: o.createdAt, who: "gateway", text: "Attempt 1 failed: declined by the bank.", tone: "bad" }] : o.events,
      });
    });
  }, [config]);
}

export const isPaidOrder = (o: Order) => ["paid", "cod_confirmed"].includes(o.status) || o.payment.status === "paid";

/** Books the shipment with the courier (mock). `fail` simulates the courier API refusing it. */
export function pushToCourier(id: string, carrier: { id: string; name: string }, fail = false) {
  updateOrder(id, (o) => {
    if (fail) return addEvent({ ...o, fulfilment: { ...o.fulfilment, courierNote: `${carrier.name} booking failed (mock API timeout)` } }, { who: "admin", text: `Courier booking with ${carrier.name} failed: API timeout (simulated). Try again or pick another courier.`, tone: "bad" });
    const awb = `${carrier.id.slice(0, 3).toUpperCase()}${Math.floor(1e9 + Math.random() * 9e9)}`;
    const times = [...o.fulfilment.stageTimes];
    for (let i = 0; i <= 2; i++) times[i] = times[i] ?? new Date().toISOString();
    return addEvent(
      { ...o, shipping: { ...o.shipping, carrierId: carrier.id, carrierName: carrier.name }, fulfilment: { ...o.fulfilment, stage: Math.max(o.fulfilment.stage, 2), stageTimes: times, awb, courierNote: undefined } },
      { who: "admin", text: `Booked with ${carrier.name}. AWB ${awb}, pickup scheduled (mock). Order packed.`, tone: "ok" },
    );
  });
}

/** Manual tracking: staff type an AWB and move the shipment to a stage. Emails the shopper on Shipped. */
export function manualTracking(id: string, awb: string, stage: number, note: string) {
  updateOrder(id, (o) => {
    const times = [...o.fulfilment.stageTimes];
    for (let i = 0; i <= stage; i++) times[i] = times[i] ?? new Date().toISOString();
    const next = addEvent(
      { ...o, fulfilment: { ...o.fulfilment, stage, stageTimes: times, awb: awb || o.fulfilment.awb } },
      { who: "admin", text: `Tracking updated by staff: ${TRACK_STAGES[stage]}${awb ? ` · AWB ${awb}` : ""}${note ? ` · “${note}”` : ""}`, tone: "ok" },
    );
    if (stage === 3 && o.fulfilment.stage < 3) {
      sendDemoMail({ type: "shipping", to: o.email, subject: `${o.number} is on its way`, link: { label: "Track order", href: `/orders/${o.id}` }, body: `Your order left our Bengaluru workshop with ${o.shipping.carrierName}.\nAWB: ${awb || o.fulfilment.awb || "pending"}` });
    }
    return next;
  });
}

export function addNote(id: string, text: string) {
  updateOrder(id, (o) => addEvent(o, { who: "admin", text: `Note: ${text}` }));
}

export { ordersStore };
