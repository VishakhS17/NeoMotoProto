import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBrand, getBrands, getProductsByBrand } from "@/lib/data";
import { getListingData } from "@/lib/catalog";
import { parseFilters } from "@/lib/listing";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { LandingHero } from "@/components/listing/LandingHero";
import { ProductListing } from "@/components/listing/ProductListing";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateStaticParams() {
  return (await getBrands()).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await getBrand((await params).slug);
  return { title: b ? `${b.name} · Neomoto` : "Brand not found · Neomoto", description: b?.description };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const [brand, brands] = await Promise.all([getBrand(slug), getBrands()]);
  if (!brand) notFound();
  const sp = await searchParams;
  const [products, data] = await Promise.all([getProductsByBrand(slug), getListingData((p) => p.brand === slug)]);
  const prices = products.map((p) => p.salePrice ?? p.price);
  const cats = new Set(products.map((p) => p.collection)).size;
  const onSale = products.filter((p) => p.salePrice && p.salePrice < p.price).length;

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-5 md:px-6 md:pb-24 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Brands", href: "/brands" }, { label: brand.name }]} className="mb-3" />
      <LandingHero
        eyebrow={brand.slug === "neomoto" ? "Our own line" : "Brand"}
        title={brand.name}
        tagline={brand.tagline}
        description={brand.description}
        image={brand.heroImage}
        stats={[
          { value: String(products.length), label: products.length === 1 ? "product" : "products" },
          { value: String(cats), label: cats === 1 ? "category" : "categories" },
          ...(onSale ? [{ value: String(onSale), label: "on sale now" }] : []),
        ]}
        fromInr={prices.length ? Math.min(...prices) : null}
        links={brands.map((b) => ({ href: `/brands/${b.slug}`, label: b.name, active: b.slug === slug }))}
      />
      <div className="mt-6 md:mt-8">
        <ProductListing key={JSON.stringify(sp)} initial={parseFilters(sp)} locked={{ brand: slug }} {...data} />
      </div>
    </div>
  );
}
