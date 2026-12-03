import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { getCollections } from "@/lib/data";
import { buttonClass } from "@/components/ui/Button";

export default async function NotFound() {
  const collections = await getCollections();
  return (
    <SiteShell>
      <div className="mx-auto max-w-[1320px] px-4 py-12 md:px-8 md:py-20">
        <div className="clip-slash relative overflow-hidden rounded-xl border border-line bg-surface p-6 sm:p-10 md:p-14">
          <div aria-hidden className="absolute -right-16 top-0 hidden h-full w-64 -skew-x-[12deg] bg-sunken md:block" />
          <div aria-hidden className="absolute right-52 top-0 hidden h-full w-3 -skew-x-[12deg] bg-brand-signal md:block" />
          <div className="relative max-w-xl">
            <p aria-hidden className="display text-[4rem] leading-none text-brand-signal md:text-[5.5rem]">404</p>
            <h1 className="mt-4">
              <span className="display block text-[1.6rem] md:text-[2.25rem]">Wrong turn.</span>
              <span className="mt-2 block text-[1.125rem] md:text-[1.375rem]">This road doesn&apos;t go anywhere.</span>
            </h1>
            <p className="mt-3 text-ink-2">The page may have moved, or the link has a typo. Search for a part, or pick up from one of these collections.</p>
            <form action="/products" className="mt-6 flex max-w-md gap-2" role="search">
              <label className="sr-only" htmlFor="nf-q">Search parts</label>
              <input id="nf-q" name="q" placeholder="Search parts, brands, bikes" className="h-11 min-w-0 flex-1 rounded-md border border-line-strong bg-surface px-3" />
              <button type="submit" className={buttonClass("primary", "md")}>Search</button>
            </form>
            <ul className="mt-6 flex flex-wrap gap-2">
              {collections.map((c) => (
                <li key={c.slug}>
                  <Link href={`/collections/${c.slug}`} className="inline-flex h-9 items-center rounded-full border border-line-strong bg-surface px-3.5 text-sm hover:border-ink">{c.name}</Link>
                </li>
              ))}
            </ul>
            <Link href="/" className="mt-8 inline-flex items-center gap-1.5 font-semibold text-brand hover:text-brand-strong">
              Back to home <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
