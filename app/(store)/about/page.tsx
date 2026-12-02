import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAbout, getBrands, getProducts } from "@/lib/data";
import { InfoLayout } from "@/components/info/InfoLayout";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "About · Neomoto" };

export default async function AboutPage() {
  const [about, brands, products] = await Promise.all([getAbout(), getBrands(), getProducts()]);
  const hero = products.find((p) => p.slug === "neo-performance-suspension-bear-650") ?? products[0];
  return (
    <InfoLayout active="/about" eyebrow="Our story" title={about.title} intro={about.intro}>
      <div className="max-w-4xl space-y-10">
        <div className="clip-slash relative grid overflow-hidden rounded-xl border border-line bg-surface sm:grid-cols-[1fr_1fr]">
          <div className="relative aspect-[4/3] border-b border-line sm:aspect-auto sm:border-b-0 sm:border-r">
            <Image src={hero.images[0]} alt="Neo Performance rear suspension" fill sizes="(min-width:640px) 40vw, 100vw" className="object-contain p-8 mix-blend-multiply" />
          </div>
          <dl className="nums grid grid-cols-2 gap-6 p-6 md:p-8">
            {[
              { v: String(products.length), l: "parts in the catalogue" },
              { v: String(brands.length), l: "brands we support" },
              { v: "Bengaluru", l: "workshop and dispatch" },
              { v: "Mon–Sat", l: "9am – 7pm IST support" },
            ].map((s) => (
              <div key={s.l}>
                <dd className="font-display text-2xl font-bold">{s.v}</dd>
                <dt className="text-sm text-ink-3">{s.l}</dt>
              </div>
            ))}
          </dl>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {about.points.map((p) => (
            <li key={p.title} className="rounded-lg border border-line bg-surface p-5">
              <span aria-hidden className="block h-4 w-1.5 -skew-x-[12deg] bg-brand-signal" />
              <h2 className="mt-3 text-lg font-semibold">{p.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{p.body}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3">
          <Link href="/brands/neomoto" className={buttonClass("primary", "md")}>Shop NeoMoto parts <ArrowRight className="size-4" /></Link>
          <Link href="/contact" className={buttonClass("secondary", "md")}>Book a workshop fitting</Link>
        </div>
        <p className="text-xs text-ink-3">Story copy is a draft for the prototype; Neomoto will confirm the final wording.</p>
      </div>
    </InfoLayout>
  );
}
