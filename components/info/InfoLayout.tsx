import Link from "next/link";
import { cn } from "@/lib/format";
import { Breadcrumb } from "@/components/ui/Breadcrumb";

export const INFO_NAV = [
  { href: "/about", label: "About Neomoto" },
  { href: "/contact", label: "Contact us" },
  { href: "/faq", label: "FAQ" },
  { href: "/policies/shipping", label: "Shipping policy" },
  { href: "/policies/refund", label: "Refund policy" },
  { href: "/policies/privacy", label: "Privacy policy" },
  { href: "/policies/terms", label: "Terms & conditions" },
];

/** S5 shell for info and policy pages: breadcrumb, title block with the slash motif, side nav on desktop. */
export function InfoLayout({
  active,
  eyebrow,
  title,
  intro,
  meta,
  children,
}: {
  active: string;
  eyebrow: string;
  title: string;
  intro?: string;
  meta?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-5 md:px-6 md:pb-24 lg:px-8">
      <Breadcrumb className="mb-4" items={[{ label: "Home", href: "/" }, { label: title }]} />
      <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-12">
        <nav aria-label="Help and policies" className="mb-6 lg:mb-0">
          <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:sticky lg:top-32 lg:mx-0 lg:flex-col lg:gap-0.5 lg:px-0">
            {INFO_NAV.map((l) => {
              const on = l.href === active;
              return (
                <li key={l.href} className="shrink-0">
                  <Link
                    href={l.href}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "block rounded-full border px-3 py-1.5 text-sm lg:rounded-md lg:border-0 lg:border-l-2 lg:px-3 lg:py-2",
                      on ? "border-ink bg-ink font-semibold text-white lg:border-brand-signal lg:bg-brand-tint lg:text-brand-strong" : "border-line-strong bg-surface text-ink-2 hover:text-ink lg:border-transparent lg:bg-transparent lg:hover:bg-sunken",
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <article className="min-w-0">
          <header className="mb-6 border-b border-line pb-6 md:mb-8">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="mt-1.5 flex items-center gap-3 text-[1.875rem] font-bold md:text-[2.5rem]">
              <span aria-hidden className="inline-block h-7 w-2.5 shrink-0 -skew-x-[12deg] rounded-[1px] bg-brand-signal md:h-9" />
              {title}
            </h1>
            {intro && <p className="mt-3 max-w-2xl text-[1.0625rem] text-ink-2">{intro}</p>}
            {meta && <div className="mt-3 text-sm text-ink-3">{meta}</div>}
          </header>
          {children}
        </article>
      </div>
    </div>
  );
}
