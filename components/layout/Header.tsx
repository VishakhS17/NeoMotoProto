"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, Truck, User, X } from "lucide-react";
import type { ShellData } from "@/lib/shell";
import { cn } from "@/lib/format";
import { Logo } from "@/components/brand/Logo";
import { MegaMenu } from "@/components/ui/MegaMenu";
import { useShop } from "@/components/providers/ShopProvider";
import { SearchBox } from "./SearchBox";
import { RegionSelector } from "./RegionSelector";
import { MobileNav } from "./MobileNav";
import { bikeLinks } from "@/lib/nav";


function Count({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="nums absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-signal px-1 text-[0.6875rem] font-bold leading-none text-white">
      {n > 99 ? "99+" : n}
    </span>
  );
}

function IconLink({ href, label, children, onClick, className }: { href?: string; label: string; children: React.ReactNode; onClick?: () => void; className?: string }) {
  const cls = cn("relative grid size-10 place-items-center rounded-md text-ink transition-colors hover:bg-sunken hover:text-brand", className);
  return href ? (
    <Link href={href} aria-label={label} title={label} className={cls}>{children}</Link>
  ) : (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={cls}>{children}</button>
  );
}

/** Small click/hover dropdown used for the "Motorcycle" menu. Ordinary search links, not a fitment engine. */
function BikeMenu() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); };
  }, [open]);
  return (
    <div ref={wrap} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cn("nav-tech flex h-12 items-center gap-1", open ? "text-brand" : "text-ink hover:text-brand")}>
        Motorcycle <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 w-72 rounded-b-lg border border-line bg-surface p-2 shadow-pop">
          <p className="eyebrow px-2 pb-1 pt-1">Popular builds</p>
          {bikeLinks.map((b) => (
            <Link key={b.q} href={`/products?q=${encodeURIComponent(b.q)}`} onClick={() => setOpen(false)} className="block rounded-md px-2 py-2 text-sm font-medium text-ink hover:bg-sunken hover:text-brand">
              {b.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Header({ data }: { data: ShellData }) {
  const { cartCount, wishlist, setCartOpen } = useShop();
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  // Scroll state (inspiration map #2): the sticky header lifts with a shadow once the page moves.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setSearchOpen(false);
  }

  const navLink = (href: string, label: string) => {
    const here = pathname === href || pathname.startsWith(`${href}/`); // pages under it count too
    return (
      <Link href={href} aria-current={here ? "page" : undefined} className={cn("nav-tech flex h-12 items-center transition-colors hover:text-brand", here ? "text-brand" : "text-ink")}>
        {label}
      </Link>
    );
  };

  return (
    <>
    <header className={cn("sticky top-0 z-40 border-b bg-surface/95 backdrop-blur transition-[box-shadow,border-color] duration-200 supports-[backdrop-filter]:bg-surface/90", scrolled ? "border-transparent shadow-pop" : "border-line")}>
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-2 px-2 sm:px-4 md:gap-4 md:px-6 lg:h-[72px] lg:px-8">
        <IconLink label="Open menu" onClick={() => setNavOpen(true)} className="lg:hidden">
          <Menu className="size-[22px]" />
        </IconLink>
        <Link href="/" aria-label="Neomoto home" className="shrink-0 px-1 text-[1.375rem] md:text-[1.625rem]">
          <Logo />
        </Link>

        <SearchBox data={data} className="mx-4 hidden max-w-xl flex-1 lg:block xl:mx-10" />
        <div className="flex-1 lg:hidden" />

        <div className="flex items-center gap-0.5 md:gap-1">
          <IconLink label={searchOpen ? "Close search" : "Search"} onClick={() => setSearchOpen((s) => !s)} className="lg:hidden">
            {searchOpen ? <X className="size-[22px]" /> : <Search className="size-[22px]" />}
          </IconLink>
          <RegionSelector className="hidden sm:block" />
          <Link href="/track" className="hidden h-10 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-ink hover:bg-sunken hover:text-brand xl:flex">
            <Truck className="size-[20px]" /> Track order
          </Link>
          <IconLink href="/track" label="Track order" className="hidden md:grid xl:hidden">
            <Truck className="size-[22px]" />
          </IconLink>
          <IconLink href="/account/wishlist" label={`Wishlist${wishlist.length ? `, ${wishlist.length} items` : ""}`} className="hidden sm:grid">
            <Heart className="size-[22px]" />
            <Count n={wishlist.length} />
          </IconLink>
          <IconLink href="/account" label="Account" className="hidden sm:grid">
            <User className="size-[22px]" />
          </IconLink>
          <IconLink label={`Cart${cartCount ? `, ${cartCount} items` : ""}`} onClick={() => setCartOpen(true)}>
            <ShoppingBag className="size-[22px]" />
            <Count n={cartCount} />
          </IconLink>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-line px-4 py-3 lg:hidden">
          <SearchBox data={data} autoFocus onNavigate={() => setSearchOpen(false)} />
        </div>
      )}

      <nav aria-label="Main" className="relative hidden border-t border-line lg:block">
        <div className="mx-auto flex max-w-[1320px] items-center gap-3.5 px-8 xl:gap-8">
          <MegaMenu label="Categories" data={{ collections: data.collections, brands: data.brands, featured: data.featured }} />
          {navLink("/products?sort=new", "New Launch")}
          <BikeMenu />
          {navLink("/configurator", "Configurator")}
          {navLink("/brands/neomoto", "Neomoto parts")}
          {/* Small laptops: the strip above already links to Wholesale, so the row can fit. */}
          <div className="hidden xl:block">{navLink("/wholesale", "Wholesale")}</div>
          {navLink("/#our-projects", "#OurProjects")}
          {navLink("/contact", "Contact")}
          <span className="ml-auto hidden items-center gap-2 whitespace-nowrap text-sm text-ink-2 min-[1600px]:inline-flex">
            <span aria-hidden className="inline-block h-3 w-1.5 -skew-x-[12deg] bg-brand-signal" />
            No-cost EMI on Neo Performance suspension
          </span>
        </div>
      </nav>

    </header>
    {/* Outside <header>: its backdrop-filter would otherwise trap the fixed drawer inside the header box. */}
    <MobileNav open={navOpen} onClose={() => setNavOpen(false)} data={data} />
    </>
  );
}
