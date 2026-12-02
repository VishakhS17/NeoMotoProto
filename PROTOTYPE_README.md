# Neomoto store: design prototype

A clickable front-end prototype of the new Neomoto website (Bengaluru; performance motorcycle
parts and accessories). It looks and behaves like a finished store, but it runs on mock data:
no database, no payment gateway, no courier or email service. Every simulated step is labelled.

## How to run

Needs Node.js 20 or newer. From the project folder in PowerShell:

```powershell
npm install
npm run dev
```

Open http://localhost:3000. For a production-speed run: `npm run build`, then `npm run start`.

Nothing in `.env.example` is required. `PROTOTYPE_ACCESS_CODE` turns on the access gate (share
links as `/?code=…`). Deploying: see `DEPLOY.md`.

**Resetting the demo.** Cart, orders, accounts, trade status and the outbox live in the
browser's local storage. Use a private window for a clean run, or clear local storage for the site.

## Demo accounts

All are mock accounts. Passwords are demo values; never type a real password here.

| Who | Sign in at | Email | Password | What it shows |
|---|---|---|---|---|
| Rider (retail) | `/account/login` | rider@example.com | demo1234 | Saved addresses, 2 past orders, wishlist |
| Trade buyer | `/account/login` | trade@example.com | demo1234 | Approved trade account: tier prices, B2B invoice |
| Overseas rider | `/account/login` | overseas@example.com | demo1234 | UK address, international checkout |
| Email OTP | `/account/login` or `/account/signup` | any address | — | The 6-digit OTP is shown on screen and in `/demo/outbox` |
| Admin | `/admin` | — | — | No sign-in in the prototype. "Viewing as" switches Owner, Operations, Marketing, Support |

Coupons: `RIDE10`, `NEO500`, `SUSPENSION5` (suspension only), `MONSOON15` (shows the "expired" state).
Fake gateway: every outcome is a button (Success, Fail, Pending, Closed tab).

## 10-minute demo script

Best features first. Times are a guide.

1. **Home and search (1 min).** Open `/`. Point out the rotating announcement bar, the
   mega-menu under *Categories*, and type "exhaust" in search: suggestions show parts with
   prices. Press Enter on "silencer" to see synonyms at work on the results page. Switch the region (globe, top right) to **United Kingdom**: every price turns into £.
   Switch back to India.
2. **Product page (1.5 min).** Open *Neo Performance Suspension · Bear 650*. Hover the image
   (zoom), change quantity (capped), open **EMI**: "from ₹x/month" with the **no-cost EMI** offer.
   Enter PIN `560038` in *Delivery*: three couriers with **Cheapest** and **Fastest** tags. Click
   **Ask about this product on WhatsApp**: the message carries the product, variant, price and link. Scroll to the
   **trade pricing** table (MOQ and tiers) and the reviews (write one).
3. **Listing (30 s).** `/products`: filters (price, brand, collection, discount, in stock), sort,
   load more. On a phone width the filters open in a drawer.
4. **Cart and checkout, guest (2 min).** Add the exhaust, open `/cart`, apply `RIDE10`, see the
   free-shipping bar. Checkout as a guest: PIN-validated address, gift message, courier choice
   (it carries into the summary), then payment. Show **COD unavailable** with its reason (over
   ₹15,000), the **EMI** tab and the **GST breakdown**. Pay with UPI → the fake gateway → **Fail**
   → **Retry** → **Success**. Open the order: tracking timeline and the **GST invoice** (HSN, CGST/SGST).
5. **International (45 s).** Region → United States. Checkout shows US address fields (ZIP,
   State), the zone shipping rate and the **"buyer pays import duties"** notice; no COD.
6. **Wholesale (1.5 min).** `/wholesale`: tier table, then **Fill demo details → Submit**. The
   application is approved after a few seconds (mock). Open *Neo MX Exhaust for KTM*: the
   per-order limit lifts. In the cart, set 5 units: the **tier price** applies, the summary shows
   the trade account and savings; add 5 more for the next tier. Open **B2B invoice preview**
   (buyer GSTIN, tier prices, input tax credit note). Request a bulk quote from any product page.
7. **Things going wrong (1 min).** `/demo/failure-scenarios` → **Run all**: payment fails, tab
   closed after paying (webhook confirms later), duplicate webhook ignored, amount mismatch on
   hold, last item bought by two shoppers, courier booking fails with fallback, and more. Each
   creates a real demo order you can open. `/demo/outbox` lists every email sent.
8. **Admin (1.5 min).** `/admin` on a laptop screen: paid-order KPIs and "Needs attention".
   *Orders* → open one → **Push to courier** (try *Simulate API failure* first) → **Manual
   tracking**; the customer's order page updates. *Manual order* with a price override (a reason
   is required). Then the screens marked **New in this build**: *Tiers, approvals, quotes*
   (send the quote you requested), *SEO redirects* (**Load sample CSV** finds loops and chains;
   **Flatten all chains**), *Catalogue import* (**Use sample file** → validation catches bad rows),
   *Couriers* (rate tester), *EMI*, *WhatsApp*, *Zones & currencies*. Finally switch "Viewing as"
   to **Support** to show role limits.

## What is real and what is simulated

| Area | Real in the prototype | Simulated or mock |
|---|---|---|
| Catalogue | 25 real Neomoto products, images and prices from neomoto.in; collections and brands | 11 clearly named placeholder products; stock, weights, HSN, variants and trade tiers are assumptions; reviews are invented |
| Pages and design | Every storefront page, responsive at 360–1440 px; light theme; Indian number grouping | Policy, FAQ and About copy are drafts for Neomoto to confirm |
| Search and filters | Search with synonyms, suggestions, filters, sort, load more, URL state | — |
| Prices and currency | INR prices; GST maths (CGST + SGST in Karnataka, IGST elsewhere, zero-rated export) | USD, EUR, GBP at fixed demo rates |
| Cart | Quantity caps, stock and flash-sale limits, coupons with reasons, free-shipping bar | Stock is static; "sold out" moments use demo overrides |
| Shipping | Courier comparison maths by PIN, weight and payment type; zone rates abroad | The three couriers are fictional; no courier API; no live international rates or duty calculation |
| Payment | Checkout flow, COD rules with reasons, EMI and no-cost EMI maths, retry payment | "DemoPay" gateway screen with outcome buttons; no money moves; bank EMI rates are illustrative |
| Orders and invoices | Order pages, tracking timeline, printable GST invoice (HSN, tax split, amount in words), B2B invoice | Orders live in this browser only; tracking steps advance with a demo button or from the admin |
| Wholesale | Tier pricing, MOQ, trade minimum, lifted limits, GSTIN checks, quote requests | Approval is automatic after a few seconds (or from the admin); the GSTIN registry check is mock |
| WhatsApp | Real `wa.me` click-to-chat links with prefilled text | No WhatsApp Business API (out of scope) |
| Accounts | Sign-up and sign-in flows, OTP expiry, resend and attempt limits, addresses, order history, wishlist | OTP shown on screen (no SMS or email); "Google" button is a mock chooser; passwords are stored only in this browser |
| Emails | Content and triggers for order, payment, shipping, refund, OTP, abandoned cart, review, quote and trade emails | Nothing is sent: emails appear in `/demo/outbox` |
| Admin | All M1 and M2 screens, filters, forms, validation, redirect chain and loop checks, CSV import validation | Visual only: edits are not saved (except order actions, which update the demo orders); KPI history, customers and queues are mock |
| Hosting and security | Access-code gate, noindex header and meta, "Design prototype" label on every page | No real authentication for the admin |

## Where things live

- Data: `/data/*.json`, read only through `lib/data.ts` (swap for a database there; see `DEPLOY.md`).
- Feature map with traceability codes (S, A, I, C, U, M): `PROGRESS.md`.
- Open questions for Neomoto: `HUMAN_TASKS.md`. Design decisions: `DESIGN.md`.
- QA scripts: `scripts/qa-d4.mjs` (checkout, orders, accounts), `scripts/qa-d5.mjs` (wholesale,
  admin), `scripts/screenshots.mjs` (360, 768, 1440 px).
