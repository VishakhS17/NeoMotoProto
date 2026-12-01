# Neomoto design system

Light theme only. No dark mode and no theme toggle (excluded by the SOW).
(No frontend-design skill is available in this environment, so these rules were derived by hand
from the brand capture in reference/.)

## 1. Direction

**Workshop-clean, race-bred.** Today neomoto.in is black with orange. The redesign carries that
energy into a light store without becoming a generic white template:

- **Neomoto first.** The orange of the logo is the only strong colour. Product photos (shot on
  white by Neomoto) sit on warm off-white paper, which reads like a well-lit workshop rather than
  a cold, clinical template.
- **Performance cues, used sparingly.** The ascending diagonal from the N-mark (the orange slash)
  is the single graphic motif. It shows up as a 12° clipped corner on hero panels, a slash divider
  in section headers, and the tilt of the progress bar fill. There are no speed lines, no carbon
  textures and no purple gradients.
- **Left-aligned, edge-to-edge grids.** Headings sit at the left and actions at the right
  ("See all 14 →"). Nothing is centred except empty states and confirmations.
- **Product and price lead.** Cards show brand, name, price, strike-through price and a %-off
  badge, in that order of scanning. Prices always use tabular numerals and Indian grouping
  (₹7,71,515).
- **Patterns borrowed lightly from slickshop.in.** We take the structure only: a thin
  announcement bar, a mega-menu, trust chips under the hero, collection tiles with counts,
  carousels that end in a "See all N" card, and a brand strip. We do not take its look.

## 2. Colour tokens

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `brand` | `#C8460B` | Primary buttons, links, active states (AA orange) | 4.8:1 with white text, AA |
| `brand-signal` | `#E2510E` | Logo orange: badges ≥14px bold, progress fills, focus ring, decorative slash | 3.9:1 with white text, large or bold text only |
| `brand-strong` | `#A33A08` | Hover and pressed states for `brand` | 6.6:1 with white text |
| `brand-tint` | `#FCEBE1` | Selected chips, sale-badge background, highlighted rows | brand text on it: 4.2:1, bold only |
| `paper` | `#FAF8F5` | Page background (warm off-white) | — |
| `surface` | `#FFFFFF` | Cards, drawers, inputs | — |
| `sunken` | `#F3F1EC` | Image wells, table headers, footer | — |
| `line` | `#E6E1D8` | Hairline borders and dividers | — |
| `line-strong` | `#CFC8BB` | Input borders, outlined buttons | — |
| `ink` | `#1A1814` | Headings and body text | 16.9:1 on paper |
| `ink-2` | `#48433B` | Secondary text | 9.3:1 on paper |
| `ink-3` | `#6B655B` | Captions, meta, strike-through price | 5.6:1 on paper |
| `success` | `#1E7A4C` | In stock, paid, delivered | 5.3:1 on white |
| `warning` | `#9A5800` | Low stock, pending | 5.4:1 on white |
| `danger` | `#B42318` | Errors, out of stock, failed | 6.4:1 on white |
| `info` | `#1D5FA8` | Notices, demo labels | 6.4:1 on white |

Each status colour has a `-tint` background (`#E7F4EC`, `#FBF0DC`, `#FBE9E7`, `#E5EEF8`).
The `ink` colour is also used, rarely, as a solid band (the announcement bar and the brand
strip) to keep the original site's black-and-orange DNA. Those bands stay inside a light page.
They are not a dark theme.

## 3. Type

- **Display: Sora** (600 and 700). neomoto.in already uses Sora, so headings keep brand
  continuity. Its geometric shapes and squared terminals echo the logo lettering. Use it for
  H1 to H3, prices on product pages and big numerals.
- **Text and UI: Archivo** (400, 500, 600, plus the condensed `wdth` axis). Archivo is a
  grotesque with roots in technical and automotive signage. It is compact and very legible
  at small sizes on Indian mobile screens, and it has proper tabular figures. The condensed
  width (`font-stretch: 80%`) is used for uppercase eyebrow labels, spec keys and badges, which
  gives the parts-catalogue feel without needing a third family.
- Numerals: `font-variant-numeric: tabular-nums` on every price, quantity, table and timer
  (utility `.nums`).

Type scale (rem, mobile → desktop): display 2.25 → 3.5; h1 1.875 → 2.5; h2 1.5 → 1.875;
h3 1.125 → 1.25; body 1 (16px); small 0.875; micro 0.75. Line-height 1.1 for display, 1.25
for headings and 1.55 for body. Eyebrow labels use Archivo condensed, 600 weight, uppercase,
tracking 0.08em, size 0.75rem, colour `brand`.

## 4. Spacing and layout

- 4px base. The scale is 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.
- Container max width is 1320px. Gutters are 16px on mobile, 24px on tablet and 32px on
  desktop.
- Section rhythm is 48px between sections on mobile and 80px on desktop.
- Product grid: 2 columns at 360px, 3 at 768px, 4 at 1024px and 5 at 1440px on listing pages.
  The gap is 12px on mobile and 20px on desktop.
- Breakpoints follow Tailwind (sm 640, md 768, lg 1024, xl 1280).

## 5. Radius, borders and shadows

- Radius: inputs and buttons use `6px` (`rounded-md`). Cards and drawers use `10px`. Chips and
  badges use `999px`. Hero panels use `14px`, with the 12° clipped corner motif top-right.
- Borders over shadows. Cards rest with a 1px `line` border and no shadow.
- Shadows appear only on elevation that floats: the dropdown and mega-menu use
  `0 12px 32px -12px rgba(26,24,20,.18)`; drawers and modals use
  `0 24px 64px -16px rgba(26,24,20,.28)`. On hover, a card lifts to the dropdown shadow and
  its border goes to `line-strong`.
- The focus ring is 2px `brand-signal` with a 2px offset on every interactive element.

## 6. Motion

The duration is 150ms for hover and press and 220ms for drawers and modals, using
`cubic-bezier(.2,.8,.2,1)`. Image zoom is 300ms. All motion respects `prefers-reduced-motion`.

## 7. Components

| Component | Notes |
|---|---|
| Button | Variants: primary (brand), secondary (ink outline), ghost, whatsapp (green `#128C4A`, AA), link. Sizes sm, md, lg. Supports loading and disabled states. Icon-only buttons carry an aria-label. |
| Badge | Tones: sale (%-off), new, bestseller, stock-in, stock-low, stock-out, demo, neutral. Uppercase condensed. |
| Chip | Trust chips (icon and label) and filter chips (removable, selectable). |
| Price | Takes INR and currency, converts, uses Indian grouping for INR, tabular numerals, strike-through, %-off badge and optional "from ₹x/mo" EMI line. |
| ProductCard | Image well (sunken), ribbon badge, wishlist heart, brand eyebrow, two-line name, rating, Price, stock hint, quick-view and add button. |
| SectionHeader | Eyebrow, title with the orange slash motif, optional description and a right-aligned "See all N →" link. |
| Carousel | Scroll-snap track with arrow buttons on desktop and swipe on mobile. Ends in a "See all N" card. |
| MegaMenu | Full-width panel: collection columns with counts, brands, a featured product tile. Keyboard accessible. |
| Drawer | Left or right sheet with a focus trap and Esc to close. Used for the cart, mobile nav and mobile filters. |
| Modal | Centred dialog used for quick view, write-a-review and the gateway simulation. |
| Tabs | Underline tabs (brand indicator), with arrow-key navigation. |
| Accordion | Used for the FAQ, product specs and mobile footer. |
| Breadcrumb | Slash-separated, with the current page in `ink`. |
| Toast | Bottom-centre on mobile and bottom-right on desktop. Tones: success, error, info. Auto-dismisses after 4 seconds. |
| Skeleton | Warm shimmer on `sunken`. |
| EmptyState | Icon, title, body and action. Centred (one of the few centred layouts). |

## 8. Voice

Direct, rider-to-rider and confident: "Tuned for Indian roads," not "Elevate your journey."
Use sentence case for UI, and reserve uppercase for eyebrows and badges. Use ₹ for INR, and
say "No-cost EMI", "COD" and "PIN code".

## 9. Prototype labelling

Every page shows the footer notice "Design prototype · mock data · not a live store". Simulated
flows (gateway, OTP, courier quotes, emails) carry an `info` "Demo" badge.
