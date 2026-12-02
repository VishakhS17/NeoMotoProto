import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { PrototypeNotice } from "@/components/layout/PrototypeNotice";

/** Focused checkout chrome: logo, secure label and a way back to the cart. No menus, no distractions. */
export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-4 px-4 md:px-6">
          <Link href="/" aria-label="Neomoto home" className="text-[1.375rem] md:text-[1.5rem]"><Logo /></Link>
          <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-2">
            <Lock className="size-4 text-success" /> <span className="hidden sm:inline">Secure checkout</span><span className="sm:hidden">Secure</span>
          </p>
          <Link href="/cart" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-2 hover:text-brand">
            <ArrowLeft className="size-4" /> Cart
          </Link>
        </div>
      </header>
      <main id="main" className="flex-1">{children}</main>
      <footer className="mt-10 border-t border-line bg-surface">
        <nav className="mx-auto flex max-w-[1180px] flex-wrap gap-x-5 gap-y-2 px-4 py-4 text-xs text-ink-3 md:px-6" aria-label="Policies">
          <Link href="/policies/shipping" className="hover:text-brand">Shipping</Link>
          <Link href="/policies/refund" className="hover:text-brand">Refunds</Link>
          <Link href="/policies/privacy" className="hover:text-brand">Privacy</Link>
          <Link href="/policies/terms" className="hover:text-brand">Terms</Link>
          <Link href="/contact" className="hover:text-brand">Help</Link>
          <span className="ml-auto">© 2026 Neomoto</span>
        </nav>
        <PrototypeNotice />
      </footer>
    </div>
  );
}
