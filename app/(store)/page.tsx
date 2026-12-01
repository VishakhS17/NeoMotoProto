import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Star } from "lucide-react";
import { getBestSellers, getBrands, getCollections, getCountries, getNewLaunches, getProducts, getSettings } from "@/lib/data";
import { toCard } from "@/lib/cards";
import { cn } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Carousel } from "@/components/ui/Carousel";
import { Badge } from "@/components/ui/Badge";
import { ShopProductCard } from "@/components/shop/ShopProductCard";
import { CrewSignup, FromPrice, HomeTrustChips } from "@/components/home/HomeClient";

const wrap = "mx-auto w-full max-w-[1320px] px-4 md:px-6 lg:px-8";
const section = "py-12 md:py-20";

// #OurProjects: Instagram cannot be read, so these are placeholder tiles using Neomoto's own product
// photos with build captions. Replace with real project photos (HUMAN_TASKS.md).
const projects = [
  { image: "/products/neo-performance-suspension-bear-650-1.jpg", bike: "Royal Enfield Bear 650", work: "Neo Performance rear suspension, set up for two-up touring" },
  { image: "/products/neo-mx-exhaust-ktm-1.jpg", bike: "KTM Duke 390", work: "Neo MX aluminium exhaust with dual dB killer" },
  { image: "/products/neomoto-1390-headlight-duke-1.jpg", bike: "KTM 390 Duke", work: "1390-style projector headlight conversion" },
  { image: "/products/ryan-handguard-1.jpg", bike: "Himalayan 450", work: "Ryan handguards for the Spiti run" },
  { image: "/products/neomoto-custom-led-headlight-royal-enfield-1.jpg", bike: "Interceptor 650", work: "Custom LED headlight retrofit" },
  { image: "/products/neo-xplore-handlebar-1.jpg", bike: "Scrambler build", work: "Neo Xplore handlebar and CNC lever set" },
];

export default async function Home() {
  const [products, collections, brands, newLaunches, bestSellers, settings, countries] = await Promise.all([
    getProducts(),
    getCollections(),
    getBrands(),
    getNewLaunches(10),
    getBestSellers(10),
    getSettings(),
    getCountries(),
  ]);

  const count = (fn: (p: (typeof products)[number]) => boolean) => products.filter(fn).length;
  const hero = products.find((p) => p.slug === "neo-performance-suspension-super-meteor-shotgun-650")!;
  const suspensionFrom = Math.min(...products.filter((p) => p.collection === "suspension").map((p) => p.salePrice ?? p.price));
  const exhaust = products.find((p) => p.slug === "neo-mx-exhaust")!;
  const intercom = products.find((p) => p.slug === "asmax-f1-pro-intercom")!;
  const newCount = count((p) => p.ribbon === "New Arrival" || p.ribbon === "New");

  // Featured reviews: one strong, verified review per product, distinct text.
  const seen = new Set<string>();
  const featuredReviews = products
    .flatMap((p) => p.reviews.filter((r) => r.rating >= 5 && r.verified).map((r) => ({ r, p })))
    .filter(({ r }) => (seen.has(r.body) ? false : (seen.add(r.body), true)))
    .slice(0, 3);
  const allReviews = products.flatMap((p) => p.reviews);
  const avgRating = allReviews.reduce((n, r) => n + r.rating, 0) / allReviews.length;

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className={cn(wrap, "pt-4 md:pt-6")}>
        <div className="grid gap-3 lg:grid-cols-[1.75fr_1fr] lg:gap-4">
          <div className="clip-slash relative overflow-hidden rounded-xl border border-line bg-surface">
            <div aria-hidden className="absolute -right-24 top-0 hidden h-full w-[46%] -skew-x-[12deg] bg-sunken md:block" />
            <div aria-hidden className="absolute right-[38%] top-0 hidden h-full w-3 -skew-x-[12deg] bg-brand-signal md:block" />
            <div className="relative grid md:grid-cols-[1.1fr_1fr]">
              <div className="flex flex-col justify-center p-6 pb-2 sm:p-8 md:py-12 lg:p-12">
                <p className="eyebrow">New launch · Neo Performance suspension</p>
                <h1 className="mt-3 font-display text-[2.25rem] font-bold leading-[1.05] tracking-tight text-ink sm:text-[2.75rem] lg:text-[3.5rem]">
                  Tuned for<br />Indian roads.
                </h1>
                <p className="mt-4 max-w-md text-[1.0625rem] text-ink-2">
                  Fully adjustable rear suspension for the Super Meteor 650 and Shotgun 650. Sharper cornering, a calmer highway ride, engineered in Bengaluru.
                </p>
                <div className="mt-6 flex flex-col gap-2.5 min-[420px]:flex-row">
                  <Link href="/collections/suspension" className={buttonClass("primary", "lg")}>
                    Shop suspension <ArrowRight className="size-5" />
                  </Link>
                  <Link href="/products?sort=new" className={buttonClass("secondary", "lg")}>New launches</Link>
                </div>
                <p className="mt-5 text-sm text-ink-2">
                  <FromPrice inr={suspensionFrom} /> · No-cost EMI on 3 and 6 months
                </p>
              </div>
              <Link href={`/products/${hero.slug}`} className="group relative block aspect-[5/4] md:aspect-auto md:min-h-[440px]" aria-label={hero.name}>
                <Image src={hero.images[0]} alt="" fill priority sizes="(min-width:1024px) 38vw, (min-width:768px) 45vw, 100vw" className="object-contain p-6 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03] md:p-10" />
                <span className="absolute bottom-4 left-4 rounded-md bg-surface/90 px-3 py-2 text-xs font-semibold text-ink shadow-sm backdrop-blur md:bottom-6 md:left-auto md:right-6">
                  Super Meteor 650 / Shotgun 650 <ArrowUpRight className="inline size-3.5" />
                </span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4">
            {[
              { p: exhaust, eyebrow: "Made in India", title: "Neo MX exhaust", line: "Full aluminium. Dual dB killer.", href: "/collections/exhaust" },
              { p: intercom, eyebrow: "Asmax", title: "Talk while you tour", line: "Bluetooth 5.3 intercoms, IPX7.", href: "/brands/asmax" },
            ].map((t) => (
              <Link key={t.title} href={t.href} className="group relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:p-5 lg:min-h-0">
                <div className="relative z-10 lg:max-w-[55%]">
                  <p className="eyebrow">{t.eyebrow}</p>
                  <h2 className="mt-1 text-lg font-bold leading-tight md:text-xl">{t.title}</h2>
                  <p className="mt-1 hidden text-sm text-ink-2 sm:block">{t.line}</p>
                </div>
                <div className="relative mt-2 h-24 sm:h-28 lg:absolute lg:inset-y-3 lg:right-2 lg:mt-0 lg:h-auto lg:w-[48%]">
                  <Image src={t.p.images[0]} alt="" fill sizes="(min-width:1024px) 14vw, 45vw" className="object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105" />
                </div>
                <p className="relative z-10 mt-2 text-sm text-ink-2">
                  <FromPrice inr={t.p.salePrice ?? t.p.price} />
                  <ArrowRight className="ml-1.5 inline size-4 text-brand transition-transform group-hover:translate-x-0.5" />
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-3 md:mt-4">
          <HomeTrustChips freeShippingInr={settings.shipping.freeAboveInr} emiMinInr={settings.emi.minInr} countryCount={countries.length} />
        </div>
      </section>

      {/* ---------- Collections ---------- */}
      <section className={cn(wrap, section)}>
        <SectionHeader eyebrow="Shop by collection" title="Built for every part of the ride" href="/products" count={products.length} />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-5">
          {collections.map((c) => {
            const n = count((p) => p.collection === c.slug);
            return (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-[box-shadow,border-color] hover:border-line-strong hover:shadow-pop">
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-surface">
                    <Image src={c.heroImage} unoptimized={c.heroImage.endsWith(".svg")} alt="" fill sizes="(min-width:640px) 25vw, 50vw" className="object-contain p-4 mix-blend-multiply transition-transform duration-300 group-hover:scale-105" />
                    <span className="nums absolute right-2 top-2 rounded-full bg-ink px-2 py-0.5 text-[0.6875rem] font-bold text-white">{n}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-3 md:p-4">
                    <span className="flex items-center justify-between gap-2 font-display text-[0.9375rem] font-semibold text-ink group-hover:text-brand md:text-base">
                      {c.name} <ArrowRight className="size-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                    </span>
                    <span className="mt-0.5 text-xs text-ink-3 md:text-sm">{c.tagline}</span>
                    <span className="nums mt-auto pt-2 text-xs font-semibold text-ink-2">{n} {n === 1 ? "product" : "products"}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ---------- New launches ---------- */}
      <section className={cn(wrap, "pb-12 md:pb-20")}>
        <SectionHeader eyebrow="Fresh from the workshop" title="New Launches" href="/products?sort=new" count={newCount} />
        <Carousel label="New launches" seeAll={{ href: "/products?sort=new", count: newCount, label: "New Launches" }}>
          {newLaunches.map((p, i) => <ShopProductCard key={p.slug} product={toCard(p, brands)} priority={i < 2} />)}
        </Carousel>
      </section>

      {/* ---------- The NeoMoto World (top brands) ---------- */}
      <section className="relative overflow-hidden bg-ink text-white" aria-labelledby="h-world">
        <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-brand-signal md:hidden" />
        <div aria-hidden className="absolute -left-20 top-0 hidden h-full w-56 -skew-x-[12deg] bg-brand-signal/90 lg:block" />
        <div aria-hidden className="absolute left-44 top-0 hidden h-full w-6 -skew-x-[12deg] bg-brand-signal/40 lg:block" />
        <div className={cn(wrap, "relative grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr] lg:items-center")}>
          <div className="lg:pl-40">
            <p className="eyebrow !text-brand-signal">Top brands</p>
            <h2 id="h-world" className="mt-2 font-display text-[2rem] font-bold leading-[1.05] md:text-[2.75rem]">
              The <span className="text-brand-signal">NeoMoto</span> World
            </h2>
            <p className="mt-4 max-w-md text-white/75">
              Our own Neo Performance and Neo MX lines, plus the brands we trust enough to fit on our own bikes. Every part is stocked, supported and shipped by Neomoto from Bengaluru.
            </p>
            <Link href="/contact" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-signal hover:underline">
              Talk to the workshop <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 md:gap-4">
            {brands.map((b) => {
              const n = count((p) => p.brand === b.slug);
              return (
                <li key={b.slug}>
                  <Link href={`/brands/${b.slug}`} className="group flex h-full items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3 transition-colors hover:border-brand-signal hover:bg-white/[0.08] md:gap-4 md:p-4">
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-md bg-white sm:size-14 md:size-20">
                      <Image src={b.heroImage} alt="" fill sizes="80px" className="object-contain p-1.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-base font-bold md:text-xl">{b.name}</span>
                      <span className="mt-0.5 hidden text-xs text-white/60 sm:line-clamp-2 md:text-sm">{b.tagline}</span>
                      <span className="nums mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-signal">
                        {n} {n === 1 ? "product" : "products"} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------- Best sellers ---------- */}
      <section className={cn(wrap, section)}>
        <SectionHeader eyebrow="Most loved" title="Best Sellers" description="What riders fit first: ranked by orders and reviews." href="/products?sort=popular" linkLabel="Shop all" />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
          {bestSellers.map((p, i) => (
            <li key={p.slug} className={cn("flex [&>*]:w-full", i === 9 && "md:max-lg:hidden")}>
              <ShopProductCard product={toCard(p, brands)} />
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Featured reviews ---------- */}
      <section className="border-y border-line bg-sunken">
        <div className={cn(wrap, section)}>
          <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeader eyebrow="Rider reviews" title="Riders who fitted it" className="!mb-0" />
            <p className="nums flex items-center gap-2 text-sm text-ink-2">
              <span className="flex" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-4 fill-brand-signal text-brand-signal" />)}</span>
              <span className="font-semibold text-ink">{avgRating.toFixed(1)} / 5</span> from {allReviews.length} reviews
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-5">
            {featuredReviews.map(({ r, p }) => (
              <li key={r.id} className="flex min-w-0 flex-col rounded-lg border border-line bg-surface p-5 md:p-6">
                <span className="flex" aria-label={`${r.rating} out of 5`}>
                  {Array.from({ length: 5 }, (_, i) => <Star key={i} className={cn("size-4", i < r.rating ? "fill-brand-signal text-brand-signal" : "text-line-strong")} />)}
                </span>
                <h3 className="mt-3 text-lg font-semibold">“{r.title}”</h3>
                <p className="mt-2 flex-1 text-ink-2">{r.body}</p>
                <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-md border border-line bg-surface">
                    <Image src={p.images[0]} alt="" fill sizes="44px" className="object-contain p-1" />
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className="flex items-center gap-1.5 font-semibold text-ink">{r.author} <BadgeCheck className="size-4 text-success" aria-label="Verified buyer" /></span>
                    <Link href={`/products/${p.slug}`} className="block truncate text-ink-3 hover:text-brand">{p.name}</Link>
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-3">Demo reviews for the prototype. Real reviews will replace them.</p>
        </div>
      </section>

      {/* ---------- #OurProjects ---------- */}
      <section id="our-projects" className={cn(wrap, section, "scroll-mt-32")}>
        <SectionHeader eyebrow="Follow the builds" title="#OurProjects" description="Bikes that left our Bengaluru workshop better than they came in." href="/contact" linkLabel="Book a fitment" />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-6">
          {projects.map((pr, i) => (
            <li key={i}>
              <figure className="group relative h-full overflow-hidden rounded-lg border border-line bg-surface">
                <div className="relative aspect-square border-b border-line">
                  <Image src={pr.image} alt="" fill sizes="(min-width:1280px) 16vw, (min-width:768px) 33vw, 50vw" className="object-contain p-5 mix-blend-multiply transition-transform duration-300 group-hover:scale-105" />
                </div>
                <figcaption className="p-3 md:p-3.5">
                  <span className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink"><span aria-hidden className="inline-block h-3 w-1 -skew-x-[12deg] bg-brand-signal" />{pr.bike}</span>
                  <span className="mt-0.5 line-clamp-2 block text-xs text-ink-3">{pr.work}</span>
                </figcaption>
                <Badge tone="demo" className="absolute left-2 top-2">Placeholder</Badge>
              </figure>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-ink-3">Project photos are placeholders until Neomoto supplies its own build photography.</p>
      </section>

      {/* ---------- Join the crew ---------- */}
      <section className={cn(wrap, "pb-16 md:pb-24")}>
        <div className="clip-slash relative overflow-hidden rounded-xl bg-ink px-5 py-10 text-white sm:px-8 md:px-12 md:py-14">
          <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-brand-signal lg:hidden" />
          <div aria-hidden className="absolute right-10 top-0 hidden h-full w-32 -skew-x-[12deg] bg-brand-signal lg:block" />
          <div aria-hidden className="absolute right-48 top-0 hidden h-full w-4 -skew-x-[12deg] bg-brand-signal/50 lg:block" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-center">
            <div>
              <p className="eyebrow !text-brand-signal">Newsletter</p>
              <h2 className="mt-2 font-display text-[1.875rem] font-bold leading-tight md:text-[2.5rem]">Join the Neomoto crew</h2>
              <p className="mt-3 max-w-md text-white/75">New launches before anyone else, build stories from the workshop and rider-only offers. One email a fortnight, at most.</p>
            </div>
            <div className="lg:pr-40">
              <CrewSignup />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
