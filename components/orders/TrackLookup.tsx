"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, PackageSearch } from "lucide-react";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";
import { money, ordersStore } from "@/lib/orders";
import { StatusBadge } from "./OrderParts";

/** Guest order lookup by order number and email or phone. */
export function TrackLookup() {
  const router = useRouter();
  const hydrated = useHydrated();
  const orders = ordersStore.useValue();
  const [num, setNum] = useState("");
  const [contact, setContact] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = num.trim().toUpperCase().replace(/^#/, "");
    const c = contact.trim().toLowerCase();
    const o = orders.find((x) => x.number === n || x.number === `NM${n}`);
    if (!o) return setErr(`No order ${n || ""} found. Order numbers look like NM10421.`);
    const digits = c.replace(/\D/g, "");
    if (o.email !== c && !(digits.length >= 10 && o.phone.replace(/\D/g, "").endsWith(digits.slice(-10)))) return setErr("That email or phone doesn't match the order.");
    router.push(`/orders/${o.id}`);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-5 md:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Track order" }]} />
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_1fr]">
        <div>
          <p className="eyebrow">Where&apos;s my part?</p>
          <h1 className="mt-1 text-[1.875rem] font-bold md:text-[2.5rem]">Track your order</h1>
          <p className="mt-2 max-w-md text-ink-2">Enter the order number from your confirmation email and the email or phone you used at checkout.</p>
          <form onSubmit={submit} className="mt-6 max-w-md space-y-4 rounded-lg border border-line bg-surface p-5">
            <Field id="tr-num" label="Order number" hint="For example NM10421">
              <TextInput id="tr-num" value={num} onChange={(e) => setNum(e.target.value)} className="nums uppercase" />
            </Field>
            <Field id="tr-contact" label="Email or phone">
              <TextInput id="tr-contact" value={contact} onChange={(e) => setContact(e.target.value)} autoComplete="email" />
            </Field>
            {err && <p className="text-sm font-semibold text-danger" role="alert">{err}</p>}
            <Button type="submit" size="lg" className="w-full"><PackageSearch className="size-4" /> Track</Button>
            <p className="text-xs text-ink-3">Have an account? <Link href="/account/orders" className="font-semibold text-brand underline">See all your orders</Link>.</p>
          </form>
        </div>
        {hydrated && orders.length > 0 && (
          <section className="rounded-lg border border-dashed border-info/40 bg-info-tint/30 p-5" aria-label="Orders on this device">
            <h2 className="font-sans text-base font-semibold">Orders placed in this browser <span className="text-sm font-normal text-ink-3">(demo shortcut)</span></h2>
            <ul className="mt-3 divide-y divide-line">
              {orders.slice(0, 8).map((o) => (
                <li key={o.id}>
                  <Link href={`/orders/${o.id}`} className="flex items-center gap-3 py-3 text-sm hover:text-brand">
                    <span className="nums font-semibold">{o.number}</span>
                    <StatusBadge order={o} />
                    <span className="nums ml-auto text-ink-2">{money(o, o.totals.total)}</span>
                    <ChevronRight className="size-4 text-ink-3" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
