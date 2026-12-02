import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollection, getCollections, getProductsByCollection } from "@/lib/data";
import { getListingData } from "@/lib/catalog";
import { parseFilters } from "@/lib/listing";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { LandingHero } from "@/components/listing/LandingHero";
import { ProductListing } from "@/components/listing/ProductListing";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateStaticParams() {
  return (await getCollections()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCollection((await params).slug);
  return { title: c ? `${c.name} · Neomoto` : "Collection not found · Neomoto", description: c?.description };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const [collection, collections] = await Promise.all([getCollection(slug), getCollections()]);
  if (!collection) notFound();
  const sp = await searchParams;
  const [products, data] = await Promise.all([getProductsByCollection(slug), getListingData((p) => p.collection === slug)]);
  const prices = products.map((p) => p.salePrice ?? p.price);
  const brandCount = new Set(products.map((p) => p.brand)).size;
  const reviews = products.flatMap((p) => p.reviews);
  const avg = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : null;

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-5 md:px-6 md:pb-24 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Collections", href: "/products" }, { label: collection.name }]} className="mb-3" />
      <LandingHero
        eyebrow="Collection"
        title={collection.name}
        tagline={collection.tagline}
        description={collection.description}
        image={collection.heroImage}
        placeholder={collection.heroImage.endsWith(".svg")}
        stats={[
          { value: String(products.length), label: products.length === 1 ? "part" : "parts" },
          { value: String(brandCount), label: brandCount === 1 ? "brand" : "brands" },
          ...(avg ? [{ value: `${avg.toFixed(1)}★`, label: `${reviews.length} reviews` }] : []),
        ]}
        fromInr={prices.length ? Math.min(...prices) : null}
        links={collections.map((c) => ({ href: `/collections/${c.slug}`, label: c.name, active: c.slug === slug }))}
      />
      <div className="mt-6 md:mt-8">
        <ProductListing key={JSON.stringify(sp)} initial={parseFilters(sp)} locked={{ cat: slug }} {...data} />
      </div>
    </div>
  );
}
