import Link from "next/link";
import { BadgeCheck, PackageSearch, Truck } from "lucide-react";

/** Two-panel layout for sign-in, sign-up and password reset. */
export function AuthLayout({ title, intro, children }: { title: string; intro: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[1080px] gap-8 px-4 py-8 md:py-14 lg:grid-cols-[1fr_440px] lg:gap-14">
      <div className="order-2 lg:order-1">
        <div className="clip-slash hidden h-full rounded-xl bg-ink p-10 text-white lg:flex lg:flex-col">
          <p className="eyebrow !text-brand-signal">Neomoto account</p>
          <p className="mt-3 font-display text-3xl font-bold leading-tight">Your garage of parts,<br /><span className="text-brand-signal">orders and invoices.</span></p>
          <ul className="mt-8 space-y-4 text-white/85">
            <li className="flex gap-3"><PackageSearch className="size-5 shrink-0 text-brand-signal" /> Track every order and download GST invoices</li>
            <li className="flex gap-3"><Truck className="size-5 shrink-0 text-brand-signal" /> Saved addresses for one-tap checkout</li>
            <li className="flex gap-3"><BadgeCheck className="size-5 shrink-0 text-brand-signal" /> Keep a wishlist for your next build</li>
          </ul>
          <p className="mt-auto pt-10 text-sm text-white/60">Prefer not to sign up? You can always <Link href="/checkout" className="underline">check out as a guest</Link>.</p>
        </div>
      </div>
      <div className="order-1 lg:order-2">
        <h1 className="text-[1.875rem] font-bold md:text-[2.25rem]">{title}</h1>
        <div className="mt-1 text-ink-2">{intro}</div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
