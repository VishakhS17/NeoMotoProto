import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { FromPrice } from "@/components/home/HomeClient";

/** S3 hero banner for collection and brand landing pages. Uses the 12° slash motif and the clipped corner. */
export function LandingHero({
  eyebrow,
  title,
  tagline,
  description,
  image,
  stats,
  fromInr,
  links,
  placeholder,
}: {
  eyebrow: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  stats: { value: string; label: string }[];
  fromInr: number | null;
  links?: { href: string; label: string; active?: boolean }[];
  placeholder?: boolean;
}) {
  const svg = image.endsWith(".svg");
  return (
    <section className="clip-slash relative overflow-hidden rounded-xl border border-line bg-surface">
      <div aria-hidden className="absolute -right-20 top-0 hidden h-full w-[42%] -skew-x-[12deg] bg-sunken md:block" />
      <div aria-hidden className="absolute right-[35%] top-0 hidden h-full w-2.5 -skew-x-[12deg] bg-brand-signal md:block" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-brand-signal md:hidden" />
      <div className="relative grid md:grid-cols-[1.25fr_1fr]">
        <div className="p-5 pt-6 sm:p-8 md:py-10 lg:p-12">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-2 font-display text-[2rem] font-bold leading-[1.05] tracking-tight sm:text-[2.5rem] lg:text-[3rem]">{title}</h1>
          <p className="mt-2 font-display text-lg font-semibold text-brand md:text-xl">{tagline}</p>
          <p className="mt-3 max-w-xl text-ink-2">{description}</p>
          <dl className="nums mt-6 flex flex-wrap gap-x-8 gap-y-3">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className="font-display text-2xl font-bold text-ink">{s.value}</dd>
                <dt className="text-xs text-ink-3">{s.label}</dt>
              </div>
            ))}
            {fromInr != null && (
              <div>
                <dd className="text-2xl"><span className="font-display font-bold text-ink [&_span]:font-bold"><FromPrice inr={fromInr} /></span></dd>
                <dt className="text-xs text-ink-3">Starting price</dt>
              </div>
            )}
          </dl>
        </div>
        <div className={cn("relative hidden md:block", "md:min-h-[320px]")}>
          <Image
            src={image}
            unoptimized={svg}
            alt=""
            fill
            priority
            sizes="(min-width:1024px) 40vw, 45vw"
            className={cn(svg ? "object-contain p-12 opacity-80" : "object-contain p-8 mix-blend-multiply lg:p-12")}
          />
          {placeholder && <Badge tone="demo" className="absolute bottom-4 right-6">Placeholder art</Badge>}
        </div>
      </div>
      {links && links.length > 0 && (
        <nav aria-label="Related" className="relative border-t border-line">
          <ul className="no-scrollbar flex gap-2 overflow-x-auto px-5 py-3 sm:px-8 lg:px-12">
            {links.map((l) => (
              <li key={l.href} className="shrink-0">
                <Link
                  href={l.href}
                  aria-current={l.active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full border px-3 text-sm",
                    l.active ? "border-ink bg-ink font-semibold text-white" : "border-line-strong bg-surface text-ink hover:border-ink",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </section>
  );
}
