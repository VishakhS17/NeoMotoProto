// Curated collections used by the listing's "Collection" filter. These are ordinary merchandising
// collections (some named after bike models). They are NOT a fitment engine or a "Shop by Bike" garage.
import type { Product } from "@/lib/types";

const hasTag = (p: Product, ...tags: string[]) => p.tags.some((t) => tags.includes(t));

export const CURATED: { slug: string; name: string; match: (p: Product, bestSellers: string[]) => boolean }[] = [
  { slug: "new-launches", name: "New Launches", match: (p) => p.ribbon === "New Arrival" || p.ribbon === "New" },
  { slug: "best-sellers", name: "Best Sellers", match: (p, best) => best.includes(p.slug) },
  { slug: "re-650", name: "Royal Enfield 650 collection", match: (p) => hasTag(p, "Super Meteor 650", "Shotgun 650", "Interceptor 650", "Continental GT 650", "Bear 650") },
  { slug: "ktm", name: "KTM Duke & RC collection", match: (p) => hasTag(p, "KTM", "Duke", "RC") },
  { slug: "adventure", name: "Adventure & touring", match: (p) => hasTag(p, "Adventure", "Himalayan") },
  { slug: "rider-comms", name: "Rider comms & gadgets", match: (p) => hasTag(p, "Helmet") || p.brand === "asmax" },
  { slug: "universal", name: "Universal fit", match: (p) => hasTag(p, "Universal") },
];
