"use client";
import { useState } from "react";
import { Truck, ShieldCheck, Wrench, BadgeIndianRupee, PackageOpen, Search, MessageCircle } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Chip, TrustChip } from "@/components/ui/Chip";
import { Price } from "@/components/ui/Price";
import { ProductCard, type ProductCardData } from "@/components/ui/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Carousel } from "@/components/ui/Carousel";
import { MegaMenu, type MegaMenuData } from "@/components/ui/MegaMenu";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { Accordion } from "@/components/ui/Accordion";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { useToast } from "@/components/ui/Toast";
import { Skeleton, ProductCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { PrototypeNotice } from "@/components/layout/PrototypeNotice";
import { useCurrency } from "@/components/providers/CurrencyProvider";

const swatches = [
  ["brand", "#C8460B"], ["brand-signal", "#E2510E"], ["brand-strong", "#A33A08"], ["brand-tint", "#FCEBE1"],
  ["paper", "#FAF8F5"], ["surface", "#FFFFFF"], ["sunken", "#F3F1EC"], ["line", "#E6E1D8"],
  ["ink", "#1A1814"], ["ink-2", "#48433B"], ["ink-3", "#6B655B"], ["success", "#1E7A4C"],
  ["warning", "#9A5800"], ["danger", "#B42318"], ["info", "#1D5FA8"], ["whatsapp", "#128C4A"],
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-10">
      <h2 className="mb-5 font-sans text-xs font-bold uppercase tracking-[0.12em] text-ink-3">{title}</h2>
      {children}
    </section>
  );
}

export function DesignSystemDemo({
  menu,
  emi,
  showcase,
  carousel,
  total,
}: {
  menu: MegaMenuData;
  emi: { minInr: number; annualRatePercent: number };
  showcase: ProductCardData[];
  carousel: ProductCardData[];
  total: number;
}) {
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(false);
  const [wish, setWish] = useState<string[]>(["neomoto-adventure-foldable-escape-mirror"]);
  const [chips, setChips] = useState<string[]>(["Suspension"]);
  const { toast } = useToast();
  const { currencies, currency, setCurrency } = useCurrency();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="relative border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-8 px-4 md:px-8">
          <Logo className="text-[1.375rem]" />
          <nav className="hidden items-center gap-7 lg:flex">
            <MegaMenu label="Shop" data={menu} />
            <span className="text-[0.9375rem] font-semibold">New launch</span>
            <span className="text-[0.9375rem] font-semibold">Wholesale</span>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <label className="sr-only" htmlFor="cur">Currency</label>
            <select id="cur" value={currency.code} onChange={(e) => setCurrency(e.target.value as typeof currency.code)} className="nums h-9 rounded-md border border-line-strong bg-surface px-2 text-sm font-semibold">
              {currencies.map((c) => <option key={c.code} value={c.code}>{c.code} {c.symbol}</option>)}
            </select>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 pb-16 md:px-8">
        <div className="py-10">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Prototype" }, { label: "Design system" }]} />
          <p className="eyebrow mt-6">Neomoto · DESIGN.md</p>
          <h1 className="mt-2 text-[2.25rem] font-bold md:text-[3.5rem]">Design system</h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-2">Workshop-clean, race-bred. Tokens, type and components for the new Neomoto store. Light theme only.</p>
        </div>

        <Block title="Colour">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {swatches.map(([n, hex]) => (
              <div key={n} className="overflow-hidden rounded-lg border border-line bg-surface">
                <div className="h-16" style={{ background: hex }} />
                <div className="p-2.5">
                  <p className="text-sm font-semibold">{n}</p>
                  <p className="nums text-xs text-ink-3">{hex}</p>
                </div>
              </div>
            ))}
          </div>
        </Block>

        <Block title="Type · Sora (display) + Archivo (text, UI)">
          <div className="space-y-4">
            <p className="font-display text-[2.25rem] font-bold leading-tight md:text-[3.5rem]">Tuned for Indian roads.</p>
            <h2 className="text-[1.875rem] font-bold">H2 · Best sellers this month</h2>
            <h3 className="text-xl font-semibold">H3 · Neo Performance Suspension</h3>
            <p className="max-w-2xl text-ink-2">Body · Archivo 16/1.55. Fully adjustable rear suspension engineered in Bengaluru for sharper handling, calmer highways and confidence on broken tarmac.</p>
            <p className="eyebrow">Eyebrow · Archivo condensed</p>
            <p className="nums font-display text-3xl font-semibold">₹7,71,515 · ₹26,000 · ₹999</p>
          </div>
        </Block>

        <Block title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Add to cart</Button>
            <Button variant="secondary">Buy now</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="whatsapp"><MessageCircle className="size-4" /> Ask on WhatsApp</Button>
            <Button variant="link">Text link</Button>
            <Button loading>Placing order</Button>
            <Button disabled>Disabled</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
          </div>
        </Block>

        <Block title="Badges and chips">
          <div className="flex flex-wrap gap-2">
            <Badge tone="sale">19% off</Badge><Badge tone="new">New</Badge><Badge tone="bestseller">Best seller</Badge>
            <Badge tone="stock-in">In stock</Badge><Badge tone="stock-low">Only 2 left</Badge><Badge tone="stock-out">Sold out</Badge>
            <Badge tone="demo">Demo</Badge><Badge>Neutral</Badge>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {["Suspension", "Exhaust", "Headlight", "Under ₹5,000"].map((c) => (
              <Chip key={c} selected={chips.includes(c)} onClick={() => setChips((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]))}>{c}</Chip>
            ))}
            <Chip selected onRemove={() => {}}>Brand: NeoMoto</Chip>
            <Chip disabled>Sold out size</Chip>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <TrustChip icon={<Truck />} title="Free shipping over ₹2,999" sub="Pan-India, tracked" />
            <TrustChip icon={<BadgeIndianRupee />} title="No-cost EMI" sub="On suspension kits" />
            <TrustChip icon={<Wrench />} title="Bengaluru workshop" sub="Fitment help on WhatsApp" />
            <TrustChip icon={<ShieldCheck />} title="Secure checkout" sub="UPI · cards · COD" />
          </div>
        </Block>

        <Block title="Price">
          <div className="grid gap-8 sm:grid-cols-3">
            <Price price={32000} salePrice={26000} size="lg" emi={emi} />
            <Price price={6600} salePrice={3300} />
            <Price price={14999} size="sm" />
          </div>
          <p className="mt-3 text-sm text-ink-3">Switch currency in the header to see conversion (fixed demo rates).</p>
        </Block>

        <Block title="Product cards">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
            {showcase.map((p, i) => (
              <ProductCard
                key={p.slug}
                product={p}
                priority={i < 2}
                wishlisted={wish.includes(p.slug)}
                onToggleWishlist={() => setWish((w) => (w.includes(p.slug) ? w.filter((x) => x !== p.slug) : [...w, p.slug]))}
                onQuickView={() => setModal(true)}
                onAdd={() => toast({ tone: "success", title: "Added to cart", body: p.name })}
              />
            ))}
          </div>
        </Block>

        <Block title="Section header + carousel">
          <SectionHeader eyebrow="Just landed" title="New launches" description="Fresh from the Neomoto workshop." href="/products" count={total} />
          <Carousel label="New launches" seeAll={{ href: "/products", count: total }}>
            {carousel.map((p) => <ProductCard key={p.slug} product={p} onAdd={() => toast({ tone: "success", title: "Added to cart", body: p.name })} />)}
          </Carousel>
        </Block>

        <Block title="Drawer · Modal · Toast">
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setDrawer(true)}>Open drawer</Button>
            <Button variant="secondary" onClick={() => setModal(true)}>Open modal</Button>
            <Button variant="secondary" onClick={() => toast({ tone: "success", title: "Saved", body: "Address added to your account." })}>Success toast</Button>
            <Button variant="secondary" onClick={() => toast({ tone: "error", title: "Payment failed", body: "Demo gateway declined the card." })}>Error toast</Button>
            <Button variant="secondary" onClick={() => toast({ tone: "info", title: "Demo", body: "This flow is simulated." })}>Info toast</Button>
          </div>
        </Block>

        <Block title="Tabs and accordion">
          <div className="grid gap-10 lg:grid-cols-2">
            <Tabs
              tabs={[
                { label: "Description", content: <p className="text-ink-2">Fully adjustable rear suspension tuned for Indian roads.</p> },
                { label: "Specifications", content: <p className="text-ink-2">Preload: 10-step · Rebound: 20-click · Weight: 4.2 kg</p> },
                { label: "Reviews (3)", content: <p className="text-ink-2">★ 4.7 average from verified riders.</p> },
              ]}
            />
            <Accordion
              defaultOpen={[0]}
              items={[
                { title: "How long does shipping take?", content: "2–6 working days across India. Metro cities are usually faster." },
                { title: "Do you offer installation?", content: "Yes, at the Bengaluru workshop. Book on WhatsApp." },
                { title: "Can I pay with EMI?", content: "EMI is available on orders above ₹3,000. Suspension kits get no-cost EMI." },
              ]}
            />
          </div>
        </Block>

        <Block title="Skeleton and empty state">
          <div className="grid gap-5 md:grid-cols-[repeat(2,minmax(0,220px))_1fr]">
            <ProductCardSkeleton />
            <div className="space-y-3"><Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-10 w-32" /></div>
            <EmptyState icon={<PackageOpen />} title="Your cart is empty" body="Suspension, exhausts, lighting and more, engineered for Indian roads." action={<Button href="/products">Shop all parts</Button>} />
          </div>
          <EmptyState className="mt-5" icon={<Search />} title="No parts match those filters" body="Try removing a filter or searching for a collection name." action={<Button variant="secondary">Clear filters</Button>} />
        </Block>
      </main>

      <PrototypeNotice />

      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Your cart (demo)" footer={<Button className="w-full" onClick={() => setDrawer(false)}>Checkout</Button>}>
        <div className="p-4 text-ink-2">Drawer content: focus is trapped, Esc closes, and body scroll is locked.</div>
      </Drawer>
      <Modal open={modal} onClose={() => setModal(false)} title="Quick view" footer={<div className="flex justify-end"><Button onClick={() => setModal(false)}>Done</Button></div>}>
        <p className="text-ink-2">The modal is used for quick view, write-a-review and the payment gateway simulation.</p>
      </Modal>
    </div>
  );
}
