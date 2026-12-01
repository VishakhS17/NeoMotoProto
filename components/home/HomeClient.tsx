"use client";
// Small client islands for the home page: currency-aware trust chips, hero price line and the crew signup.
import Link from "next/link";
import { useState } from "react";
import { BadgeIndianRupee, CheckCircle2, CreditCard, Globe2, ShieldCheck, Truck } from "lucide-react";
import { TrustChip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { WhatsAppIcon } from "@/components/layout/WhatsAppFloat";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useToast } from "@/components/ui/Toast";
import { createLocalStore } from "@/lib/local-store";

export function HomeTrustChips({ freeShippingInr, emiMinInr, countryCount }: { freeShippingInr: number; emiMinInr: number; countryCount: number }) {
  const { format } = useCurrency();
  const chips = [
    { icon: <ShieldCheck />, title: "Genuine products", sub: "Direct from Neomoto and the brands we stock" },
    { icon: <BadgeIndianRupee />, title: "All-inclusive pricing", sub: "GST included. No surprises at checkout" },
    { icon: <Truck />, title: `Free shipping over ${format(freeShippingInr)}`, sub: "Tracked delivery across India" },
    { icon: <CreditCard />, title: "EMI and Pay Later", sub: `On orders above ${format(emiMinInr)}` },
    { icon: <WhatsAppIcon />, title: "WhatsApp support", sub: "Real riders, Mon–Sat 9am–7pm" },
    { icon: <Globe2 />, title: "Worldwide shipping", sub: `Zone rates to ${countryCount - 1} countries` },
  ];
  return (
    <ul className="nums grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 xl:grid-cols-6">
      {chips.map((c) => (
        <li key={c.title} className="min-w-0 [&>div]:h-full [&>div]:items-start max-sm:[&>div]:flex-col max-sm:[&>div]:gap-2 xl:[&>div]:flex-col xl:[&>div]:gap-2.5">
          <TrustChip icon={c.icon} title={c.title} sub={c.sub} />
        </li>
      ))}
    </ul>
  );
}

export function FromPrice({ inr, suffix }: { inr: number; suffix?: string }) {
  const { format } = useCurrency();
  return (
    <span className="nums">
      from <span className="font-semibold text-ink">{format(inr)}</span>
      {suffix}
    </span>
  );
}

type OutboxMail = { id: string; type: string; to: string; subject: string; createdAt: string; body: string };
const outbox = createLocalStore<OutboxMail[]>("nm_outbox", []);

export function CrewSignup() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [bike, setBike] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Enter a valid email address, like rider@example.com");
      return;
    }
    setError("");
    outbox.set((prev) => [
      {
        id: `mail-${Date.now()}`,
        type: "crew-welcome",
        to: email.trim(),
        subject: "Welcome to the Neomoto crew",
        createdAt: new Date().toISOString(),
        body: `Thanks for joining. We'll send launches, builds and rider-only offers${bike ? ` for your ${bike}` : ""}.`,
      },
      ...prev,
    ]);
    setDone(true);
    toast({ tone: "success", title: "You're in the crew", body: "A demo welcome email was added to the outbox." });
  };

  if (done)
    return (
      <div className="rounded-lg border border-white/15 bg-white/5 p-5">
        <p className="flex items-center gap-2 font-display text-lg font-semibold"><CheckCircle2 className="size-5 text-brand-signal" /> Welcome aboard.</p>
        <p className="mt-1.5 text-sm text-white/75">
          Launch alerts and build stories will reach <span className="font-semibold text-white">{email}</span>. No spam, unsubscribe any time.
        </p>
        <Link href="/demo/outbox" className="mt-3 inline-block text-sm font-semibold text-brand-signal hover:underline">View the demo outbox →</Link>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
        <div>
          <label htmlFor="crew-email" className="sr-only">Email address</label>
          <input
            id="crew-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            aria-invalid={!!error}
            aria-describedby={error ? "crew-err" : undefined}
            className="h-12 w-full rounded-md border border-white/25 bg-white px-3.5 text-ink placeholder:text-ink-3"
          />
        </div>
        <div>
          <label htmlFor="crew-bike" className="sr-only">Your motorcycle (optional)</label>
          <input
            id="crew-bike"
            value={bike}
            onChange={(e) => setBike(e.target.value)}
            placeholder="Your bike (optional)"
            className="h-12 w-full rounded-md border border-white/25 bg-white px-3.5 text-ink placeholder:text-ink-3"
          />
        </div>
      </div>
      {error && <p id="crew-err" className="text-sm font-semibold text-[#ffb59a]">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" className="w-full sm:w-auto">Join the crew</Button>
        <Badge tone="demo">Demo</Badge>
        <span className="text-xs text-white/60">Email goes to the on-screen demo outbox only.</span>
      </div>
    </form>
  );
}
