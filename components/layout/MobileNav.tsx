"use client";
import Link from "next/link";
import { ChevronRight, Heart, Mail, Phone, Truck, User } from "lucide-react";
import type { ShellData } from "@/lib/shell";
import { Drawer } from "@/components/ui/Drawer";
import { Logo } from "@/components/brand/Logo";
import { Accordion } from "@/components/ui/Accordion";
import { RegionPanel } from "./RegionSelector";
import { bikeLinks } from "@/lib/nav";

export function MobileNav({ open, onClose, data }: { open: boolean; onClose: () => void; data: ShellData }) {
  const row = "flex items-center justify-between px-4 py-3 text-[0.9375rem] font-semibold text-ink hover:bg-sunken";
  return (
    <Drawer open={open} onClose={onClose} side="left" title={<Logo className="text-xl" />}>
      <div className="pb-6">
        <div className="grid grid-cols-3 gap-2 border-b border-line p-4">
          {[
            { href: "/account", label: "Account", Icon: User },
            { href: "/account/wishlist", label: "Wishlist", Icon: Heart },
            { href: "/track", label: "Track order", Icon: Truck },
          ].map(({ href, label, Icon }) => (
            <Link key={href} href={href} onClick={onClose} className="flex flex-col items-center gap-1.5 rounded-lg border border-line py-3 text-xs font-semibold text-ink hover:border-ink">
              <Icon className="size-5 text-brand" /> {label}
            </Link>
          ))}
        </div>

        <p className="eyebrow px-4 pb-1 pt-5">Shop by collection</p>
        <ul>
          {data.collections.map((c) => (
            <li key={c.slug}>
              <Link href={`/collections/${c.slug}`} onClick={onClose} className={row}>
                <span>{c.name}</span>
                <span className="flex items-center gap-2 text-sm font-normal text-ink-3">
                  <span className="nums">{c.count}</span> <ChevronRight className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-2 border-t border-line">
          <Link href="/products?sort=new" onClick={onClose} className={row}>New Launch <ChevronRight className="size-4 text-ink-3" /></Link>
          <Link href="/products" onClick={onClose} className={row}>All products <ChevronRight className="size-4 text-ink-3" /></Link>
          <div className="px-4">
            <Accordion
              items={[
                {
                  title: "Motorcycle",
                  content: (
                    <ul className="-mt-1 pb-2">
                      {bikeLinks.map((b) => (
                        <li key={b.q}>
                          <Link href={`/products?q=${encodeURIComponent(b.q)}`} onClick={onClose} className="block py-2 text-sm text-ink-2 hover:text-brand">{b.label}</Link>
                        </li>
                      ))}
                    </ul>
                  ),
                },
                {
                  title: "Brands",
                  content: (
                    <ul className="-mt-1 pb-2">
                      {data.brands.map((b) => (
                        <li key={b.slug}>
                          <Link href={`/brands/${b.slug}`} onClick={onClose} className="flex justify-between py-2 text-sm text-ink-2 hover:text-brand">
                            {b.name} <span className="nums text-ink-3">{b.count}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ),
                },
              ]}
            />
          </div>
          <Link href="/configurator" onClick={onClose} className={row}>Bike configurator <ChevronRight className="size-4 text-ink-3" /></Link>
          <Link href="/wholesale" onClick={onClose} className={row}>Wholesale &amp; trade <ChevronRight className="size-4 text-ink-3" /></Link>
          <Link href="/#our-projects" onClick={onClose} className={row}>#OurProjects <ChevronRight className="size-4 text-ink-3" /></Link>
          <Link href="/contact" onClick={onClose} className={row}>Contact <ChevronRight className="size-4 text-ink-3" /></Link>
        </div>

        <div className="mx-4 mt-4 rounded-lg border border-line bg-sunken p-4">
          <p className="eyebrow mb-3">Country &amp; currency</p>
          <RegionPanel />
        </div>

        <div className="space-y-2 px-4 pt-5 text-sm text-ink-2">
          <a href={`tel:${data.store.salesPhone.replace(/\s/g, "")}`} className="nums flex items-center gap-2 hover:text-brand"><Phone className="size-4" /> Sales {data.store.salesPhone}</a>
          <a href={`mailto:${data.store.email}`} className="flex items-center gap-2 hover:text-brand"><Mail className="size-4" /> {data.store.email}</a>
          <p className="text-xs text-ink-3">{data.store.hours}</p>
        </div>
      </div>
    </Drawer>
  );
}
