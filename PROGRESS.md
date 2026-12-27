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

## Phase d5: wholesale, admin, polish, README and deploy notes (2026-12-03)

Scope: steps 4–7 of the D4 prompt (A1 completion, M1, M2, polish and checks, docs).

Done
- A1 wholesale: `/wholesale` landing (programme tier table, with cards on phones; how it works;
  trade FAQ), trade application with validation and "Fill demo details", mock approval after 6 s
  (`lib/trade.ts`), status card, quote list. Cart: `priceLines(..., tradeApproved)` applies tier
  prices from each part's MOQ, lifts the retail per-order cap (stock only), shows MOQ and
  next-tier nudges, and holds tier prices back below the ₹15,000 trade minimum with a reason.
  Summary shows the trade account, GSTIN and savings. Checkout prefills company and GSTIN; orders
  carry `trade`; the invoice becomes "Tax invoice · B2B" with tier notes and an ITC line.
  `/wholesale/invoice-preview` renders a B2B invoice from the trade cart or a sample order.
  The seeded trade@example.com sign-in arrives with an approved trade account.
- M1 admin (`/admin`, desktop only; below 1024 px a notice): dashboard (paid-order KPIs, 30-day
  chart, needs-attention, latest orders, top sellers), orders list with filters, order detail with
  push-to-courier (and simulated API failure) and manual tracking that update the customer's
  order page, manual order wizard with price override (reason required, logged), products,
  inventory (reorder view), coupons, flash-sale cap, review moderation (includes reviews written
  in this browser), homepage marketing, customers, staff and roles matrix ("Viewing as" role
  switcher locks screens), 2FA setup. Mock data in `data/admin.json` via `getAdminData()`.
- M2 "New in this build": wholesale tiers, approvals (approving this browser's application
  updates the storefront) and quotes (send quote → outbox); zones, countries and currencies;
  courier settings with fallback order, COD rules and a rate tester; EMI and Pay Later with a
  shopper preview; WhatsApp number, template preview and topics; SEO redirect manager (CSV upload,
  sample CSV, loop, chain, duplicate and self checks, flatten chains); catalogue import wizard
  (upload, column mapping, row validation, simulated import).
- Polish: page titles no longer repeat "· Neomoto"; footer notice links to Admin, Outbox and
  Failure scenarios; accessibility fixes (closed drawer is `inert`, star ratings and logo get
  `role="img"`, tab panel no longer on a list); contrast fixes (brand `#b9420a`, WhatsApp
  `#0f7c41`, sale badge, dark-band text); `/wholesale` overflow at 360 fixed.
- Docs: `PROTOTYPE_README.md` (run, demo accounts, 10-minute demo script, real vs simulated);
  `DEPLOY.md` sections (d) pre-share checklist and (e) redeploy.
- QA: `scripts/qa-d5.mjs` 47/47, `scripts/qa-d4.mjs` 55/55 rerun, tsc, eslint and `next build`
  clean. Screenshots at 360, 768 and 1440 in `screenshots/d5/` (0 px overflow) and
  `screenshots/d5/qa/`.
- Lighthouse mobile (production build, local, simulated slow 4G):
  home: performance 86, accessibility 100, best practices 100, SEO 63 (FCP 1.5 s, LCP 4.1 s, TBT 110 ms, CLS 0);
  product (Bear 650): performance 86, accessibility 100, best practices 100, SEO 63 (FCP 1.7 s, LCP 4.1 s, TBT 90 ms, CLS 0).

Traceability (every code, where to see it)
| Code | Where |
|---|---|
| S1 | `/` home, announcement bar, mega-menu (Categories), header search suggestions |
| S2 | `/products` filters, sort, load more, mobile filter drawer |
| S3 | `/collections/[slug]`, `/brands/[slug]`, `/brands` |
| S4 | `/products/[slug]` gallery zoom, variants, qty cap, wishlist, reviews, trust notes; quick view on cards |
| S5 | `/policies/*`, `/faq`, `/about`, `/contact` (WhatsApp topics) |
| A1 | `/wholesale`, product trade panel, cart tiers and MOQ, quote modal, `/wholesale/invoice-preview`, B2B `/invoice/[id]`, `/admin/wholesale` |
| A2 | Product "Ask about this product on WhatsApp", floating button, `/admin/whatsapp` |
| A3 | Product EMI widget, checkout EMI/Pay Later/no-cost, below-minimum state, `/admin/emi` |
| A4 | Product delivery estimator, checkout courier choice to summary, `/admin/couriers` |
| I1 | Header region selector, international checkout, `/admin/zones` |
| C1 | Cart drawer and `/cart` |
| C2 | `/checkout`, `/pay/[id]` (Success, Fail, Pending, Closed tab) |
| C3 | `/checkout/confirmation/[id]`, `/orders/[id]`, `/invoice/[id]`, `/track` |
| C4 | `/demo/failure-scenarios` |
| U1 | `/account/login`, `/account/signup`, `/account/forgot`, `/account/*` |
| U2 | `/demo/outbox` |
| M1 | `/admin`, `/admin/orders`, `/admin/orders/[id]`, `/admin/orders/new`, `/admin/products`, `/admin/inventory`, `/admin/coupons`, `/admin/flash-sales`, `/admin/reviews`, `/admin/marketing`, `/admin/customers`, `/admin/roles`, `/admin/security` |
| M2 | `/admin/wholesale`, `/admin/zones`, `/admin/couriers`, `/admin/emi`, `/admin/whatsapp`, `/admin/redirects`, `/admin/import` |

Known gaps
- Admin edits (other than order actions and trade approvals) are visual only and reset on reload.
- SEO is 63 in Lighthouse by design: the prototype is noindex.
- LCP is about 4 s on simulated slow 4G (large product photos through the image optimiser);
  real photography at web sizes and a CDN would bring it down.

## Deploy (2026-12-03)

Done
- Vercel project `neomoto-prototype` (scope vishakh-ss-projects) linked and deployed. As the
  project's first deploy, Vercel made it production: https://neomoto-prototype.vercel.app.
  The per-deploy URL is behind Vercel's own login (Deployment Protection on previews).
- `PROTOTYPE_ACCESS_CODE` set for production and preview (random; not stored in the repo).
- `scripts/qa-live.mjs` (BASE and CODE env vars): gate, noindex, home, product, checkout to the
  fake gateway, failure scenarios, admin, and 360/768/1440 px overflow and error pass. 42/42
  passed live. Screenshots in `screenshots/deploy/`.
- Pre-share checklist: `tsc` clean, `npm run build` clean, qa-d4 55/55 and qa-d5 47/47 locally.

Open (resolved later the same day, see below)
- Gate gap: `/products/<slug>` pages loaded without the code (matcher excluded `products/`).

## Gate fix and GitHub prep (2026-12-03)

Done
- `proxy.ts` matcher now skips only static assets (`_next/static`, `_next/image`, favicon,
  robots.txt, and paths ending in image, font, CSS or JS extensions). Product pages are gated;
  product images still load. Deployed to production with the Vercel CLI.
- `scripts/qa-live.mjs` extended: product pages redirect to `/access` without the code, product
  images load after it (product page and listing), raw image file served, noindex header and meta
  on product pages. 49/49 passed live.
- Secret scan of the working tree and full git history: no `.env` file ever committed (only
  `.env.example`, blank values), the access code appears in no file or commit, no tokens or keys.
  Only documented demo values (`demo1234` mock passwords, the mock 2FA display key). No rotation
  needed. `.gitignore` covers `.env*` (except `.env.example`), `/reference/` (captures of other
  sites), `node_modules`, `.next` and `.vercel`; Vercel's duplicate lines removed.
- DEPLOY.md: gate scope, where the code lives (Vercel only), how to change it, GitHub steps,
  WhatsApp number optional, qa-live usage. Example code removed from the docs.

GitHub
- `VishakhS17/NeoMotoProto` was found **public** (GitHub API); the push was held, then the owner
  approved pushing to the public repo. `main` pushed (first push to an empty repo, no force).
- Vercel project connected to the repo with `vercel git connect` after the owner added GitHub as a
  Vercel login connection. A push to `main` now deploys production.

## Edge pass (d6) (2026-12-03, branch `design/edge-pass`)

Done
- §1 Type: Xirod display (CC0 per the font's own name table; Latin + ₹ subset, 11 KB woff2 via
  `next/font/local`), Orbitron variable UI face (11.8 KB), Archivo body; Sora dropped (the logo
  wordmark is now SVG paths drawn from Sora's outlines, so it looks the same). Glyph test: Xirod
  is caps-only and has its own ₹. `MoneyText`/`Money`/`TechText`: Orbitron digits, Archivo
  currency sign. Heading rule moved to `@layer base` (product names on cards are Archivo again;
  before, the unlayered rule had been overriding `font-sans`).
- §2 HUD layer: tech grid, corner brackets, angled-cut buttons with glow (focus ring unclipped),
  part codes (`partCode()`), section indexes, light streak, spec rulers, dashed hover ring.
- §3 Pages: dark contained hero panel with letter reveal and -8° skew (logo pairing), Orbitron
  nav with skewed underline, Orbitron announcement bar, bubble ring, NeoMoto World grid, glow and
  count-up, newsletter grid, product page (brackets, part code, Orbitron H1, rulers, wrapping buy
  row), bold `/access` panel with a caret input (gate logic untouched). Checkout, admin and the
  invoice only inherit fonts and buttons; the invoice prints in Archivo exactly as before.
- QA: `scripts/qa-d6.mjs` 25/25 (overflow at 360/768/1440 on 14 routes, Orbitron ≥ 12px, Xirod
  rules, paper background, dark areas, part codes, brackets, hero fit and aria-label, Archivo
  product names and search suggestions, price fonts, focus ring, no idle loops, reduced motion,
  reveal once per session, count-up). qa-d4 55/55, qa-d5 47/47 (added a hydration wait before the
  bulk-quote click; in dev the first click could land before React attached handlers), qa-live
  49/49 against a local production build with the gate on. tsc, eslint and `next build` clean.
- New font weight 22.8 KB in total (budget 120 KB); Sora's ~37 KB removed.
- Screenshots: `screenshots/d6-edge/` (home, product, listing, collection, cart, checkout, `/access`,
  admin at 360/768/1440; glyph test; logo pairing; invoice print preview) and `screenshots/d6-edge/qa/`.

Open / for the owner
- Confirm Xirod's licence line on the download page (the file itself says CC0).
- The sign-in pages' ink side panel (since D4) is a dark area outside the d6 list; kept as is.
- The two home promo tiles also get hover brackets (asked for in §3), beyond the three places in
  the audit list.
- The letter reveal plays only on a hard load of the home page (not after client navigation).
- Turbopack dev sometimes serves a stale `globals.css` after edits; restart `next dev` if CSS
  changes don't show.

## d7: bike configurator, step 1 (branch `feature/configurator`)

- Owner asked for a GT 650 configurator: headlight, exhaust and wheels first, then 17-inch wheels
  with the stance to match. This step prepares the model; there are no swap options yet.
- Model: 160 MB / 3.92M faces / one fused mesh -> 7.1 MB / 455k triangles / separate parts.
  Pipeline and node names in `tools/bike/README.md`.
- Rebuilt as clean geometry: hubs, spokes, drilled discs, sprocket, chain, headers, silencers,
  headlight, dial faces. Kept from Meshy: tank, seat, frame, engine, forks, calipers, tyres.
- Preview page `/demo/configurator` (not linked from the site), three.js, `scripts/qa-d7.mjs`.
- First swap: LED headlight (black rim, winged-R crossbar, `tools/bike/led.py`), modelled from the
  owner's reference photo; halogen kept as the second option. LED is the default.
- Realism pass against seven reference images from the owner: white stripes and traced tank
  lettering, single left front disc with ABS ring, new tyres with tread, black-spring shocks with
  gold canisters, separate cooling fins, oil cooler, fuel cap, GT badge, colours and finishes per
  part, baked shading and floor shadow, new studio lighting. 533k triangles, 8.7 MB.
- Proportions pass against the owner's reference folder, measured on a factory side photo scaled by
  the wheel hubs: headlight 13% smaller, tyres about 5% smaller, bodywork 17 mm higher, tail 18 mm
  shorter, oil cooler moved back. New to measure: six-sided tail light, plate, indicators, fork,
  yokes, clocks, bars, levers, mirrors, mudguard, front caliper, engine side covers. Front wheel has
  one disc on the left and a closed black hub on the right. 688k triangles, 10.6 MB.
- Cockpit rebuilt from the owner's close-ups: speedometer now on the left, new dial faces with raised
  needles, chrome bezels, shaped clock bracket with wiring, sculpted top yoke with ignition, fork caps
  and badge, silver clip-on bars. Torn tank nose repaired. 712k triangles, 11 MB.
- Cockpit position corrected against the factory side and front photos: top yoke raised 24 mm, clocks
  tucked in to the ignition and tilted 5 degrees further to the rider, handlebars rebuilt as clip-ons
  (cast riser, split clamp with badge, straight bar, smooth grips).
- Known: foot controls, rear caliper and the crankcase around the covers are still Meshy's and look
  soft very close up. The oil cooler has no hoses. Tyres carry a size marking only, no maker's name.
- The SOW excludes a fitment engine. This is a visual configurator for one bike with no
  compatibility lookup; confirm with the client that it is an addition.

### d7: bench seat and 12 colours

- Seat picker: single seat (as before) or a one-piece bench seat traced from the owner's reference photo.
  The painted hump leaves with the single seat.
- Colour picker, named after the reference files: 120th Anniversary, Apex Grey, Black Magic, British Racing
  Green, Dr. Mayhem, Dux Deluxe, Ice Queen, Mr. Clean, Rocker Red (default), Slipstream Blue, Ventura Blue,
  Ventura Storm. Tank, seat hump, stripes, badges and both mudguards change; nothing else does.
- Stripe edges were measured on the factory side photos. Each colour was compared side by side with its photo.
- On desktop the bike stays pinned beside the options, because the list is now taller than the screen.
- `scripts/qa-d7.mjs` also checks all 24 colour and seat pairs, the seat switch and the pinned bike (18 checks).
- Not built, only listed for the owner: wheel, engine, exhaust, mirror and handlebar differences per colour.
- The configurator now has its own page, `/configurator`, linked from the top bar and the phone menu. The old
  `/demo/configurator` address redirects there. There is no homepage section, by the owner's choice.

### Configurator: gloss paint and chrome (2026-12-25)

- All 12 colours have a deep gloss lacquer. Mr. Clean is mirror chrome; 120th Anniversary is a near-black chrome.
- The scanned tank was rebuilt as an even, symmetrical surface (about 1 mm from the scan at most points), because
  mirror finishes showed every ripple. The seat hump was smoothed onto its own fitted surface.
- Paint, chrome and exhaust reflect a new high-contrast studio. The model is 13.8 MB (was 12.2 MB): glossy
  parts need finer surface directions.
- Checks: `scripts/qa-d7.mjs` 27/27, tsc, eslint and build clean.

### Configurator: engine and foot controls rebuilt (2026-12-25)

- Replaced the scan's melted engine with modelled parts, positioned from the owner's side photos: crankcase, head and
  barrel fins, twin-dome rocker cover, plug leads, throttle covers, exhaust clamps, oil filter and hoses, horn,
  front frame tubes, heel plates, pegs, brake pedal and gear lever. Left and right covers were reshaped.
- Hidden or unclear areas (between the engine and frame, the underside) are simplified. No side stand is modelled.
- Checks: `scripts/qa-d7.mjs`, tsc, eslint and build.
- Found while checking: on one page load the red tank showed black, because the graphics card had left the small copies
  of its texture empty. The page now makes those copies itself (`withOwnMipmaps` in `scene.ts`), and
  `qa-d7.mjs` checks that the red tank is red.

### Configurator: handlebars rebuilt to the photos (2026-12-25)

- Real camera positions were solved for four of the owner's photos, so each part could be placed in 3D.
- Bars: the clamp was about 1 mm high and 10 mm too wide, the top yoke about 8 mm too low, and the risers too thick.
  All corrected; the riser is now a slim arm off a collar under the yoke.
- New levers with brackets and pivot bolts, switch housings, grips, bar ends, brake reservoir, mirrors and stems,
  fork caps and cables.
- Simplified: switch markings and the ignition key are not modelled; both mirrors sit at the same angle.
- Checks: `scripts/qa-d7.mjs`, tsc, eslint and build.

### Configurator: headlight finish per colour (2026-12-25)

- Read from the owner's colour photos. Chrome bowl: Black Magic, Mr. Clean, Ventura Blue. All black, rim included:
  120th Anniversary. Every other colour: black bowl with a chrome rim. Applies to the LED and halogen lamps.
- Set with `lamp` in `components/configurator/colour-options.ts`.
- Checks: `scripts/qa-d7.mjs`, tsc, eslint and build.

### Configurator: gap beside the headlight closed (2026-12-25)

- The bracket arms stopped about 2 cm short of the headlight. They now taper inwards and bolt to it through a rubber
  bush, as in the owner's photos. Applies to the LED and halogen lamps.
- Added what sits behind the lamp on the real bike: the frame neck with its ID plate, and the wiring.
- Lamp size and position were checked against three photos: within about 5 mm, so unchanged.
- Checks: `scripts/qa-d7.mjs`, tsc, eslint and build.

### Configurator: both headlights rebuilt in detail (2026-12-25)

- Measured from ten photos: the owner's four LED close-ups, the two headlight references and the studio shots.
- LED: round fluted side reflectors, tiled centre blocks, ribbed corner plates, two-layer stepped crossbar, turned hub
  with the winged R badge, daytime LEDs, toothed edge ring.
- Halogen: clear glass, faceted mirror and a black-tipped H4 bulb. It used to look black because the glass blocked the
  baked shading.
- Housing: slimmer rim, black rubber seal, more domed glass, amber side reflectors, side screws.
- Lamp mirrors have their own reflections (`LAMP_ROOM` in scene.ts). The headlight view is closer.
- Estimated: facet depths and the halogen facet layout.
- Checks: `scripts/qa-d7.mjs`, tsc, eslint and build.

### Configurator: parts list, and part 1 (wheels) rebuilt (2026-12-25)

- `tools/bike/PARTS.md` ranks 14 areas of the bike by how far they are from the owner's photos, with their weight.
- Part 1 done: long curved tread front and rear, raised tyre lettering, spoke seats, floating front disc on ten
  buttons with its black carrier, and a new two-piston caliper with bolts, bleed valve and hose. Rims catch the light.
- Lighter: 14.95 MB to 13.63 MB, 887,000 to 802,000 triangles. Most came from the engine cover's lettering, which had
  about 80,000 faces nobody could see.
- Tread is drawn by eye from the photos, not from a tyre data sheet. The rear caliper is still the old one (part 2).
- Checks: 28 of 28 configurator checks, tsc, eslint and build clean.
- Next on the list: part 2, rear brake, swingarm and hub.

### Configurator: parts 2 to 5, rear brake and engine (2026-12-26)

- Rear: new swingarm, axle, caliper, hub drum, chain guard, brake fluid pot, hanger loops and folded passenger footrests.
  The last melted scan pieces behind the frame are gone. The chain is dark steel, not bronze.
- Engine: deeper left covers with bolts sunk in scoops, an egg-shaped right cover with its clutch column and sight glass,
  16 cylinder fins at the photographed spacing, taller rocker covers, intake covers leaning the right way.
- Positions read from the owner's photos on a grid in model units (`photo_grid.py`).
- Size unchanged: 13.63 MB, 797,000 triangles.
- Simplified: the rear caliper casting is plainer than the real one; the casing behind the left cover is estimated.
- Checks: 28 of 28 configurator checks, tsc, eslint and build clean.
- Seen in the photos, not changed: Apex Grey, Slipstream Blue and 120th Anniversary have a black engine and exhaust.
- Next on the list: parts 6 to 10 (oil cooler and horn, rear shocks, exhaust, seat, tail light and indicators).

### Configurator: black engines, and parts 6 to 10 (2026-12-26)

- Apex Grey and Slipstream Blue now have a satin black engine and exhaust. 120th Anniversary also has black shocks, calipers,
  heel plates and intake covers, and a brown seat. All read from the owner's colour photos; the other nine colours stay silver.
- New rear shocks (reservoirs were 5 cm too high), oil cooler and horn, silencer end cones, single seat with real pleats and
  stitching, ringed tail lens and domed indicators.
- Size 13.87 MB, 807,000 triangles (was 13.63 MB; limit 14 MB).
- Not changed: number plate, painted seat cowl. Apex Grey and Slipstream Blue wear alloy wheels in the photos, ours have spokes.
- Checks: 28 of 28 configurator checks, tsc, eslint and build clean.
- Next on the list: parts 11 to 14 (clocks, side panels and frame, fork and mudguard, tank).

### Configurator: alloy wheels (2026-12-26)

- Apex Grey and Slipstream Blue now have the black seven-spoke alloys from the owner's photos. Tyres, discs and the 18-inch rim
  size are unchanged; the other ten colours keep spokes. The wheel note in the parts list follows the colour.
- The painted seat hump was cleaned of small scan pits and thinned, which paid for the new wheels: 13.80 MB (was 13.87).
- Hub detail behind the front fork and rear disc is estimated, since the photos hide it.
- Checks: 28 of 28 configurator checks, tsc, eslint and build clean.

### Configurator: wheels option (2026-12-26)

- New Wheels picker: Stock 18" spokes or OEM 18" alloys, on any colour. Both are the same size.
- Each colour starts on its factory wheels (alloys on Apex Grey and Slipstream Blue). Once the visitor picks a pair, it stays
  when the colour changes.
- Three new checks cover this: 31 of 31 pass, with tsc, eslint and build clean. The 3D file is unchanged.

### Configurator: collapsible option cards (2026-12-26)

- Every option now sits in a collapsible card: Exterior colours, Wheels, Seat, Headlight, Parts shown, View. One is open at a
  time. A closed card shows how many things are chosen; an open one names the choice above picture tiles.
- Tile pictures are renders of our own 3D bike in `public/configurator/` (18 files, 134 KB). Re-render them if the model changes.
- Code: `components/configurator/OptionCard.tsx`. Arrangement follows the owner's reference screenshots, in Neomoto styling.
- The scripted checks in `scripts/qa-d7.mjs` open the right card first, and also test the cards at 360, 768 and 1440 px.

### Configurator: silver wheels (2026-12-26)

- The Wheels card now has three choices: stock black spokes, silver spokes (brushed rim, black hub) and OEM black alloys.
  Each works on every colour. Factory wheels are unchanged. (Silver alloys were tried and dropped at the owner's request.)
- Silver is a finish set in `setWheels` (`scene.ts`), so the 3D file is unchanged. One new tile picture.
- One new check: 37 of 37 pass, with tsc, eslint and build clean.

### Configurator: parts 11 to 14 (2026-12-26)

- Clocks: glass, ignition barrel and key. Frame and side panels: modelled from the photos, replacing the last of the 3D scan, with
  the badge redrawn. Fork: seal cups, axle clamps, wheel cable and clip, mudguard rivets. Tank: crisp bottom lip.
- Download is 11.69 MB (was 13.80). The realism list in `tools/bike/PARTS.md` is now complete.
- Still simplified: number plate, filler cap, rear caliper; depth behind the panels is estimated.
- Colour tiles re-rendered. Checks: 37 of 37, tsc, eslint and build clean.
- Listed 20 parts seen in the reference photos that our bike lacks: `tools/bike/DIFFERENT-PARTS.md`.

### Configurator: bolt-on options (2026-12-26)

- New cards: Mirrors (stock, bar-end), Windshield (none, flyscreen), Protection (crash guard, sump guard, either or both). Seat gains
  the diamond-stitched bench. All modelled from the reference photos; the bike still starts stock.
- Download is 13.59 MB (limit we set: 14). The next added part needs savings elsewhere, or parts that load only when picked.
- Checks: 44 of 44, tsc, eslint and build clean.

### Configurator: new crash guard (2026-12-26)

- Replaced the crash guard with the swept-back one from the new reference photos, mounted on the frame bracket and the lower engine
  mount. Three finishes: black, satin chrome (between brushed silver and chrome), chrome. Only one fits at a time; the sump guard can go with any of them.
- Download is 13.55 MB. Checks: 47 of 47, tsc, eslint and build clean.

### Configurator: sump guard rebuilt (2026-12-26)

- Rebuilt from new photos: one satin aluminium sheet, wide bend, two button bolts in round dimples, rear mounts. New black version with
  drain holes and engraved emblem. One sump guard fits at a time, with any crash guard.
- Moved about 4 cm closer to the engine after a second look at the photos; it clears the header pipes and engine.
- Download is 13.75 MB, so the 14 MB limit is nearly used up. Checks: 48 of 48, tsc, eslint and build clean.

### Configurator: loose pipe and frame tubes (2026-12-26)

- The oil cooler pipes stopped short of the cooler. Added the braided hoses, sleeves and collars between them. The front frame tubes also
  ended in mid-air: they now run down and back under the engine, as on the real bike.
- Download is 13.81 MB. Checks: 48 of 48.

### Configurator: real logo on the headlight and number plate (2026-12-26)

- Traced from the supplied logo: raised metal on the LED headlight, printed on the rear plate, rev counter, top yoke and bar clamps. Three menu pictures re-rendered.

### Configurator: zoom, lights and night (2026-12-26)

- Zoom: buttons, double click on a part, pinch, Ctrl and wheel. A plain wheel still scrolls the page.
- Lights card: bike lights, low and high beam, indicators, day and night. LED is cool white, halogen is warmer and dimmer.
- Night darkens only the 3D picture, at the owner's request. The site itself stays light, as the brief says.
- The low beam pattern (upper half of the reflector) and the dial backlight colour are guesses until we have photos of them lit.
- Speed at 2x resolution on the work computer: day 51 frames a second (49 before), night with lights 32. Checks: 58 of 58.

### Configurator: headlight moved back (2026-12-26)

- Removed the amber dot on the headlight bowl: it was the indicator's reflection in the photos, not a part. The lamp sits about 2 cm
  further back, so the clamp bolts on just behind the chrome rim. Flyscreen and light positions follow. Download 13.79 MB.

### Configurator: diamond seat removed (2026-12-26)

- Taken out of the menu, the 3D file and the build scripts at the owner's request. Download 12.52 MB.

### Configurator: touring seat (2026-12-26)

- The bench seat is now the Touring seat, rebuilt from the owner's photos: matte rider panel with red double stitching, leather passenger
  panel, side tag, logo pressed into the tail, round side bolts. Download 12.62 MB.

### Configurator: 120th Anniversary touring seat (2026-12-26)

- On the 120th Anniversary the touring seat is brown leather all over, with brown thread and no side tag. No other colour offers it. It is
  the same mesh, recoloured on the page (`setBrownParts` in `colours.ts`), so the download does not grow. Checks: 60 of 60.

### Configurator: touring seat seams, 120th grips (2026-12-26)

- Seams redrawn: the passenger panel is one smooth U, the rider panel has wide round corners, stitches are shorter and even, the rider
  cloth is finer. The 120th Anniversary also gets brown handlebar grips. Download 12.66 MB. Checks: 61 of 61.

### Configurator: touring seat reshaped (2026-12-26)

- The cushion was rebuilt from nine more photos: rounded sections with no edge, slim at the tank, full round tail. The rider panel dips
  down the flanks and sweeps up into the step; the passenger panel is an inset U. Download 12.78 MB.
- The passenger seam stays wide further back and ends in a fuller U, at the owner's request.

### Configurator: crash guard fits tighter (2026-12-26)

- Each side is now fitted to its own engine cover with about 1 cm of air (it was 3 cm on the right and 5 cm on the left), and the bends are
  rounder. `extras.py` finds the fit itself, so it follows if the covers change. Download 12.82 MB.

### Configurator: flyscreen rebuilt (2026-12-26)

- Smoked screen behind a brushed steel plate that arches over the headlight, engraved name, four button bolts, curved black brackets with
  holes. `extras.py` prints how much air it has to the dials and headlight. Download 13.02 MB.
- Flattened after review: the sides wrapped back 5 cm, now under 2 cm, as in the photos.
- The plate's front face lines up with the front edge of the headlight rim, within 0.1 mm. `extras.py` prints both.

### Template for the next seven bikes (2026-12-26)

- `tools/bike/NEW-BIKE.md`: photo list, build prompt and eight phases. `tools/bike/BIKES.md`: facts, reuse, build order and open questions
  for INT 650, Super Meteor 650, Himalayan 450, Guerrilla 450, 390 Duke, 390 Adventure and RC 390. `tools/bike/meshy/`: one prompt each.
- The GT's build files were only in a temporary folder. They are now in `reference/3d/gt650-build`, and a full rebuild from there gives
  the same file, byte for byte.
- Next: phase 0, making the configurator hold more than one bike.

### Configurator: bike picker (2026-12-26)

- "Change bike" lists every Royal Enfield (18) and KTM (15) on the makers' own India sites, by brand and type. Each has a page. Only the
  Continental GT 650 is in 3D; the others say so. It chooses what the configurator shows and does not filter the shop.
- The GT's data moved to `components/configurator/bikes/continental-gt-650/`; the 3D code takes any bike. Eight settled views of the GT are
  pixel for pixel the same as before. Checks: 81 of 81.

### Configurator: 390 Duke early preview (2026-12-26)

- `/configurator/390-duke` shows the owner's Meshy model, cut from 3.9 million to 520,000 triangles (137 MB to 7.9 MB). It is one solid
  piece: views, zoom and turntable only, and the page says it is an early preview. The parts still have to be built.
- `tools/bike/390-duke/`: `place.py` scales it by its wheels into the GT's model space, `preview.mjs` slims it. Outline matches the side
  photos closely; mirrors about 3 cm low; shock, headlight, engine, exhaust colour, screen and lettering need rebuilding.

### Configurator: 390 Duke, full model (2026-12-26)

- Replaces the preview. Separate parts, crisp paint borders, new wheels, discs, chain, shock, exhaust, headlight, tail, screen, mudguard.
  613,000 triangles and 7.9 MB (GT 650: 1,066,000 and 13 MB). Lights, night mode, high beam and pull-apart work.
- Five colours: Electronic Orange, Atlantic Blue (2024), Atlantic Blue (2026), Liquid Carbon, Slate Grey.
- 25 KTM PowerParts options in six cards, each with its KTM number. Parts that need the same place replace each other.
- Not modelled, for lack of a usable picture: lever guards, footpegs, tank pad, splash protection, rear bags, extra mirrors. Radiator
  spoilers look the same as the stock covers.
- Graphics kits are taken from KTM's small product pictures, so they are softer up close than the rest.
- Checks: 95 of 95, TypeScript and lint clean, production build passes. `ONLY=duke node scripts/qa-d7.mjs` runs the Duke alone.

### Configurator: 390 Duke, sharp rebuild (2026-12-26)

- The smoothed scan looked melted, so none of it is used any more. Every part is modelled as clean panels, folds and bolts: tank,
  shrouds, headlight, seats, tail, frame, swingarm, engine, radiator, brakes, bars, switches, mirrors, indicators, plate carrier.
- Lighter than before: 522176 triangles and 5.5 MB (was 613,000 and 7.9 MB). All 25 accessories refitted, menu pictures redone.
- The lettered strip on the shroud now leans like the photos, so "DUKE" reads in full from the front quarter.
- Known gaps: the tank lacks the sharp scooped crease of the real one, there is a small rough spot where shroud, black wing and tank
  meet, and the graphics kits stay softer up close.
- Checks: 95 of 95, TypeScript and lint clean of errors, production build passes.

### Configurator: 390 Duke, handlebar and cockpit rebuilt (2026-12-26)

- Rebuilt from the new cockpit and front-end photos: bar with its real bends, ribbed grips and end weights, left switch cube (four-way
  pad, indicator, horn, red hazard), right housing with the red kill switch and starter, bolted clamps, dog-leg levers, brake reservoir
  with sight glass, top yoke, fork caps with silver and red adjusters, round bar risers, polished stem nut, key.
- Screen has its raised corner tab, bevelled frame, moulded rear bracket and a display laid out like the bike's street view.
- Mirrors are the slotted-arm type sold in India, on the real leaf-shaped heads. Bar-end mirrors and orange bar ends moved to the new ends.
- Size limit is now 15 MB a bike. `tools/bike/390-duke/quick.py` rebuilds only the cockpit against a saved bike, seconds not minutes.
- Still to do from the photos: headlight and indicators, tank and fuel cap, inner shroud panels, taillight and tail, exhaust shield, orange seat.
- Checks: Duke 14 of 14, TypeScript clean, lint clean of errors. Only the Duke changed, so the GT 650 checks were not rerun.

### Configurator: 390 Duke, gaps closed (2026-12-26)

- The hole between tank and fork is filled the way the real bike fills it: cast frame spars, ignition cover, inner panels, black infill.
- The rest of the bike was walked round with daylight painted pink and the inside of every panel painted green (`gaps.py`, 28 angles).
  Open backs turned up on the shrouds, under the seat and tail, at the radiator guards and under the tank cover. `fill.py` now gives every
  open panel a black inner skin with a closed edge. Skins on parts that come off (pillion seat, headlight, silencer cover) go with the part.
- Low on the left there was daylight round the rear shock: two real parts were missing. `rear.py` adds the mudguard that hugs the front of
  the rear tyre, with its arms and bolts, and brings the left side panel down to the swingarm as in the photos.
- Model is 7.3 MB of the 15 MB limit. Checks: Duke 14 of 14, TypeScript clean, lint has no errors. GT 650 checks not rerun, nothing of it changed.
- Low on the right there was a hole between the point of the side panel and the shock. `rear.py` now also has the inner fender ahead of the
  tyre, the tray behind the shock and a crisp panel point in place of the ragged one. Duke checks 14 of 14 again.
- Still rough: one orange frame tube ends in a visible flat cut under the tank.
- Second go at the area round the rear shock (2026-12-27), because the first fill was a plain block. Rebuilt from the side photos on a ruler:
  domed tyre hugger with its tongue, slim forked footrest arms with heel plates, frame gusset and strut by the shock, trimmed side panel
  points, one smooth lower left panel, and a slim tray tucked up between the panels. The block is gone. Duke checks 14 of 14, 7.3 MB.
- 390 Duke headlight rebuilt (2026-12-27) from nine reference photos: wide pointed lens in two halves with a clear edge line, centre spine with
  the silver insert, domed upper and smaller lower mirrors, stepped cowl with its tongue, and separate folded arms carrying the kite and the long
  light strip. Indicators are slim black leaves with a clear ribbed lens, front and rear. Low beam now lights the lower pair, as in the night
  photo (`lamps.lowBeam` in the bike's model file; the GT 650 keeps the upper half). 7.6 MB. All configurator checks pass, 95 of 95, both bikes.
- 390 Duke headlight depth (2026-12-27): side-on it was a thin shell with air behind it. Now measured against the side photos: a solid housing back
  to the forks, a mounting panel with its boss on each side, arms that face further to the side, a lower cowl edge. Duke checks 14 of 14.
- 390 Duke headlight, final shape (2026-12-27): outline laid over both side photos until they agree (`hover.py` draws ours on the photo), arms
  slimmer with the strips behind the leading edge, wider and higher top mirrors with upright ribs and a soft angled shoulder, shallower lower
  pair, a deep channel between the two lenses with the flat-ended visor tongue lying in it.
- Behind the headlight the orange box with the black square is gone: real round trellis tubes meeting in a V, a pressed plate with its groove
  and a round steering head, both sides. The jagged smear on the tank's black front corner is fixed too (faces were inside out).
- Checks for both: Duke 14 of 14, 7.5 MB. GT 650 checks not rerun, nothing of it changed.
- 390 Duke tank (2026-12-27): rebuilt as creased panels from the rider's view photos (`tank2.py`) instead of the smoothed scan. Gaps at the side
  panel corner, along the panel's top edge and at the seat closed. New black cover with horns, new fuel lid, dotted inserts.
- 390 Duke finishes, as told by the user: the left and right "DUKE 390" side panels are GLOSS PLASTIC (`livery_gloss`); the tank that carries the
  fuel lid and runs into the seat is METAL with a MATTE finish (`livery_matte`). Keep them different in every colour.
- 390 Duke next steps, in order: engine, rear section, seats. Kept in `tools/bike/390-duke/TODO.md`.
- 390 Duke tank checks: Duke 14 of 14, 7.4 MB, type check and lint clean. GT 650 checks not rerun, nothing of it changed.
- 390 Duke tank, sharp edges (2026-12-27): side panels redrawn from corner points as flat faces with crisp folds and one folded strip along the
  top (`panel3.py`), no longer fitted to the scan. Tank edge follows that strip. Black cover redrawn, and it now covers the front corner.
- Daylight between tank, side panel and seat closed with a black seal on both sides (`shut_seal`) and a tighter tank edge. `day.py` looks for
  holes against magenta; `gapshot.mjs` photographs the joint on the real page. Duke checks 14 of 14, 7.2 MB. GT 650 checks not rerun.
- 390 Duke seats, tail and tail light (2026-12-27): all redrawn in one module (`tail3.py`) from the user's photos, so neighbours share their
  edges. Rider and pillion seat with grip pattern and stitching, orange tray, ribbed tail frame, clear lamp with the frosted T and prism cells.
- Tail light works like the real one: the T glows orange with red edges while riding; braking makes it brighter and lights the cells beside it.
  New "Brake light" switch in the Lights card and a "Tail light" view, Duke only (`brakeLight` in the bike's options).
- Checked for holes against magenta from nine sides (`dsee.sh`), on the real page in five colours, and with six tail accessories (`tailshot.mjs`).
  7.0 MB. `qa-d7.mjs`: brake light check added, view count now 11.
- 390 Duke rear carrier, decals and lamp top (2026-12-27): `holder.py` replaces the old plate carrier with a wedge out of the tail, a slotted beam
  with two bolts, indicator arms, four fins and splayed plate legs, outline read off the side photo. Three red wedges on the strip under the rider
  seat (`decal_strip`, a deeper orange on the 2024 blue, none on the black strips). The lamp's black top is now a thin clear lip. 7.1 MB.
- 390 Duke engine (2026-12-27): modelled again from the user's engine photos, which `rect.py` lays on the model's grid. Right: clutch cover with
  sunk face, spine, LC4c and oil sticker, oil window, ribbed barrel with bolt towers and 398.63cc, water pump, clutch cable, sensor wiring. Left:
  alternator, balancer and sprocket covers, oil filter lid, shift shaft, finned barrel, airbox tiles. New hangers, coolant bottle and exhaust
  header with heat colours, weld rings and two oxygen sensors. Own cast-metal grain. `lc4c.py`, `engine_left.py`, `engine_plumb.py`, `pipe.py`,
  tools in `ekit.py`; `eq.py` previews only the engine in seconds. Colours tuned to the page's light in `recolor.py`. 9.8 MB of the 15 allowed.
  Engine accessories refitted (clutch cover, orange caps) and checked on the page, as were all five colours. Configurator checks 96 of 96.
- 390 Duke space under the shock filled (2026-12-27, `heel.py`): rear brake cylinder with banjo, polished pipe, hoses and bracket, fluid pot with
  MAX/MIN marks, frame lugs, footrest arms on both sides, round inner guard, cables clipped to the swingarm. Swingarm raised there to match the
  owner's photos. 10.3 MB of the 15 allowed.
- 390 Duke see-through spots by the radiator closed (2026-12-27, `nose.py`): under the tank's arch (airbox nose, wiring loom and plug, orange
  frame strut) and between radiator and engine hanger (fan with motor, thermostat, coolant hoses with clamps), both sides, from the owner's photos.
