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
import { BestSellerTabs, CrewSignup, FromPrice, HomeTrustChips, RevealOnScroll } from "@/components/home/HomeClient";
import { CountUp, HeroHeadline } from "@/components/home/Hud";
import { Brackets } from "@/components/ui/Brackets";
import { LightStreak } from "@/components/ui/LightStreak";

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
    getBestSellers(40),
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
  const starDist = [5, 4, 3, 2, 1].map((s) => ({ s, n: allReviews.filter((r) => r.rating === s).length }));
  // Best Sellers tabs: collections with at least 3 ranked parts.
  const bestTabs = collections.filter((c) => bestSellers.filter((p) => p.collection === c.slug).length >= 3).map((c) => ({ slug: c.slug, name: c.name }));
  const bestItems = bestSellers.map((p) => ({ collection: p.collection, card: toCard(p, brands) }));
  const stats = [
    { value: String(products.length), label: "Parts and accessories" },
    { value: String(brands.length), label: "Brands we stand behind" },
    { value: avgRating.toFixed(1), label: `Average rating, ${allReviews.length} reviews` },
    { value: String(countries.length - 1), label: "Countries we ship to" },
  ];

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className={cn(wrap, "pt-4 md:pt-6")}>
        <div className="grid gap-3 lg:gap-4">
          <div className="clip-slash relative isolate overflow-hidden rounded-xl bg-ink text-white" data-testid="hero-panel">
            <div aria-hidden className="bg-tech-grid-dark absolute inset-0" />
            <div aria-hidden className="absolute right-[40%] top-0 hidden h-full w-3 -skew-x-[12deg] bg-brand-signal lg:block" />
            <div aria-hidden className="absolute right-[calc(40%+1.5rem)] top-0 hidden h-full w-[3px] -skew-x-[12deg] bg-brand-signal/50 lg:block" />
            <LightStreak className="top-[18%]" />
            <div className="relative grid lg:grid-cols-[1.2fr_1fr]">
              <div className="flex flex-col justify-center p-6 pb-2 sm:p-8 md:p-10 lg:p-12">
                <p className="eyebrow inline-flex items-center gap-2 self-start border border-brand-signal px-2.5 py-1 !text-brand-signal">
                  <span aria-hidden className="inline-block h-3 w-1 -skew-x-[12deg] bg-brand-signal" />
                  <span><span className="sm:hidden">New launch</span><span className="hidden sm:inline">New launch // Neo Performance suspension</span></span>
                </p>
                <HeroHeadline
                  className="display mt-5 origin-bottom-left -skew-x-[8deg] text-[1.6rem] text-white sm:text-[2.2rem] md:text-[2.6rem] lg:text-[2.35rem] xl:text-[3rem] min-[1400px]:text-[3.6rem]"
                  lines={[{ text: "Tuned for" }, { text: "Indian roads.", className: "text-brand-signal" }]}
                />
                <p className="mt-5 max-w-md text-[1.0625rem] text-white/75">
                  Fully adjustable rear suspension for the Super Meteor 650 and Shotgun 650. Sharper cornering, a calmer highway ride, engineered in Bengaluru.
                </p>
                <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row">
                  <Link href="/collections/suspension" className={buttonClass("primary", "lg")}>
                    Shop suspension <ArrowRight className="size-5" />
                  </Link>
                  <Link href="/products?sort=new" className={buttonClass("inverse", "lg")}>New launches</Link>
                </div>
                <p className="mt-5 text-sm text-white/70">
                  <FromPrice inr={suspensionFrom} inverse /> · No-cost EMI on 3 and 6 months
                </p>
              </div>
              <Link href={`/products/${hero.slug}`} className="group relative block p-5 pt-4 sm:p-8 lg:py-10 lg:pl-4 lg:pr-10" aria-label={hero.name}>
                <span aria-hidden className="absolute inset-[18%] rounded-full bg-brand-signal/20 blur-[80px]" />
                <span className="relative block aspect-[5/4] overflow-hidden rounded-lg bg-paper lg:aspect-auto lg:h-full lg:min-h-[400px]">
                  <Image src={hero.images[0]} alt="" fill priority sizes="(min-width:1024px) 38vw, 100vw" className="object-contain p-6 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03] md:p-10" />
                  <Brackets inset={10} />
                  <span className="absolute bottom-4 left-4 rounded-md bg-surface/90 px-3 py-2 text-xs font-semibold text-ink shadow-sm backdrop-blur">
                    Super Meteor 650 / Shotgun 650 <ArrowUpRight className="inline size-3.5" />
                  </span>
                </span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:gap-4">
            {[
              { p: exhaust, eyebrow: "Made in India", title: "Neo MX exhaust", line: "Full aluminium. Dual dB killer.", href: "/collections/exhaust" },
              { p: intercom, eyebrow: "Asmax", title: "Talk while you tour", line: "Bluetooth 5.3 intercoms, IPX7.", href: "/brands/asmax" },
            ].map((t) => (
              <Link key={t.title} href={t.href} className="group relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:p-5 lg:min-h-[200px] lg:p-6">
                <Brackets mode="hover" />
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

      {/* ---------- Collections (inspiration map #4: circular bubbles) ---------- */}
      <section data-reveal className={cn(wrap, section)}>
        <SectionHeader index={1} eyebrow="Shop by collection" title="Built for every part of the ride" href="/products" count={products.length} />
        <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 pt-1 md:mx-0 md:grid md:grid-cols-4 md:gap-x-5 md:gap-y-8 md:overflow-visible md:px-0 lg:grid-cols-8 lg:gap-x-4">
          {collections.map((c) => {
            const n = count((p) => p.collection === c.slug);
            return (
              <li key={c.slug} className="w-[6.75rem] shrink-0 snap-start md:w-auto">
                <Link href={`/collections/${c.slug}`} className="group flex flex-col items-center text-center">
                  <span className="relative block size-24 rounded-full border-2 border-line bg-surface transition-[border-color,translate,box-shadow] duration-150 ease-brand group-hover:-translate-y-1 group-hover:border-brand-signal group-hover:shadow-pop md:size-32 lg:size-[7.5rem] xl:size-36">
                    <span aria-hidden className="hud-ring" />
                    <span className="absolute inset-0 overflow-hidden rounded-full">
                      <Image src={c.heroImage} unoptimized={c.heroImage.endsWith(".svg")} alt="" fill sizes="144px" className={cn("transition-transform duration-300 group-hover:scale-105", c.heroImage.endsWith(".svg") ? "object-cover" : "object-contain p-4 mix-blend-multiply md:p-5")} />
                    </span>
                  </span>
                  <span className="mt-2.5 font-tech text-sm font-semibold leading-tight text-ink group-hover:text-brand md:mt-3 md:text-base">{c.name}</span>
                  <span className="nums mt-0.5 text-xs font-semibold text-ink-3 md:text-sm">{n} {n === 1 ? "part" : "parts"}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ---------- New launches ---------- */}
      <section data-reveal className={cn(wrap, "pb-12 md:pb-20")}>
        <SectionHeader index={2} eyebrow="Fresh from the workshop" title="New Launches" href="/products?sort=new" count={newCount} />
        <Carousel label="New launches" seeAll={{ href: "/products?sort=new", count: newCount, label: "New Launches" }}>
          {newLaunches.map((p, i) => <ShopProductCard key={p.slug} product={toCard(p, brands)} priority={i < 2} />)}
        </Carousel>
      </section>

      {/* ---------- The NeoMoto World (top brands) ---------- */}
      <section className="relative overflow-hidden bg-ink text-white" aria-labelledby="h-world">
        <div aria-hidden className="bg-tech-grid-dark absolute inset-0" />
        <div aria-hidden className="absolute -right-32 top-1/2 size-[28rem] -translate-y-1/2 rounded-full bg-brand-signal/20 blur-[80px]" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-brand-signal md:hidden" />
        <div aria-hidden className="absolute -left-20 top-0 hidden h-full w-56 -skew-x-[12deg] bg-brand-signal/90 lg:block" />
        <div aria-hidden className="absolute left-44 top-0 hidden h-full w-6 -skew-x-[12deg] bg-brand-signal/40 lg:block" />
        <div className={cn(wrap, "relative grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr] lg:items-center")}>
          <div className="lg:pl-40">
            <p className="eyebrow !text-brand-signal"><span className="text-white/75">03</span> <span aria-hidden>{"//"}</span> Top brands</p>
            <h2 id="h-world" className="display mt-3 text-[1.5rem] md:text-[1.9rem]">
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
                      <span className="block font-tech text-base font-bold md:text-xl">{b.name}</span>
                      <span className="mt-0.5 hidden text-xs text-white/60 sm:line-clamp-2 md:text-sm">{b.tagline}</span>
                      <span className="nums mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#f47a3f]">
                        {n} {n === 1 ? "product" : "products"} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <dl className="nums grid grid-cols-2 gap-x-4 gap-y-6 border-t border-white/10 pt-8 md:grid-cols-4 lg:col-span-2 lg:pl-40">
            {stats.map((st) => (
              <div key={st.label} className="min-w-0">
                <dt className="sr-only">{st.label}</dt>
                <dd className="display text-[1.75rem] leading-none text-white md:text-[2.25rem]"><CountUp value={st.value} /></dd>
                <dd className="mt-2 text-sm text-white/65">{st.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------- Best sellers ---------- */}
      <section data-reveal className={cn(wrap, section)}>
        <SectionHeader index={4} eyebrow="Most loved" title="Best Sellers" description="What riders fit first: ranked by orders and reviews." href="/products?sort=popular" linkLabel="Shop all" />
        <BestSellerTabs tabs={bestTabs} items={bestItems} />
      </section>

      {/* ---------- Featured reviews ---------- */}
      <section data-reveal className="border-y border-line bg-sunken">
        <div className={cn(wrap, section)}>
          <SectionHeader index={5} eyebrow="Rider reviews" title="Riders who fitted it" />
          <div className="grid gap-3 md:gap-5 lg:grid-cols-[17rem_1fr]">
          <div className="nums rounded-lg border border-line bg-surface p-5 md:p-6">
            <p className="flex items-end gap-2">
              <span className="font-tech text-[3.25rem] font-bold leading-none text-ink">{avgRating.toFixed(1)}</span>
              <span className="pb-1.5 text-sm text-ink-3">out of 5</span>
            </p>
            <span className="mt-2 flex" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-4 fill-brand-signal text-brand-signal" />)}</span>
            <p className="mt-1.5 text-sm text-ink-2">From {allReviews.length} rider reviews</p>
            <ul className="mt-4 space-y-1.5" aria-label="Rating distribution">
              {starDist.map(({ s: st, n }) => (
                <li key={st} className="flex items-center gap-2.5 text-xs text-ink-2">
                  <span className="w-6 shrink-0">{st}★</span>
                  <span className="relative h-2 flex-1 overflow-hidden rounded-sm bg-sunken">
                    <span className="absolute inset-y-0 left-0 -skew-x-[12deg] bg-brand-signal" style={{ width: `${Math.max(n ? 4 : 0, (n / allReviews.length) * 100)}%` }} />
                  </span>
                  <span className="w-6 shrink-0 text-right">{n}</span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-5">
            {featuredReviews.map(({ r, p }) => (
              <li key={r.id} className="flex min-w-0 flex-col rounded-lg border border-line bg-surface p-5 md:p-6">
                <span className="flex" role="img" aria-label={`${r.rating} out of 5`}>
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
          </div>
          <p className="mt-4 text-xs text-ink-3">Demo reviews for the prototype. Real reviews will replace them.</p>
        </div>
      </section>

      {/* ---------- #OurProjects ---------- */}
      <section data-reveal id="our-projects" className={cn(wrap, section, "scroll-mt-32")}>
        <SectionHeader index={6} eyebrow="Follow the builds" title="#OurProjects" description="Bikes that left our Bengaluru workshop better than they came in." href="/contact" linkLabel="Book a fitment" />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-6">
          {projects.map((pr, i) => (
            <li key={i}>
              <figure className="group relative h-full overflow-hidden rounded-lg border border-line bg-surface">
                <div className="relative aspect-square border-b border-line">
                  <Image src={pr.image} alt="" fill sizes="(min-width:1280px) 16vw, (min-width:768px) 33vw, 50vw" className="object-contain p-5 mix-blend-multiply transition-transform duration-300 group-hover:scale-105" />
                </div>
                <figcaption className="p-3 md:p-3.5">
                  <span className="flex items-center gap-1.5 font-tech text-sm font-semibold text-ink"><span aria-hidden className="inline-block h-3 w-1 -skew-x-[12deg] bg-brand-signal" />{pr.bike}</span>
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
      <section data-reveal className={cn(wrap, "pb-16 md:pb-24")}>
        <div className="clip-slash relative overflow-hidden rounded-xl bg-ink px-5 py-10 text-white sm:px-8 md:px-12 md:py-14">
          <div aria-hidden className="bg-tech-grid-dark absolute inset-0" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-brand-signal lg:hidden" />
          <div aria-hidden className="absolute right-10 top-0 hidden h-full w-32 -skew-x-[12deg] bg-brand-signal lg:block" />
          <div aria-hidden className="absolute right-48 top-0 hidden h-full w-4 -skew-x-[12deg] bg-brand-signal/50 lg:block" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-center">
            <div>
              <p className="eyebrow !text-brand-signal"><span className="text-white/75">07</span> <span aria-hidden>{"//"}</span> Newsletter</p>
              <h2 className="display mt-3 text-[1.5rem] leading-[1.15] md:text-[1.9rem]">Join the Neomoto crew</h2>
              <p className="mt-3 max-w-md text-white/75">New launches before anyone else, build stories from the workshop and rider-only offers. One email a fortnight, at most.</p>
            </div>
            <div className="lg:pr-40">
              <CrewSignup />
            </div>
          </div>
        </div>
      </section>
      <RevealOnScroll />
    </>
  );
}
