"use client";
// Small client islands for the home page: currency-aware trust chips, hero price line and the crew signup.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BadgeIndianRupee, CheckCircle2, CreditCard, Globe2, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { WhatsAppIcon } from "@/components/layout/WhatsAppFloat";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useToast } from "@/components/ui/Toast";
import { createLocalStore } from "@/lib/local-store";
import { cn } from "@/lib/format";
import { ShopProductCard } from "@/components/shop/ShopProductCard";
import type { ShopCard } from "@/components/shop/ShopProductCard";

// Inspiration map #3: one hairline-divided trust strip instead of six separate cards.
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
    <ul aria-label="Why ride with Neomoto" className="nums grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3 xl:grid-cols-6">
      {chips.map((c) => (
        <li key={c.title} className="flex min-w-0 items-center gap-2.5 bg-surface px-3 py-3 sm:items-start sm:gap-3 sm:px-4 sm:py-3.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-brand-tint text-brand sm:size-9 [&_svg]:size-4 sm:[&_svg]:size-[18px]">{c.icon}</span>
          <span className="min-w-0">
            <span className="block text-[0.8125rem] font-semibold leading-snug text-ink sm:text-sm">{c.title}</span>
            <span className="mt-0.5 hidden text-xs leading-snug text-ink-3 sm:block">{c.sub}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

// Inspiration map #6: Best Sellers with collection tabs.
export function BestSellerTabs({ tabs, items }: { tabs: { slug: string; name: string }[]; items: { collection: string; card: ShopCard }[] }) {
  const all = [{ slug: "all", name: "All" }, ...tabs];
  const [active, setActive] = useState("all");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = items.filter((i) => active === "all" || i.collection === active).slice(0, 10);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + all.length) % all.length;
    setActive(all[n].slug);
    refs.current[n]?.focus();
  };
  return (
    <div>
      <div role="tablist" aria-label="Best sellers by collection" className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:mb-6 md:flex-wrap md:px-0">
        {all.map((t, i) => {
          const on = t.slug === active;
          return (
            <button
              key={t.slug}
              ref={(el) => { refs.current[i] = el; }}
              type="button"
              role="tab"
              id={`bs-tab-${t.slug}`}
              aria-selected={on}
              aria-controls="bs-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(t.slug)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
                on ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:border-ink",
              )}
            >
              {t.name}
            </button>
          );
        })}
      </div>
      <ul id="bs-panel" role="tabpanel" aria-labelledby={`bs-tab-${active}`} className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
        {shown.map(({ card }, i) => (
          <li key={card.slug} className={cn("flex [&>*]:w-full", i === 9 && "md:max-lg:hidden")}>
            <ShopProductCard product={card} />
          </li>
        ))}
      </ul>
    </div>
  );
}

// Inspiration map #9: below-the-fold sections marked data-reveal rise and fade in once.
export function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let pending = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    pending.forEach((el) => el.classList.add("reveal-armed"));
    // A scroll check rather than IntersectionObserver: a fast jump (End key, anchor, scroll
    // restore) can skip a section entirely, and anything at or above the fold line must show.
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.92;
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top > line) return true;
        el.classList.add("reveal-in");
        return false;
      });
      if (!pending.length) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return null;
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
