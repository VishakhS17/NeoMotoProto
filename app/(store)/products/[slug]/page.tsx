import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getBrands,
  getCarriers,
  getCollections,
  getActiveFlashSale,
  getProductBySlug,
  getProducts,
  getRelatedProducts,
  getSettings,
  getZones,
} from "@/lib/data";
import { toCard } from "@/lib/cards";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { Carousel } from "@/components/ui/Carousel";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ShopProductCard } from "@/components/shop/ShopProductCard";
import { Gallery } from "@/components/product/Gallery";
import { ProductBuyBox } from "@/components/product/ProductBuyBox";
import { Reviews } from "@/components/product/Reviews";
import { partCode } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return { title: p ? `${p.name}` : "Product not found", description: p?.description.slice(0, 155) };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [brands, collections, related, settings, carriers, zones, flash] = await Promise.all([
    getBrands(),
    getCollections(),
    getRelatedProducts(product, 10),
    getSettings(),
    getCarriers(),
    getZones(),
    getActiveFlashSale(slug),
  ]);
  const brand = brands.find((b) => b.slug === product.brand);
  const collection = collections.find((c) => c.slug === product.collection);
  const p = product;
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || settings.whatsapp.number;

  const specs: [string, string][] = [
    ["Brand", brand?.name ?? p.brand],
    ["Category", collection?.name ?? p.collection],
    ["Part code", partCode(p.collection, p.id)],
    ...p.options.map((o) => [o.name, o.values.join(", ")] as [string, string]),
    ...(p.tags.length ? [["Fits / tags", p.tags.join(", ")] as [string, string]] : []),
    ["Shipping weight", `${(p.weightGrams / 1000).toFixed(2)} kg`],
    ["HSN code", p.hsn],
    ["GST", `${p.gstRate}% (included in price)`],
    ["Limit per order", String(p.maxPerOrder)],
  ];

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-5 md:px-6 md:pb-24 lg:px-8">
      <Breadcrumb
        className="mb-4"
        items={[
          { label: "Home", href: "/" },
          { label: collection?.name ?? "Parts", href: `/collections/${p.collection}` },
          { label: p.name },
        ]}
      />

      <div className="grid gap-6 md:grid-cols-[1.05fr_1fr] md:gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
        <div className="min-w-0">
          <div className="md:sticky md:top-32">
            <Gallery
              images={p.images}
              name={p.name}
              badges={
                <>
                  {p.stock <= 0 && <Badge tone="stock-out">Sold out</Badge>}
                  {(p.ribbon === "New Arrival" || p.ribbon === "New") && <Badge tone="new">New</Badge>}
                  {p.ribbon === "Best Seller" && <Badge tone="bestseller">Best seller</Badge>}
                  {p.isPlaceholder && <Badge tone="demo">Placeholder</Badge>}
                </>
              }
            />
          </div>
        </div>
        <div className="min-w-0">
          <ProductBuyBox
            product={{
              slug: p.slug,
              name: p.name,
              price: p.price,
              salePrice: p.salePrice,
              stock: p.stock,
              maxPerOrder: p.maxPerOrder,
              options: p.options,
              variants: p.variants,
              rating: p.rating,
              highlights: p.highlights,
              weightGrams: p.weightGrams,
              collection: p.collection,
              wholesale: p.wholesale,
              isPlaceholder: p.isPlaceholder,
              images: p.images,
              brandName: brand?.name ?? p.brand,
              partCode: partCode(p.collection, p.id),
              brandSlug: p.brand,
              collectionName: collection?.name ?? p.collection,
              reviewCount: p.reviews.length,
            }}
            flash={flash}
            whatsapp={{ number: whatsappNumber, template: settings.whatsapp.productTemplate }}
            emi={settings.emi}
            shipping={{ freeAboveInr: settings.shipping.freeAboveInr, flatBelowInr: settings.shipping.flatBelowInr }}
            cod={settings.cod}
            carriers={carriers}
            zones={zones}
            dutiesNotice={settings.international.dutiesNotice}
            tradeMinOrderInr={settings.wholesale.minOrderInr}
          />
        </div>
      </div>

      <section className="mt-12 md:mt-16" aria-label="Product information">
        <Tabs
          tabs={[
            {
              label: "Description",
              content: (
                <div className="max-w-3xl space-y-4 text-ink-2">
                  <p className="text-[1.0625rem] leading-relaxed">{p.description}</p>
                  {p.highlights.length > 0 && (
                    <ul className="list-inside list-disc space-y-1 marker:text-brand-signal">
                      {p.highlights.map((h) => <li key={h}>{h}</li>)}
                    </ul>
                  )}
                  {p.isPlaceholder && <p className="text-sm text-info">This is a placeholder product for the prototype. Neomoto will supply the real name, photos and specs.</p>}
                </div>
              ),
            },
            {
              label: "Specifications",
              content: (
                <dl className="nums max-w-2xl border-t border-line-strong text-sm">
                  {specs.map(([k, v]) => (
                    <div key={k} className="rule-ticks grid grid-cols-[9rem_1fr] gap-4 py-3 sm:grid-cols-[12rem_1fr]">
                      <dt className="tech text-[0.75rem] font-semibold uppercase leading-5 tracking-[0.08em] text-ink-3">{k}</dt>
                      <dd className="text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              ),
            },
            {
              label: "Shipping & returns",
              content: (
                <div className="max-w-3xl space-y-3 text-ink-2">
                  <p>Orders leave our Bengaluru workshop in 1–2 business days with tracking. Standard delivery is free in India over ₹{settings.shipping.freeAboveInr.toLocaleString("en-IN")}; below that it is a flat ₹{settings.shipping.flatBelowInr}. Faster couriers are offered at checkout.</p>
                  <p>Damaged in transit or faulty? Tell us within 7 days of delivery with an unboxing photo or video and we&apos;ll replace it. Parts that have been fitted, modified or ridden can&apos;t be returned.</p>
                  <p>International orders ship to a flat zone rate. Import duties and taxes are paid by the buyer on delivery.</p>
                </div>
              ),
            },
          ]}
        />
      </section>

      <div className="mt-12 md:mt-16">
        <Reviews slug={p.slug} productName={p.name} reviews={p.reviews} />
      </div>

      {related.length > 0 && (
        <section className="mt-14 md:mt-20">
          <SectionHeader eyebrow="Complete the build" title="You might also like" href={`/collections/${p.collection}`} linkLabel={`More ${collection?.name ?? ""}`.trim()} />
          <Carousel label="Related products">
            {related.map((r) => <ShopProductCard key={r.slug} product={toCard(r, brands, collections)} />)}
          </Carousel>
        </section>
      )}
    </div>
  );
}
