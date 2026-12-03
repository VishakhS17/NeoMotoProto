import { getBrands, getCollections, getProducts, getSettings } from "@/lib/data";
import { DesignSystemDemo } from "./DesignSystemDemo";
import type { MegaMenuData } from "@/components/ui/MegaMenu";
import { partCode } from "@/lib/format";

export const metadata = { title: "Design system" };

export default async function DesignSystemPage() {
  const [products, collections, brands, settings] = await Promise.all([getProducts(), getCollections(), getBrands(), getSettings()]);
  const brandName = Object.fromEntries(brands.map((b) => [b.slug, b.name]));
  const cards = products.map((p) => ({ ...p, brandName: brandName[p.brand], partCode: partCode(p.collection, p.id) }));
  const pick = (slugs: string[]) => slugs.map((s) => cards.find((c) => c.slug === s)!).filter(Boolean);
  const menu: MegaMenuData = {
    collections: collections.map((c) => ({ slug: c.slug, name: c.name, tagline: c.tagline, count: products.filter((p) => p.collection === c.slug).length })),
    brands: brands.map((b) => ({ slug: b.slug, name: b.name, count: products.filter((p) => p.brand === b.slug).length })),
    featured: { slug: "neo-performance-suspension-bear-650", name: "Neo Performance Suspension · Bear 650", image: "/products/neo-performance-suspension-bear-650-1.jpg", caption: "New launch" },
  };
  return (
    <DesignSystemDemo
      menu={menu}
      emi={{ minInr: settings.emi.minInr, annualRatePercent: settings.emi.annualRatePercent }}
      showcase={pick(["neo-performance-suspension-bear-650", "neomoto-adventure-foldable-escape-mirror", "ktm-clear-clutch-cover-kit", "asmax-s2-intercom", "placeholder-disc-rotor-320-front"])}
      carousel={cards.filter((c) => !c.isPlaceholder).slice(0, 8)}
      total={products.length}
    />
  );
}
