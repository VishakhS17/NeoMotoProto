"use client";
// Seeded demo users (data/users.json, passed in from the server). Signing in as one creates the local
// account on first use, with its saved addresses and a short order history so the account pages aren't empty.
import type { CommerceConfig } from "@/lib/commerce-types";
import type { Address } from "@/lib/types";
import { accountsStore, addressStore, encodePw, newAccount, normEmail, normPhone, signIn, upsertAccount, type Account, type Session } from "@/lib/auth";
import { ordersStore } from "@/lib/orders";
import { createDemoOrder } from "@/lib/demo-orders";
import { updateOrder } from "@/lib/orders";
import { tradeStore } from "@/lib/demo-stores";

export type DemoUserLite = {
  id: string;
  name: string;
  email: string;
  phone: string;
  demoPassword: string;
  addresses: Address[];
  trade: boolean;
  tradeAccount?: { businessName: string; gstin: string; tier: string };
};

export function matchDemoUser(users: DemoUserLite[], idOrContact: string, password?: string): DemoUserLite | null {
  const v = idOrContact.trim();
  const u = users.find((x) => x.email === normEmail(v) || (normPhone(v).length === 10 && normPhone(x.phone) === normPhone(v)));
  if (!u) return null;
  if (password != null && password !== u.demoPassword) return null;
  return u;
}

export function ensureDemoAccount(u: DemoUserLite, config: CommerceConfig): Account {
  let a = accountsStore.read().find((x) => x.email === u.email) ?? null;
  if (!a) {
    a = newAccount({ name: u.name, email: u.email, phone: normPhone(u.phone), pw: encodePw(u.demoPassword), methods: ["password", "email-otp"], demoUser: u.id, bike: u.id === "u-demo-rider" ? "KTM 390 Duke" : undefined, createdAt: "2026-03-14T10:00:00+05:30" });
    upsertAccount(a);
  }
  const acc = a;
  if (!(addressStore.read()[acc.id]?.length) && u.addresses.length) addressStore.set((prev) => ({ ...prev, [acc.id]: u.addresses }));
  if (u.id === "u-demo-rider" && !ordersStore.read().some((o) => o.email === u.email)) {
    const first = createDemoOrder(config, { items: [{ slug: "neo-mx-exhaust-ktm" }], method: "card", status: "paid", stage: 5, email: u.email, name: u.name, daysAgo: 12 });
    const second = createDemoOrder(config, { items: [{ slug: "mobile-phone-holder-rock-solid" }, { slug: "ktm-cnc-tank-cap" }], method: "upi", status: "paid", stage: 3, email: u.email, name: u.name, daysAgo: 2, carrierId: "roadrunner" });
    for (const o of [first, second]) updateOrder(o.id, (x) => ({ ...x, guest: false, demo: false, address: { ...x.address, line1: u.addresses[0]?.line1 ?? x.address.line1, line2: u.addresses[0]?.line2, postal: u.addresses[0]?.pin ?? x.address.postal } }));
  }
  return acc;
}

export function signInDemo(u: DemoUserLite, config: CommerceConfig, via: NonNullable<Session>["via"] = "password") {
  const a = ensureDemoAccount(u, config);
  signIn(a, via);
  // A1: the seeded trade user arrives with an approved trade account.
  if (u.tradeAccount) tradeStore.set({ status: "approved", businessName: u.tradeAccount.businessName, gstin: u.tradeAccount.gstin, email: u.email, tier: u.tradeAccount.tier, approvedAt: "2026-06-01T10:00:00+05:30" });
  return a;
}
