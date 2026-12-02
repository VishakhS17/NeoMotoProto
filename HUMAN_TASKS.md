# Human tasks

Items that need a person (the client or the Neomoto team). Placeholders are in use until then.

- [ ] **Vector logo.** Only a white-and-orange raster for dark backgrounds was available
  (reference/neomoto/neomoto-logo.png). `components/brand/Logo.tsx` is a light-background
  redraw placeholder. Please supply an SVG master, ideally with a dark-on-light variant.
- [ ] **Missing products.** neomoto.in has no products yet in Disc Rotors, Aux Lamps, Rims or
  a real Fork Cartridge. 11 clearly named "Placeholder ·" products (with placeholder images)
  stand in. Please send names, photos, prices and specs.
- [ ] **Product data to confirm.** Weights, HSN codes (8714, 8512, 8517, 8414), GST at 18%,
  stock levels, variants (colours and finishes) and wholesale tiers are prototype assumptions.
- [ ] **Reviews are mock.** Reviewer names and text are invented demo content. Replace them
  with real reviews or remove them.
- [ ] **Legal entity and GSTIN** for invoices. `data/settings.json` uses placeholder values.
- [ ] **WhatsApp number.** The demo uses the public sales line +91 7996366686. Confirm which
  number should receive product enquiries.
- [ ] **Instagram (#OurProjects).** Instagram cannot be read; no files are in
  reference/neomoto/ yet. Provide 6–9 project photos to replace the placeholders.
- [x] **Vercel deploy** done 2026-12-03 (https://neomoto-prototype.vercel.app). Recommended: turn on
  two-factor authentication for the Vercel account.
- [ ] **Make the GitHub repo private.** github.com/VishakhS17/NeoMotoProto is public. Settings →
  General → Danger Zone → Change repository visibility → Private. Then the agent pushes `main`
  and runs `vercel git connect` (you may need to approve the Vercel GitHub app for the repo).
- [ ] **Hero photography.** Lifestyle or workshop shots for the home and collection heroes
  would lift the design. Product cut-outs are used for now.
- [ ] **Home hero and #OurProjects copy.** Build captions on the home page (bike + work done)
  are invented placeholders. Confirm real projects and the hero claim for the 650 suspension.
- [ ] **Tron Play World screenshots (optional).** Not captured: running it needs its database
  and env (off-limits by rule 1) and would show real customer data. If you want visual
  references, run it yourself against a demo database and drop screenshots into
  reference/tron/. Its front-end code was read instead.
- [ ] **Policy, FAQ and About copy.** `data/pages.json` holds draft shipping, refund, privacy and
  terms text, the FAQ and the About story, written for the prototype. Neomoto (and its legal
  adviser) should confirm the real terms: the 7-day replacement window, COD limits and dispatch times.
- [ ] **EMI banks and rates.** The bank list and rates in `data/settings.json` are illustrative.
  Replace them with the payment gateway's real EMI offers.
- [ ] **Export GST treatment.** International invoices assume export under LUT (zero-rated, prices
  unchanged). Confirm with Neomoto's accountant, and the SAC code 996812 used for shipping fees.
- [ ] **COD, hold and courier rules.** The 15-minute stock hold, COD confirmation call above ₹5,000,
  ₹99 gift wrap and the courier fallback order are prototype assumptions.
- [ ] **Trade programme terms.** MOQ 5, three tiers (5, 10, 25 units), the ₹15,000 trade minimum,
  tier names (Workshop, Dealer, Builder) and credit terms are prototype assumptions. Confirm or
  replace them, and which parts are in the programme.
- [ ] **GSTIN verification.** The trade approval check is simulated. Decide whether approvals use a
  GST registry API or a manual check by the trade desk.
- [ ] **Admin sign-in.** The prototype admin has no authentication. The live build needs staff
  accounts with 2FA (the setup screen shows the intended flow).
- [ ] **Old Wix URLs.** Export the list of neomoto.in URLs (or Search Console top pages) so the
  redirect manager can be loaded with real rules before launch.
