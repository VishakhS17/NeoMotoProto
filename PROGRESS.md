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

## Phase d2: site shell and home (2026-12-01)

Done
- Shell (`components/layout/`, used by `app/(store)/layout.tsx` and `app/not-found.tsx`):
  rotating announcement bar (free-shipping threshold in the chosen currency, tracked delivery,
  EMI, trade accounts; sales line, Track order, Wholesale on desktop); sticky header with logo,
  search with live suggestions (products with converted prices, collection chips, popular
  searches, keyboard navigation), country and currency selector (I1), Track order, wishlist and
  cart counts, account; desktop mega-menu over the 8 collections with counts, brands and a
  featured launch; "Motorcycle" dropdown (plain search links, no fitment engine); mobile
  drawer; footer with policy links, contact details, payment chips and "© 2026 Neomoto";
  floating WhatsApp button (wa.me with the page prefilled); prototype notice; branded 404.
- Browser state: `lib/local-store.ts` (useSyncExternalStore over localStorage);
  `ShopProvider` (cart and wishlist); `CurrencyProvider` now also holds the ship-to country
  (choosing a country switches its default currency). Minimal cart drawer with quantity cap,
  stock warning and free-shipping progress bar (full cart page comes with C1).
- Home: hero with two calls to action and two promo tiles; six trust chips; collection tiles
  with counts; New Launches carousel; "The NeoMoto World" brand band; Best Sellers grid;
  featured reviews; #OurProjects (placeholder tiles); "Join the Neomoto crew" signup that
  writes a demo email to `nm_outbox` for the U2 outbox page.
- Currency: every price, the announcement and the trust chips convert; the choice persists.
- QA: `scripts/qa-shell.mjs` (drawer, search, mega-menu, region, USD switch, WhatsApp href,
  add to cart). Screenshots in `screenshots/d2/`. 0px horizontal overflow at 360. eslint,
  tsc and `next build` clean. Access gate (307 to /access, cookie on ?code=) and noindex
  header plus meta checked on the production build. Fixed: drawer trapped inside the header
  (backdrop-filter), review grid overflow at 360, flag emoji not rendering on Windows,
  decorative slashes covering text on mobile.

Known gaps
- Links to /products, /collections, /brands, /track, /account, /cart, /checkout, /contact,
  /wholesale, /policies and /demo/outbox show the branded 404 until their phases.

## Phase d2b: inspiration pass on shell and home (2026-12-02)

Done
- Studied all three sources read-only. Xpedition: code plus live screenshots at 1440 and 390
  (reference/xpedition/). Tron Play World: front-end code only. Not run, because it needs its
  DB and env (rule 1) and would render real customer data (rule 2); see HUMAN_TASKS.md.
  slickshop: existing captures. Notes in reference/inspiration-notes.md (gitignored).
- DESIGN.md §10 "Inspiration map": 12 decisions (Xpedition 5, Tron 4, slickshop 2, original 1),
  with rejected ideas and reasons.
- Applied (separate commit, revertable): hero tag and two-tone headline; header shadow on
  scroll; hairline-divided trust strip; circular collection bubbles; 4px card lift; Best
  Sellers collection tabs (keyboard arrows); review summary with star distribution; proof
  numbers in the NeoMoto World band; scroll reveal (rAF check, reduced-motion and print safe).
  The announcement bar now also pauses on keyboard focus.
- QA: before and after shots in screenshots/d2b/ at 360, 768 and 1440; qa-shell rerun into
  screenshots/d2b/qa/. 0 px horizontal overflow at 360. tsc, eslint and next build clean.
  Fixed during QA: placeholder art clipped in bubbles, truncated taglines, first bubble against
  the edge at 360, and sections left hidden after fast scroll jumps.

Honest verdict per change
- Better: trust strip (about 40% shorter on mobile, calmer on desktop); collection bubbles
  (section about 75% shorter at 360 and more distinctive, but lose the taglines and the three
  placeholder collections look empty until real photos arrive); Best Sellers tabs (real
  interaction); review summary (stronger social proof); proof numbers (fills the band well).
- Small but positive: hero two-tone headline and tag; card lift; header shadow.
- Neutral: scroll reveal. It adds polish but no information, and it costs a little JS.

Known gaps
- On `next start`, prefetches of routes not built yet (/products, /collections/*,
  /policies/*) never finish, so "networkidle" waits hang. qa-shell now waits for load. This
  goes away when D3 adds those routes.

## Phase d3: listing, landing pages, product page, info pages (2026-12-03)

Done
- S2 listing `/products`: filters for price (buckets plus custom min/max in the chosen currency),
  category, brand, collection (curated sets in `lib/curated.ts`: plain merchandising sets, not a
  fitment engine), discount and in stock, with live facet counts. Seven sorts, load more (12 at a
  time with progress), active-filter chips, a mobile filter drawer with "Show N results", and state
  kept in the URL. Search is `/products?q=` (synonyms such as silencer→exhaust); `/search` redirects
  there. Branded empty state with popular searches. Logic is in `lib/listing.ts`.
- S3 `/collections/[slug]` and `/brands/[slug]`: hero banner (slash motif, stats, starting price,
  sibling chips) above the listing with that facet locked. Plus a `/brands` index.
- S4 `/products/[slug]`: gallery with hover-lens zoom, full-screen 2.5× viewer and mobile swipe;
  variant chips (sold-out options struck through); quantity capped at min(limit, stock, flash cap);
  Add to cart, Buy now, wishlist; quick view modal on every product card; tabs for description,
  specs (HSN, GST, weight) and shipping; reviews with distribution filter, sort, load more and
  write-a-review (saved locally, "Awaiting moderation"); trust notes; related carousel; mobile
  sticky add-to-cart bar.
- A2 WhatsApp ask: wa.me link with product, variant, converted price and page link.
- A3 EMI widget: "from ₹x/month", no-cost offer on suspension, bank plan table (banks in
  settings.json), Pay Later, the below-₹3,000 state and an India-only note for other currencies.
- A1 trade panel: MOQ and tier table, trade status (none, pending, approved, with a demo toggle) and
  a "Request bulk quote" form (GSTIN check) that saves to `nm_quotes` and the demo outbox. Parts
  outside the trade programme show a bulk-quote-only state.
- A4/I1 delivery estimator (`lib/shipping.ts`, reusable by checkout): India gives three mock
  couriers by PIN, weight and prepaid/COD with cheapest and fastest tags, COD rules with reasons, a
  non-serviceable PIN state, and the choice saved to `nm_ship_pref`. Abroad gives the zone rate,
  ETA and duties notice.
- S5: `/policies/{shipping,refund,privacy,terms}`, `/faq`, `/about` and `/contact` (WhatsApp topics
  with preview), with content in `data/pages.json` read through lib/data.ts. New branded 404.
- QA: `scripts/qa-d3.mjs` (63/63 checks) and `scripts/qa-d3-mobile.mjs`. Screenshots are in
  `screenshots/d3/` at 360, 768 and 1440. tsc, eslint and next build are clean. Fixed during QA:
  delivery header overflowing at 360, the sticky sidebar clipping the filters, the quote form not
  prefilling trade details, and the mobile sticky bar not appearing.

Known gaps
- Buy now goes to /checkout, and /cart, /checkout, /track, /wholesale, /account and /demo/outbox
  are still the 404 until D4+. Product pages are static, so the flash sale is evaluated at build.

## Phase d4: cart, checkout, orders, demo pages, accounts (2026-12-03)

Scope: steps 1–3 of the D4 prompt only (C1, C2, C3, C4, U1, U2). Wholesale (A1 cart tiers, B2B),
admin, polish/Lighthouse and the README come in later prompts.

Done
- Plumbing: `lib/commerce.ts` (server, via lib/data.ts) builds a serialisable commerce config
  (catalogue meta, coupons, couriers, zones, COD/EMI rules, store info) passed through
  `CommerceProvider` in the root layout. Pure maths in `lib/pricing.ts` (stock checks, coupons,
  totals, GST rows, EMI plans); orders in `lib/orders.ts` (`nm_orders`); accounts in `lib/auth.ts`.
- C1 `/cart` page and the drawer share `CartLineItem`: quantity capped by stock, per-order limit
  and flash-sale cap (with the flash message), remove, low-stock and sold-out warnings that block
  checkout, coupon box with reasons (expired, minimum, collection-only), free-shipping bar, EMI hint.
- C2 `/checkout` (focused layout): guest or signed in (saved addresses, save new address);
  contact → address (+ gift message, hide prices, gift wrap) → delivery → payment. Indian PIN
  validation with PIN-to-state check; country-specific fields for 10 countries (I1). Domestic:
  3 mock couriers with cheapest/fastest tags, pre-selected from the product page and shown in the
  summary. Payment: UPI, card, netbanking, card EMI (bank + tenure, no-cost on suspension ≥ ₹10,000,
  "EMI not available below ₹3,000"), Pay Later, COD with its reason when unavailable (value limits,
  suspension/rims, remote PINs, courier without COD, abroad). International: zone rate, duties
  notice and acknowledgement, charged in the display currency. GST breakdown (CGST+SGST in
  Karnataka, IGST elsewhere, zero-rated export). Stock re-check on Pay with a "sold out" dialog.
- Fake gateway `/pay/[id]` ("DemoPay", test mode) with Success, Fail, Pending and Closed tab;
  15-minute stock hold with countdown; closed tab is confirmed by a simulated webhook ~8 s later.
- C3 `/checkout/confirmation/[id]` (success plus failed/pending/confirming states, guest password
  setup), `/orders/[id]` (tracking timeline with demo "Next step", Refresh with failure state,
  retry payment, switch to COD, activity log, WhatsApp help), `/invoice/[id]` (print-to-PDF GST
  invoice: HSN/SAC, CGST/SGST or IGST, amount in words, gift receipt, export note), `/track` lookup.
- C4 `/demo/failure-scenarios`: 12 button-driven simulations, each creating real demo orders
  you can open (payment fails, tab closed, duplicate/late webhook, amount mismatch, last item two
  shoppers, sold out during checkout, unpaid stock released, COD cancelled, courier booking fails
  with fallback, tracking refresh fails, email fails with retry, manual refund). "Run all".
- U2 `/demo/outbox`: filters by type, rendered email preview, failed/retry state, buttons to
  simulate abandoned-cart and review-request emails. Order, payment, shipping, refund, OTP,
  welcome and quote emails all land here.
- U1: `/account/login` (email OTP shown on screen, email/phone + password, mock Google chooser,
  demo account fill), `/account/signup` (email OTP, or phone + password with strength meter; no SMS),
  `/account/forgot` (OTP → new password), guest password setup (confirmation, order page,
  `/account/set-password`), `/account` overview, orders (tabs), wishlist, addresses (add/edit/
  delete/default, country-aware), profile (details, change/set password, sign-in methods). OTP:
  5-minute expiry, 30-second resend, 3 tries. Demo rider gets seeded addresses and 2 past orders.
- QA: `scripts/qa-d4.mjs` 55/55 (guest online, COD and international orders end to end; all four
  gateway outcomes; retry; invoice GST; all 12 scenarios; outbox; every sign-up/sign-in variant).
  `scripts/screenshots.mjs` accepts `STATE=.qa-state.json` for stateful pages. Screenshots in
  `screenshots/d4/` (360, 768, 1440) and `screenshots/d4/qa/`. tsc, eslint, next build clean.
  Fixed during QA: guest-setup card vanishing after sign-up on the order page, order page width
  not matching the header, "1 items", wrapping outbox pill on mobile.

Traceability (this phase): C1 /cart + drawer · C2 /checkout, /pay/[id] · C3 /checkout/confirmation/[id],
/orders/[id], /invoice/[id], /track · C4 /demo/failure-scenarios · U1 /account/* · U2 /demo/outbox ·
A3 checkout EMI · A4 courier choice to summary · I1 international checkout.

Known gaps
- Demo orders and accounts live in one browser's localStorage; another browser can't see them.
- Trade-account tier pricing in the cart and B2B invoice (A1) come with the wholesale step.
- Catalogue stock is static; "sold out" states use demo overrides (`nm_stock_override`).
