import Link from "next/link";
import Image from "next/image";
import { getCollections, getProducts } from "@/lib/data";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { PrototypeNotice } from "@/components/layout/PrototypeNotice";

// Phase 1 foundation landing. The full storefront home (S1) replaces this in the next phase.
export default async function Home() {
  const [products, collections] = await Promise.all([getProducts(), getCollections()]);
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-12 md:px-8 md:py-20">
        <Logo className="text-3xl md:text-4xl" />
        <p className="eyebrow mt-10">Phase 1 · foundation</p>
        <h1 className="mt-2 max-w-3xl text-[2.25rem] font-bold leading-tight md:text-[3.5rem]">Performance motorcycle accessories and parts.</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-2">
          Store redesign prototype. The catalogue holds <span className="nums font-semibold text-ink">{products.length}</span> products across{" "}
          <span className="nums font-semibold text-ink">{collections.length}</span> collections. Storefront screens arrive in the next phase.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/design-system">View design system</Button>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-5">
          {collections.map((c) => {
            const n = products.filter((p) => p.collection === c.slug).length;
            return (
              <li key={c.slug}>
                <Link href="/design-system" className="group block overflow-hidden rounded-lg border border-line bg-surface hover:border-line-strong">
                  <div className="relative aspect-[4/3] border-b border-line bg-surface">
                    <Image src={c.heroImage} unoptimized={c.heroImage.endsWith(".svg")} alt="" fill sizes="(min-width:768px) 25vw, 50vw" className="object-contain p-3 mix-blend-multiply" />
                  </div>
                  <div className="flex items-baseline justify-between p-3">
                    <span className="font-semibold group-hover:text-brand">{c.name}</span>
                    <span className="nums text-sm text-ink-3">{n}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
      <PrototypeNotice />
    </div>
  );
}
