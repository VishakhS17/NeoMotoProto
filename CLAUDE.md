# Neomoto design prototype: project brief

GOAL
A design-level prototype of a NEW light-theme ecommerce website for Neomoto
(Bengaluru; performance motorcycle parts and accessories), for a client pitch.
It must look like a finished store and let a viewer click through every feature
below. It is a front-end demo on mock data, not a working store.

TECH
Next.js (App Router), TypeScript, Tailwind CSS, next/font. No database, no API
keys, no backend services. All data comes from JSON files in /data through ONE
data-access module (lib/data.ts), so a database can replace it later by editing
that single file. Cart, wishlist, trade-account state and the demo "logged in"
state live in the browser (localStorage). All flows (payment, shipping rates,
EMI, OTP, tracking, emails) are simulated in client code and clearly labelled.
Include .env.example listing DATABASE_URL (unused for now) and
NEXT_PUBLIC_WHATSAPP_NUMBER, and a DEPLOY.md (see rules).

SOURCES
- Visual inspiration: https://slickshop.in. Patterns only. Never copy its code,
  text, images, logo or trade dress.
- Tron Play World (see rule 1): inspiration for how features and flows work,
  and also for visual ideas such as layout, component styling and interaction
  details. Adapt them freely. Do not carry over its branding or content.
- Xpedition, the author's own project at D:\Vishakh\Projects\3. Xpedition and
  https://xpedition-nu.vercel.app. Read only. Its design ideas, layout and
  interaction details may be adapted freely. Never copy its content (text,
  brand names, address, testimonials, images, credits).
- Brand and catalogue: https://www.neomoto.in (a Wix site). Early hints, to be
  re-verified: tagline "Performance motorcycle accessories and parts";
  collections Headlight, Suspension, Exhaust, Fork Cartridge, Disk Rotors, Aux
  Lamps, Rims, Other Accessories; brands NeoMoto, Asmax, KTM; Royal Enfield 650
  fitment (Super Meteor 650, Shotgun 650); prices about INR 999 to 36,000;
  homepage sections New Launches, Top Brands ("The NeoMoto World"), Best
  Sellers, #OurProjects; header has Search, New Launch, Categories, Contact, a
  Motorcycle menu and a currency selector; footer contact info@neomoto.in,
  Sales +91 7996366686, Support +91 8112 122 828, Bengaluru, Mon-Sat 9am-7pm
  IST; policy pages Shipping, Refund, Privacy, Terms, FAQ. The site's footer
  copyright is inconsistent placeholder text: use "© 2026 Neomoto".
- Instagram cannot be read. Use only files in reference/neomoto/.

DESIGN BALANCE
This is Neomoto's own website, a full redesign of https://www.neomoto.in. Keep
Neomoto's brand name, logo, collections, products, tone and contact details.
Three sources inspire the design: slickshop.in (store structure and UX
patterns, nothing copied), Tron Play World (features, flows and visual ideas),
and Xpedition (the author's own design language). Take the best ideas from each
and blend them into one coherent Neomoto look: light theme, orange accent,
Sora and Archivo type. It must not read as a copy of any of them. If a choice is
between looking like another site and looking like Neomoto, choose Neomoto.

SCREENS AND FEATURES TO SHOW (traceability codes)
Storefront
 S1 Responsive home, announcement bar, mega-menu, search with suggestions
 S2 Listing with filters (price, category, brand, collection, discount, in
    stock), sort, load more, mobile filter drawer
 S3 Brand and category landing pages with hero banners
 S4 Product page: gallery with zoom, variants, quantity cap, quick view,
    wishlist, reviews with write-a-review, trust notes
 S5 Info and policy pages; contact page with topics that open WhatsApp
Commerce modules
 A1 Wholesale: /wholesale landing, trade-account application, mock approval,
    per-product MOQ and quantity-tier price table on product pages, tier
    pricing in the cart for a trade account, "Request bulk quote" flow, B2B
    invoice preview with buyer GSTIN
 A2 Product WhatsApp: "Ask about this product on WhatsApp" with product name,
    page link and selected-variant price prefilled (wa.me link), plus a
    sitewide floating button
 A3 EMI: "from INR x/month" on product pages, EMI and Pay Later options at
    checkout, one no-cost EMI offer, "EMI not available below INR X" state
 A4 Courier comparison (domestic): 3 mock carrier quotes by PIN code, weight
    and payment type, cheapest and fastest tags, selection persists to the
    order summary
International
 I1 Country and currency selector in the header (INR, USD, EUR, GBP at fixed
    rates); prices convert; international checkout with country-specific
    address fields, zone shipping rate and a "buyer pays import duties on
    delivery" notice; courier comparison stays domestic
Cart and checkout
 C1 Cart drawer and page: quantity, remove, coupon, free-shipping progress bar,
    stock warnings, flash-sale cap message
 C2 Checkout: guest or sign in; address with PIN validation; gift option;
    shipping step; payment step with online payment (fake gateway screen with
    Success, Fail, Pending and Closed-tab outcomes), EMI, COD with rules and a
    visible reason when unavailable, international gateway; GST breakdown
 C3 Order confirmation; order detail with tracking timeline; PDF-style invoice
    with HSN and GST; retry payment
 C4 Failure demo page /demo/failure-scenarios with a button-driven simulation
    for: payment fails, tab closed after paying, duplicate or late webhook,
    amount mismatch, last item bought by two shoppers, sold out during
    checkout, unpaid stock released, COD cancelled, courier booking fails,
    tracking refresh fails, email fails, refund done manually
Accounts
 U1 Sign-up by email OTP (OTP shown on screen), by phone and password, mock
    Google button, forgot password, guest password setup, profile, saved
    addresses, order history, wishlist
 U2 /demo/outbox listing the mock emails (order confirmation, OTP, abandoned
    cart, review request, quote)
Admin (visual only, desktop, light theme)
 M1 Dashboard with paid-order KPIs; products and inventory tables; orders list
    and order detail with courier push and manual tracking; manual order
    wizard with price override; coupons; flash-sale cap; review moderation;
    homepage marketing; customers; roles; 2FA setup page
 M2 New screens: wholesale tiers, approvals and quotes; zones, countries and
    currencies; courier settings; EMI settings; WhatsApp settings; SEO redirect
    manager (CSV upload, chain and loop check); catalogue import wizard

DO NOT BUILD (excluded by the SOW)
Motorcycle fitment engine or "Shop by Bike" garage (ordinary collections named
after bike models are fine), dark mode or any theme toggle, SMS OTP, synced
wishlist, back-in-stock alerts, customer "request return" button, automated
refunds, WhatsApp Business API, live international courier rates, duty
calculation.

RULES
1. Work only in this folder. You may READ the Tron Play World project at
   D:\Vishakh\Projects\9. Tron Play World for inspiration only: its screens,
   layouts, user flows and feature behaviour. Do not copy its code, components,
   data, images, text or branding. Never read .env files, databases or uploads
   in it or in the Xpedition folder, and never modify either. Nothing from
   Tron, i-Robox or Xpedition (names, logos, products, customers, address) may
   appear in the prototype.
2. No secrets, no real customer data, no real payment or courier calls.
3. Light theme only.
4. Label it: a small footer notice "Design prototype · mock data · not a live
   store", noindex meta and header, and an access-code gate in middleware
   (PROTOTYPE_ACCESS_CODE, off when unset).
5. Never stop to wait for me. If something needs a human (account, login,
   missing asset), use a placeholder, add a line to HUMAN_TASKS.md and continue.
6. Keep PROGRESS.md current. Make a git commit after every prompt.
7. Check your own work visually: Playwright screenshots at 360, 768 and 1440
   px, saved in screenshots/<phase>/. Look at them and fix what looks wrong
   before reporting done.
8. Indian number grouping (7,71,515), tabular numerals for prices.
9. Windows-safe commands. Detect the OS before using shell syntax.
10. Be polite when fetching websites: about one request a second, no more than
    150 requests in total.
11. DEPLOY.md must contain exact steps for later: (a) log in to Vercel, link or
    create the project and deploy, (b) set PROTOTYPE_ACCESS_CODE, (c) swap in
    a Neon database: what to change in lib/data.ts and the env var to set.
12. Final message after each prompt: 15 lines or fewer.
