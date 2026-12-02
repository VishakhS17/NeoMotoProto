"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LayoutGrid, LogIn, LogOut, MapPin, Package, UserRound } from "lucide-react";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/format";
import { signOut, useSession, type Account } from "@/lib/auth";

const NAV = [
  { href: "/account", label: "Overview", icon: LayoutGrid },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/profile", label: "Profile", icon: UserRound },
];

/** Account shell: sidebar on desktop, scrolling tabs on mobile. Pages that need a session show a sign-in prompt. */
export function AccountFrame({ title, children, requireAuth = true }: { title: string; children: (account: Account | null) => React.ReactNode; requireAuth?: boolean }) {
  const hydrated = useHydrated();
  const { account } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-5 md:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Account", href: "/account" }, ...(pathname !== "/account" ? [{ label: title }] : [])]} />
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[240px_1fr] lg:gap-10">
        <nav aria-label="Account" className="-mx-4 overflow-x-auto px-4 no-scrollbar lg:mx-0 lg:overflow-visible lg:px-0">
          {hydrated && account && (
            <div className="mb-4 hidden items-center gap-3 lg:flex">
              <span className="grid size-11 place-items-center rounded-full bg-brand font-display text-base font-bold text-white">{account.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
              <span className="min-w-0 text-sm"><b className="block truncate">{account.name}</b><span className="block truncate text-ink-3">{account.email ?? account.phone}</span></span>
            </div>
          )}
          <ul className="flex gap-2 lg:flex-col lg:gap-0.5">
            {NAV.map((n) => {
              const on = pathname === n.href;
              const I = n.icon;
              return (
                <li key={n.href} className="shrink-0">
                  <Link href={n.href} aria-current={on ? "page" : undefined} className={cn("flex h-10 items-center gap-2.5 rounded-md px-3 text-sm font-semibold", on ? "bg-ink text-white lg:bg-brand-tint lg:text-brand-strong" : "border border-line bg-surface text-ink-2 hover:text-ink lg:border-0 lg:bg-transparent lg:hover:bg-sunken")}>
                    <I className="size-4" /> {n.label}
                  </Link>
                </li>
              );
            })}
            {hydrated && account && (
              <li className="shrink-0 lg:mt-3 lg:border-t lg:border-line lg:pt-3">
                <button type="button" onClick={() => { signOut(); router.push("/"); }} className="flex h-10 items-center gap-2.5 rounded-md border border-line bg-surface px-3 text-sm font-semibold text-ink-2 hover:text-danger lg:w-full lg:border-0 lg:bg-transparent lg:hover:bg-sunken">
                  <LogOut className="size-4" /> Sign out
                </button>
              </li>
            )}
          </ul>
        </nav>
        <div className="min-w-0">
          <h1 className="text-[1.75rem] font-bold md:text-[2.25rem]">{title}</h1>
          <div className="mt-5">
            {!hydrated ? (
              <div className="space-y-3"><Skeleton className="h-24" /><Skeleton className="h-40" /></div>
            ) : requireAuth && !account ? (
              <EmptyState
                icon={<LogIn />}
                title="Sign in to see this page"
                body="Your orders, addresses and profile are kept in your Neomoto account."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Link href={`/account/login?next=${encodeURIComponent(pathname)}`} className={buttonClass("primary", "md")} data-testid="account-signin">Sign in</Link>
                    <Link href="/account/signup" className={buttonClass("secondary", "md")}>Create account</Link>
                  </div>
                }
              />
            ) : (
              children(account)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
