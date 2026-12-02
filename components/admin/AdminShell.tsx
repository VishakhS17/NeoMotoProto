"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeIndianRupee, Bell, Boxes, Building2, ClipboardList, ExternalLink, FileUp, Globe2, Home, KeyRound, LayoutDashboard, Lock,
  MessageCircle, Monitor, Package, PlusSquare, Search, ShieldCheck, Star, Tag, Timer, Truck, Users, Waypoints,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { PrototypeNotice } from "@/components/layout/PrototypeNotice";
import { createLocalStore } from "@/lib/local-store";
import { cn } from "@/lib/format";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { useAdminSeed } from "@/lib/admin-orders";

export type AdminRole = "owner" | "operations" | "marketing" | "support";
export const adminRoleStore = createLocalStore<AdminRole>("nm_admin_role", "owner");

type Area = "orders" | "products" | "customers" | "marketing" | "wholesale" | "settings" | "reports";
type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; area: Area; isNew?: boolean };

/** Which areas each role can open (mirrors data/admin.json roles; visual only). */
export const ROLE_ACCESS: Record<AdminRole, Area[]> = {
  owner: ["orders", "products", "customers", "marketing", "wholesale", "settings", "reports"],
  operations: ["orders", "products", "customers", "wholesale", "settings", "reports"],
  marketing: ["orders", "products", "customers", "marketing", "reports"],
  support: ["orders", "products", "customers", "wholesale"],
};

export const NAV: { group: string; items: NavItem[] }[] = [
  { group: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, area: "reports" }] },
  {
    group: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ClipboardList, area: "orders" },
      { href: "/admin/orders/new", label: "Manual order", icon: PlusSquare, area: "orders" },
      { href: "/admin/customers", label: "Customers", icon: Users, area: "customers" },
    ],
  },
  {
    group: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products", icon: Package, area: "products" },
      { href: "/admin/inventory", label: "Inventory", icon: Boxes, area: "products" },
      { href: "/admin/reviews", label: "Reviews", icon: Star, area: "marketing" },
      { href: "/admin/import", label: "Catalogue import", icon: FileUp, area: "products", isNew: true },
    ],
  },
  {
    group: "Marketing",
    items: [
      { href: "/admin/marketing", label: "Homepage", icon: Home, area: "marketing" },
      { href: "/admin/coupons", label: "Coupons", icon: Tag, area: "marketing" },
      { href: "/admin/flash-sales", label: "Flash sales", icon: Timer, area: "marketing" },
      { href: "/admin/redirects", label: "SEO redirects", icon: Waypoints, area: "marketing", isNew: true },
    ],
  },
  { group: "Wholesale", items: [{ href: "/admin/wholesale", label: "Tiers, approvals, quotes", icon: Building2, area: "wholesale", isNew: true }] },
  {
    group: "Settings",
    items: [
      { href: "/admin/zones", label: "Zones & currencies", icon: Globe2, area: "settings", isNew: true },
      { href: "/admin/couriers", label: "Couriers", icon: Truck, area: "settings", isNew: true },
      { href: "/admin/emi", label: "EMI & Pay Later", icon: BadgeIndianRupee, area: "settings", isNew: true },
      { href: "/admin/whatsapp", label: "WhatsApp", icon: MessageCircle, area: "settings", isNew: true },
      { href: "/admin/roles", label: "Staff & roles", icon: KeyRound, area: "settings" },
      { href: "/admin/security", label: "Two-factor sign-in", icon: ShieldCheck, area: "settings" },
    ],
  },
];

const ROLE_LABEL: Record<AdminRole, string> = { owner: "Owner", operations: "Operations", marketing: "Marketing", support: "Support" };

function activeHref(path: string) {
  const all = NAV.flatMap((g) => g.items.map((i) => i.href));
  return all.filter((h) => path === h || (h !== "/admin" && path.startsWith(h + "/"))).sort((a, b) => b.length - a.length)[0] ?? "/admin";
}

/** M1/M2 admin frame: desktop-only sidebar, top bar with a demo role switcher, prototype notice. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  useAdminSeed(useCommerce());
  const role = adminRoleStore.useValue();
  const current = activeHref(path);
  const item = NAV.flatMap((g) => g.items).find((i) => i.href === current);
  const allowed = !item || ROLE_ACCESS[role].includes(item.area);

  return (
    <>
      {/* Below 1024 px: the admin is desktop-only (CLAUDE.md M1). */}
      <div className="grid min-h-dvh place-items-center bg-paper p-6 lg:hidden" data-testid="admin-desktop-only">
        <div className="max-w-sm rounded-xl border border-line bg-surface p-6 text-center shadow-pop">
          <Monitor className="mx-auto size-10 text-brand" />
          <Logo className="mt-4 text-2xl" />
          <h1 className="mt-3 text-xl font-bold">The admin is a desktop tool</h1>
          <p className="mt-2 text-sm text-ink-2">Open it on a screen at least 1024 px wide. The storefront works on every size.</p>
          <Link href="/" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">Back to the store</Link>
          <p className="mt-6 text-xs text-ink-3">Design prototype · mock data · not a live store</p>
        </div>
      </div>

      <div className="hidden min-h-dvh bg-paper lg:flex">
        <aside className="sticky top-0 flex h-dvh w-[248px] self-start shrink-0 flex-col border-r border-line bg-surface">
          <Link href="/admin" className="flex items-center gap-2 border-b border-line px-5 py-4">
            <Logo className="text-[1.35rem]" />
            <span className="condensed mt-1 rounded bg-ink px-1.5 py-0.5 text-[0.625rem] font-bold uppercase tracking-wider text-white">Admin</span>
          </Link>
          <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-3">
            {NAV.map((g) => (
              <div key={g.group} className="mb-2">
                <p className="condensed px-2 pb-1 text-[0.6875rem] font-bold uppercase tracking-wider text-ink-3">{g.group}</p>
                <ul>
                  {g.items.map((i) => {
                    const on = i.href === current;
                    const can = ROLE_ACCESS[role].includes(i.area);
                    return (
                      <li key={i.href}>
                        <Link
                          href={i.href}
                          aria-current={on ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-md px-2 py-[5px] text-sm",
                            on ? "bg-brand-tint font-semibold text-brand-strong" : "text-ink-2 hover:bg-sunken hover:text-ink",
                            !can && "opacity-55",
                          )}
                        >
                          <i.icon className="size-4 shrink-0" />
                          <span className="min-w-0 flex-1 truncate">{i.label}</span>
                          {!can && <Lock className="size-3.5 text-ink-3" aria-label="No access for this role" />}
                          {i.isNew && can && <span className="condensed rounded bg-brand-signal px-1 text-[0.625rem] font-bold uppercase leading-4 tracking-wide text-white">New</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
          <div className="border-t border-line px-5 py-3 text-xs text-ink-3">
            <p>Prototype admin · visual only</p>
            <p className="mt-0.5">Neomoto · Bengaluru</p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-line bg-surface/95 px-6 backdrop-blur">
            <label className="relative flex max-w-md flex-1 items-center">
              <span className="sr-only">Search admin</span>
              <Search className="pointer-events-none absolute left-3 size-4 text-ink-3" />
              <input placeholder="Search orders, products, customers (demo)" className="h-9 w-full rounded-md border border-line bg-paper pl-9 pr-3 text-sm placeholder:text-ink-3" />
            </label>
            <div className="ml-auto flex items-center gap-3">
              <span className="condensed rounded-full bg-info-tint px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wider text-info">Demo data</span>
              <Link href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-2 hover:text-brand">View store <ExternalLink className="size-3.5" /></Link>
              <button type="button" aria-label="Notifications (demo)" className="relative grid size-9 place-items-center rounded-md text-ink-2 hover:bg-sunken">
                <Bell className="size-[18px]" />
                <span className="absolute right-2 top-2 size-2 rounded-full bg-brand-signal" />
              </button>
              <label className="flex items-center gap-2 text-sm">
                <span className="text-ink-3">Viewing as</span>
                <select
                  value={role}
                  onChange={(e) => adminRoleStore.set(e.target.value as AdminRole)}
                  className="h-9 rounded-md border border-line-strong bg-surface px-2 text-sm font-semibold"
                  data-testid="admin-role"
                >
                  {(Object.keys(ROLE_LABEL) as AdminRole[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                </select>
              </label>
            </div>
          </header>
          <main id="main" className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-6 xl:px-8">
            {allowed ? children : <NoAccess role={ROLE_LABEL[role]} />}
          </main>
          <PrototypeNotice />
        </div>
      </div>
    </>
  );
}

function NoAccess({ role }: { role: string }) {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl border border-line bg-surface p-8 text-center" data-testid="admin-no-access">
      <Lock className="mx-auto size-10 text-ink-3" />
      <h1 className="mt-3 text-xl font-bold">{role} can&apos;t open this screen</h1>
      <p className="mt-2 text-sm text-ink-2">Roles are set under Staff &amp; roles. Switch “Viewing as” to Owner to see it.</p>
      <button type="button" onClick={() => adminRoleStore.set("owner")} className="mt-4 text-sm font-semibold text-brand hover:underline">View as Owner</button>
    </div>
  );
}
