# Progress

## Phase 1: foundation (2026-12-01)

Done
- Scaffold: Next.js 16.4 (App Router, Turbopack), TypeScript, Tailwind v4, next/font, lucide
  icons, git. `.env.example` (DATABASE_URL, NEXT_PUBLIC_WHATSAPP_NUMBER,
  PROTOTYPE_ACCESS_CODE). `proxy.ts` access gate (Next 16's name for middleware, off when
  unset), noindex header plus meta. Footer notice "Design prototype · mock data · not a live
  store" via `PrototypeNotice`.
- Reference capture (gitignored `reference/`): neomoto.in and slickshop.in home, collection and
  product screenshots at 1440 and 390 px; Neomoto logo raster; brand extraction (accent
  `#E2510E`, font Sora). Total ≈ 85 polite requests at about 1 per second.
- Tron Play World studied read-only, with notes in `reference/tron-notes.md`. No code, data
  or branding was copied; no .env, DB or uploads were opened.
- Catalogue: `data/products.json` holds **36 products**. 25 are real (scraped from the
  neomoto.in store sitemap, with images in `public/products`) and 11 are clearly named
  placeholders. All 8 collections are covered. It includes 8 products with variants, 1
  sold out (Asmax S2 Intercom), 1 low stock (KTM Clear Clutch Kit, 2 left), 23 on sale,
  8 with wholesale MOQ and tiers, 55 mock reviews, weights, HSN and GST.
- Data files: collections, brands, coupons, flash-sales, currencies, zones, countries,
  carriers, users (demo only) and settings. `lib/data.ts` is the single access point
  (server-only). Types are in `lib/types.ts`.
- `DESIGN.md`: direction, AA colour tokens, Sora with Archivo, spacing, radius, shadow,
  motion and components.
- Design system: tokens in `app/globals.css`. Components: Button, Badge, Chip/TrustChip,
  Price (currency plus EMI), ProductCard, SectionHeader, Carousel, MegaMenu, Drawer, Modal,
  Tabs, Accordion, Breadcrumb, Toast, Skeleton and EmptyState. There is a showcase at
  `/design-system`.
- QA: `npm run build`, `tsc` and `eslint` are clean. Screenshots are in
  `screenshots/phase1-foundation/` at 360, 768 and 1440 px. Fixed the carousel arrows
  overlapping "See all", uneven card heights and grey image wells.

Scripts
- `scripts/scrape-neomoto.mjs`, `scripts/build-catalogue.mjs`,
  `scripts/capture-reference.mjs` and `scripts/screenshots.mjs <phase> /routes…`
  (start the server first).

Next
- S1–S5 storefront (header, home, listing, product pages, info pages), then cart, checkout,
  accounts, modules and admin.

Known gaps
- `/products`, `/collections/*` and `/brands/*` links on the showcase return 404 until
  phase 2.
