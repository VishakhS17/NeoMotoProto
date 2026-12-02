import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getBrands, getProducts } from "@/lib/data";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeader } from "@/components/ui/SectionHeader";

export const metadata: Metadata = { title: "Brands · Neomoto" };

export default async function BrandsIndex() {
  const [brands, products] = await Promise.all([getBrands(), getProducts()]);
  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-5 md:px-6 md:pb-24 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Brands" }]} className="mb-4" />
      <SectionHeader eyebrow="The NeoMoto World" title="Brands we stock and support" description="Our own Neo Performance and Neo MX lines, plus the brands we fit on our own bikes." />
      <ul className="grid gap-3 sm:grid-cols-2 md:gap-5">
        {brands.map((b) => {
          const n = products.filter((p) => p.brand === b.slug).length;
          return (
            <li key={b.slug}>
              <Link href={`/brands/${b.slug}`} className="group flex h-full items-center gap-4 rounded-lg border border-line bg-surface p-4 transition-[box-shadow,border-color,translate] hover:-translate-y-1 hover:border-line-strong hover:shadow-pop md:p-5">
                <span className="relative size-20 shrink-0 overflow-hidden rounded-md border border-line bg-surface md:size-28">
                  <Image src={b.heroImage} alt="" fill sizes="112px" className="object-contain p-2 mix-blend-multiply" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-xl font-bold">{b.name}</span>
                  <span className="mt-1 block text-sm text-ink-2">{b.tagline}</span>
                  <span className="nums mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                    {n} {n === 1 ? "product" : "products"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
