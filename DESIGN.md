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
- **The HUD layer (d6 edge pass).** On top of the clean store sits a thin "heads-up display"
  layer that gives it motorsport edge: Xirod display caps, Orbitron labels and part codes, a
  faint technical grid, corner brackets, angled-cut buttons with an orange glow, section indexes
  (`01 //`) and a few one-shot motions. Each detail appears in a handful of deliberate places,
  never everywhere. The page stays light; the only dark areas are contained ink panels (the
  announcement bar, the home hero, The NeoMoto World, the newsletter band and the `/access` panel).
- **Patterns borrowed lightly from slickshop.in.** We take the structure only: a thin
  announcement bar, a mega-menu, trust chips under the hero, collection tiles with counts,
  carousels that end in a "See all N" card, and a brand strip. We do not take its look.

## 2. Colour tokens

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `brand` | `#B9420A` | Primary buttons, links, active states (AA orange; darkened in d5 so links pass AA on the sunken background too) | about 5.4:1 with white text, AA |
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
Shadow token `--shadow-glow` = `0 8px 24px -8px rgb(226 81 14 / .55)`: the orange glow, used only
on primary-button hover and product-card hover.

The `ink` colour is also used, rarely, as a solid band (the announcement bar and the brand
strip) to keep the original site's black-and-orange DNA. Those bands stay inside a light page.
They are not a dark theme.

## 3. Type

Three faces, one job each (d6 edge pass; Sora is retired).

| Role | Face | Licence and source | Used for |
|---|---|---|---|
| Display | **Xirod** (one style) | Typodermic Fonts (Ray Larabie). The font file's own name table says *"Released in 2024 under CC0 license. No rights reserved"* (CC0 1.0); DaFont and 1001fonts list it as Public domain / GPL / OFL. The owner should confirm the licence line on the download page. Not on Google Fonts: `app/fonts/Xirod.otf` (source) is subset to Latin + ₹ as `app/fonts/xirod.woff2` (11 KB) and loaded with `next/font/local`. | Hero H1, `SectionHeader` titles, the NeoMoto World and newsletter titles, the stats numbers, the `/access` title, the 404 headline. Nothing else. |
| Tech UI | **Orbitron** (variable, one file, 11.8 KB Latin) | SIL OFL 1.1, `next/font/google` (`--font-orbitron`) | Page H1s outside the home hero, H2–H4, nav, solid and outline buttons, eyebrows, badges, part codes, section indexes, spec keys, price digits, the announcement bar, admin page titles |
| Body | **Archivo** (unchanged) | SIL OFL 1.1, `next/font/google` | Paragraphs, product names (cards, cart, checkout, search), form labels and inputs, tables, checkout and admin body copy, reviews, the invoice |

Utilities: `display` (Xirod, weight 400, `font-synthesis: none`, uppercase, 0.01em, line-height
1.05), `tech` (Orbitron + tabular figures), `label-tech` (Orbitron 600 caps, 0.08em), `eyebrow`
(Orbitron 600 caps, 0.75rem, 0.18em, `brand`). The global `h1–h4` rule sets Orbitron 700 at
0.02em and lives in `@layer base`, so `font-sans` or `display` on a heading always wins.

**Xirod rules.** Glyph test (`screenshots/d6-edge/xirod-glyph-test.png`): Xirod is a caps-only
design. Its lowercase code points are drawn as capitals, and ₹ is a real Xirod glyph, so nothing
falls back to another font. It is still always uppercased (`display` sets `text-transform`).
Minimum size 1.5rem (24px). It is very wide, so headlines use short lines: the hero is
`TUNED FOR` / `INDIAN ROADS.` at 1.6rem (360) → 2.6rem (768) → 3.6rem (1400+), and section titles
are 1.5rem → 1.9rem (on mobile the "See all" link moves under the title). OpenType alternates are
not used. **Logo pairing** (`screenshots/d6-edge/logo-hero-upright.png` vs `logo-hero-skew8.png`):
the upright headline sat stiffly next to the slanted wordmark, so the hero H1 alone gets
`skewX(-8deg)` (text stays selectable). Section titles stay upright.

**Orbitron rules.** Never under 12px (checked by `scripts/qa-d6.mjs`). Labels, nav, buttons,
badges and part codes are uppercase at 0.06–0.1em; nav and buttons 0.75–0.875rem at 600. H2/H3
may be mixed case at 700, 0.02em. Product page H1: Orbitron 700 mixed case, 1.375 → 1.75rem.

**Prices.** Orbitron has no ₹, so `MoneyText` / `Money` / `Price` (`components/ui/Price.tsx`) set
the digits in Orbitron 700 with tabular figures and the currency sign in Archivo 600 (₹, $, €, £
alike). `TechText` does the same for Orbitron strings that contain a sign (the announcement bar).
Indian grouping is unchanged (₹7,71,515). The invoice stays entirely in Archivo (`.doc-print`) so
it prints exactly as before.

**Logo.** The wordmark used live Sora text; it is now SVG paths drawn from Sora ExtraBold's own
outlines (SIL OFL 1.1), so the logo is unchanged while Sora is no longer loaded.

**Trade-offs, honestly.** neomoto.in uses Sora, so dropping it gives up some type continuity with
the current site (the logo keeps it). Orbitron is also the headline face of the owner's Xpedition
site; the owner chose to share it, and it is kept to the UI tier under Xirod headlines so Neomoto
stays distinct. Wide caps read slower than sentence case, so they are kept to short labels and
titles; anything people read at length (product names, descriptions, forms, checkout) stays Archivo.

**Licences.** No "free for personal use" or demo fonts (e.g. Baserona, Aerospace, Race Sport):
this is a client's commercial store. `app/fonts/` holds only Xirod (`.otf` source and `.woff2`).

Numerals: `font-variant-numeric: tabular-nums` on every price, quantity, table and timer (`.nums`,
`tech`, `display`).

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
- **Angled-cut buttons (d6).** Primary, secondary and inverse buttons are square with a 10px 45°
  cut bottom-right (the slash motif). The fill and edge are drawn on `::before`/`::after` with
  `clip-path`, so the element's own outline (focus ring, 3px offset) and the hover glow are never
  clipped (`screenshots/d6-edge/qa/focus-ring-primary.png`). Ghost, link, WhatsApp and danger
  buttons keep their rounded shape.
- **Corner brackets (d6).** Four 14px, 2px `brand-signal` L-corners, like a viewfinder, on the
  product gallery image, the hero product plate, and (on hover, sliding in from 6px outside over
  150ms) product cards and the two home promo tiles.

## 6. Motion

The duration is 150ms for hover and press and 220ms for drawers and modals, using
`cubic-bezier(.2,.8,.2,1)`. Image zoom is 300ms. All motion respects `prefers-reduced-motion`.

One-shot HUD motions (d6), CSS and `IntersectionObserver` only, no framer-motion, no video:
- **Letter reveal**: the hero H1 rises letter by letter (12px, 25ms stagger, 420ms each) on the
  first hard load of the session (`sessionStorage`). A tiny pre-paint script hides the letters
  only when motion is allowed, and gives up after 3s, so no-JS visitors always see the headline.
  The H1 carries `aria-label`; the letters are `aria-hidden`.
- **Light streak**: one 1px `transparent → brand-signal → transparent` sweep across the hero
  over 1.2s when it enters view, then it stops.
- **Count-up**: the NeoMoto World stats count from 0 over 1.2s once when scrolled into view.
- **Loops**: only the dashed ring on a collection bubble (8s per turn, only while hovered) and the
  block caret on `/access`.
- **Reduced motion**: no stagger, no streak, no count-up, no ring rotation, no blinking caret;
  everything shows its final state (verified by `scripts/qa-d6.mjs`).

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
| Brackets | HUD corner brackets, `mode="always"` or `"hover"`. Gallery image, hero product plate, product cards and home promo tiles only. |
| Part code | `partCode(collection, id)` in `lib/format.ts` → `NM-SUS-001`. Orbitron 600, 12px, top-right of every card image well (turns `brand` on hover) and beside the brand eyebrow on the product page. Built from data, never hard-coded. |
| Section index | `SectionHeader index={n}` renders `01 //` in Orbitron before the eyebrow; home sections run 01–07. The title slash is now a tall bar plus a thin second slash. |
| Tech grid | `bg-tech-grid` (ink 6%) and `bg-tech-grid-dark` (white 6%): 1px lines on 32px with a radial fade. Static. Behind the hero, NeoMoto World, the newsletter band and `/access`. |
| Spec ruler | `rule-ticks`: a 1px `line-strong` rule with a tick every 8px. Product spec rows and the divider above cart, checkout and order totals. |
| LightStreak, HeroHeadline, CountUp | One-shot motion pieces (§6). |

## 8. Voice

Direct, rider-to-rider and confident: "Tuned for Indian roads," not "Elevate your journey."
Since d6, uppercase is allowed for display titles (Xirod), buttons, nav and labels (Orbitron).
Everything people read at length stays in sentence case: body copy, product names, form labels,
checkout and admin copy. Use ₹ for INR, and
say "No-cost EMI", "COD" and "PIN code".

## 9. Prototype labelling

Every page shows the footer notice "Design prototype · mock data · not a live store". Simulated
flows (gateway, OTP, courier quotes, emails) carry an `info` "Demo" badge.

## 10. Inspiration map (phase d2b)

Three sources, blended into one Neomoto look. We take patterns only: no text, names, images,
addresses, testimonials or credits. Study notes: `reference/inspiration-notes.md` (gitignored).
"Applied" means the decision is in the shell or home page now. "Reuse" means D3 or D4 picks
it up.

| # | Element | Source | What we take | How it is adapted to Neomoto | Status |
|---|---|---|---|---|---|
| 1 | Hero tag and headline | Xpedition | Bordered tag above the H1; two-tone headline with the second line in the accent | Tag is a square-cornered `brand-tint` label with the 12° slash, Archivo condensed, `brand-strong` text for AA. Headline stays Sora in sentence case, with "Indian roads." in `brand`. No caps, no wide tracking, no video. | Applied |
| 2 | Header on scroll | Xpedition | The bar changes state after the page scrolls | Always solid white (light theme, no transparent overlay). After 8px of scroll the hairline gives way to the `pop` shadow, so the sticky header reads as floating. | Applied |
| 3 | Trust strip | Tron | One hairline-divided bar instead of six separate cards | A single `surface` panel split by 1px `line` dividers; `brand-tint` icon squares stay. Mobile shows a compact 2-column version (no sub-line), not a marquee. | Applied |
| 4 | Collection navigation | Xpedition | Circular category bubbles whose ring turns accent on hover | Product photos on white inside a `line` ring that turns `brand-signal` on hover, with the Sora name and a part count beneath (placeholder art fills the circle). One row of 8 on desktop, 4 per row on tablet, a swipe row on mobile. | Applied |
| 5 | Card hover | Tron | Card lifts on hover | 4px lift with the existing `pop` shadow and `line-strong` border. Cards rest flat with a border (no resting shadow, unlike Tron). | Applied |
| 6 | Best Sellers tabs | slickshop | "Top in every category": tabs switch the product grid | Underline-free pill tabs (selected = ink, others = outlined) for All plus collections with 3 or more parts; keyboard arrows move between tabs. Grid stays 2/3/5 columns. | Applied |
| 7 | Review summary | slickshop | Reviews led by a large aggregate rating | Left column: Sora numeral rating, stars, count and a 5-to-1 star distribution with slanted `brand-signal` bars. Review cards sit on the right. | Applied |
| 8 | Proof numbers | Tron | A stats band with big numbers | Folded into "The NeoMoto World" ink band as a 4-up row (parts, brands, rating, countries) in Sora tabular numerals, all computed from the catalogue. No icons, no separate dark card. | Applied |
| 9 | Scroll reveal | Xpedition | In-view fade-up of sections | CSS plus one rAF-throttled scroll check (so fast jumps never leave a section hidden): below-the-fold sections rise 16px and fade in over 500ms on `ease-brand`. Content above the fold never hides; disabled under `prefers-reduced-motion`; no framer-motion. | Applied |
| 10 | Section header and slash | Original (slickshop structure) | Left-aligned title with right-aligned "See all N →" | Our 12° slash from the N-mark marks every section title. It is kept as Neomoto's own signature. | Kept |
| 11 | Spec rows | Xpedition | Label-left, value-right spec rows | Archivo condensed keys in `ink-3`, values in `ink` with tabular numerals, `line` dividers. Used for product specs, the order summary and the invoice. | Reuse (D4) |
| 12 | Two-column pages with sticky summary | Tron | Fluid main column plus a 360px summary column; 260px admin sidebar | Summary card is `surface` with a `line` border and sticks under the header; free-shipping slash bar on top. Used by the product page buy box, cart, checkout and account; the admin shell uses the sidebar. | Reuse (D3, D4) |

| 13 | Uppercase display face | Xpedition | Wide uppercase display headlines with generous tracking | Xirod (not Xpedition's face) for a few titles only, with Orbitron demoted to the UI tier; hero skewed -8° to match Neomoto's slanted wordmark | Applied (d6) |
| 14 | Tech grid | Xpedition | A faint technical grid behind hero content | Static 32px grid at 6% with a radial fade, light on paper and white on ink, in four places only; Xpedition's grid moves, ours never does | Applied (d6) |
| 15 | Glow | Xpedition | Accent glow on buttons and card hover | Orange `--shadow-glow` (never Xpedition's red) on primary-button and card hover only, plus one soft orange radial behind the hero product | Applied (d6) |
| 16 | Letter reveal | Xpedition | Headline revealed letter by letter | One-shot, once per session, 25ms stagger, accessible label, no preloader screen, off under reduced motion | Applied (d6) |
| 17 | HUD labels | Xpedition | Bordered tags, technical labels | Bordered `brand-signal` hero tag with the slash, `01 //` section indexes, Orbitron part codes from catalogue data, corner brackets and spec-rule ticks; all orange, all on a light page | Applied (d6) |

Moved out of "Rejected" in d6, and why: the owner asked for more edge, with Xpedition as the
reference for that energy. Uppercase display type, a grid, glow and a letter reveal are now in,
in adapted form only: a contained ink hero panel instead of a full-bleed dark page, orange instead
of red, a static grid, one-shot motion, and Xirod as the lead face. No Xpedition text, names,
images or colours are used.

Contrast of the new pairings (WCAG 2.x)
| Pairing | Ratio | Use | Result |
|---|---|---|---|
| `brand-signal` #E2510E on `ink` | 4.57:1 | Hero tag, second headline line, eyebrows on ink | AA, any size |
| White 70% on `ink` | 9.1:1 | Hero price line | AA |
| White 75% on `ink` | 10.3:1 | Hero and band body copy, `/access` labels | AA |
| `brand` #B9420A on `brand-tint` | 4.71:1 | Orbitron labels on tint | AA |
| `brand-strong` on `brand-tint` | 5.72:1 | Bestseller badge | AA |
| `brand` on `paper` / white | 5.15 / 5.46:1 | Eyebrows, part code on hover | AA |
| `ink-3` on white | 5.77:1 | Part codes at rest, spec keys | AA |
| White on `brand` | 5.46:1 | Primary buttons | AA |

Rejected, and why
- Xpedition's dark video hero, full-bleed black page, red glow, animated grid and blob
  backgrounds, and preloader: dark-theme energy that breaks the light-only rule, and they slow
  LCP. Its full-screen black mobile menu: our drawer already works and stays light.
- Tron's Clash Display, crimson palette and heavy resting shadows on every card: they fight
  Sora and Archivo and the orange accent. Its auto-scrolling marquees (announcement and trust
  bar): moving text without a pause control fails WCAG 2.2.2, so we use a rotating bar with
  pause and a static strip.
- slickshop's black hero, its very dense mobile stacks, its loyalty-credit band and its
  "find parts for your bike" selector: the first would make it read as slickshop, the
  selector is a fitment engine (excluded by the SOW), and the rest add length without helping
  a small catalogue.
