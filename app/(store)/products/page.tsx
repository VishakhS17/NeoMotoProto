import type { Metadata } from "next";
import Link from "next/link";
import { getListingData, POPULAR_SEARCHES } from "@/lib/catalog";
import { parseFilters } from "@/lib/listing";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ProductListing } from "@/components/listing/ProductListing";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = parseFilters(await searchParams);
  return { title: q ? `Search: ${q} · Neomoto` : "All parts and accessories · Neomoto" };
}

export default async function ProductsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const initial = parseFilters(sp);
  const data = await getListingData();
  const isSearch = !!initial.q;

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-5 md:px-6 md:pb-24 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: isSearch ? "Search" : "All parts" }]} />
      <header className="mb-5 mt-3 md:mb-7">
        <p className="eyebrow">{isSearch ? "Search results" : "Shop"}</p>
        <h1 className="mt-1 flex items-center gap-3 text-[1.875rem] font-bold md:text-[2.5rem]">
          <span aria-hidden className="inline-block h-7 w-2.5 -skew-x-[12deg] rounded-[1px] bg-brand-signal md:h-9" />
          {isSearch ? <span className="min-w-0 break-words">“{initial.q}”</span> : "All parts and accessories"}
        </h1>
        {!isSearch && (
          <p className="mt-2 max-w-2xl text-ink-2">
            Suspension, exhausts, lighting and the details that finish a build. Stocked and shipped from Bengaluru.
          </p>
        )}
        {isSearch && (
          <p className="mt-2 text-sm text-ink-2">
            Searching names, brands, collections and bike models. <Link href="/products" className="font-semibold text-brand hover:underline">Clear search</Link>
          </p>
        )}
      </header>
      {/* key: a new search from the header remounts the listing with fresh state */}
      <ProductListing key={JSON.stringify(sp)} initial={initial} popularSearches={POPULAR_SEARCHES} {...data} />
    </div>
  );
}
