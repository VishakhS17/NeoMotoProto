import Link from "next/link";
import { Clock, Mail, MapPin, Phone, Headphones } from "lucide-react";
import type { ShellData } from "@/lib/shell";
import { Logo } from "@/components/brand/Logo";
import { PrototypeNotice } from "./PrototypeNotice";

const help = [
  { href: "/track", label: "Track your order" },
  { href: "/policies/shipping", label: "Shipping policy" },
  { href: "/policies/refund", label: "Refund policy" },
  { href: "/policies/privacy", label: "Privacy policy" },
  { href: "/policies/terms", label: "Terms & conditions" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact us" },
];
const business = [
  { href: "/wholesale", label: "Wholesale & trade accounts" },
  { href: "/wholesale#apply", label: "Apply for a trade account" },
  { href: "/wholesale#programme", label: "Trade tier prices" },
  { href: "/brands/neomoto", label: "About Neomoto parts" },
  { href: "/#our-projects", label: "#OurProjects" },
];
const pay = ["UPI", "Visa", "Mastercard", "RuPay", "Net banking", "EMI", "Pay Later", "COD"];

function Col({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h2 className="eyebrow mb-3 !text-ink">{title}</h2>
      {children}
    </div>
  );
}

export function Footer({ data }: { data: ShellData }) {
  const s = data.store;
  const link = "text-sm text-ink-2 hover:text-brand";
  return (
    <footer className="mt-auto border-t border-line bg-sunken">
      <div className="mx-auto max-w-[1320px] px-4 pb-8 pt-12 md:px-6 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.3fr] lg:gap-8">
          <div className="col-span-2 max-w-sm md:col-span-3 lg:col-span-1">
            <Logo className="text-[1.75rem]" />
            <p className="mt-4 text-sm text-ink-2">
              {s.tagline}. Designed, tested and shipped from our Bengaluru workshop, for riders who would rather ride than wait.
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {pay.map((p) => (
                <span key={p} className="condensed rounded border border-line-strong bg-surface px-2 py-1 text-[0.6875rem] font-semibold uppercase tracking-wide text-ink-2">{p}</span>
              ))}
            </div>
          </div>

          <Col title="Shop">
            <ul className="space-y-2">
              {data.collections.map((c) => (
                <li key={c.slug}><Link href={`/collections/${c.slug}`} className={link}>{c.name}</Link></li>
              ))}
            </ul>
          </Col>
          <Col title="Help">
            <ul className="space-y-2">
              {help.map((l) => <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>)}
            </ul>
          </Col>
          <Col title="Business" className="col-span-2 md:col-span-1">
            <ul className="space-y-2">
              {business.map((l) => <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>)}
            </ul>
          </Col>
          <Col title="Contact" className="col-span-2 md:col-span-3 lg:col-span-1">
            <ul className="space-y-3 text-sm text-ink-2">
              <li><a href={`mailto:${s.email}`} className="flex items-start gap-2.5 hover:text-brand"><Mail className="mt-0.5 size-4 shrink-0 text-brand" />{s.email}</a></li>
              <li><a href={`tel:${s.salesPhone.replace(/\s/g, "")}`} className="nums flex items-start gap-2.5 hover:text-brand"><Phone className="mt-0.5 size-4 shrink-0 text-brand" />Sales {s.salesPhone}</a></li>
              <li><a href={`tel:${s.supportPhone.replace(/\s/g, "")}`} className="nums flex items-start gap-2.5 hover:text-brand"><Headphones className="mt-0.5 size-4 shrink-0 text-brand" />Support {s.supportPhone}</a></li>
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-brand" />{s.address}</li>
              <li className="flex items-start gap-2.5"><Clock className="mt-0.5 size-4 shrink-0 text-brand" />{s.hours}</li>
            </ul>
          </Col>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line-strong/60 pt-6 text-xs text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>{s.copyright}. All prices include GST.</p>
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/policies/privacy" className="hover:text-brand">Privacy</Link>
            <Link href="/policies/terms" className="hover:text-brand">Terms</Link>
            <Link href="/policies/shipping" className="hover:text-brand">Shipping</Link>
            <Link href="/policies/refund" className="hover:text-brand">Refunds</Link>
          </p>
        </div>
      </div>
      <PrototypeNotice />
    </footer>
  );
}
