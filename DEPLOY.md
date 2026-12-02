# Deploying the Neomoto prototype

The prototype is a plain Next.js 16 app. No database, API keys or backend services are needed.
These commands are Windows-safe and run in PowerShell from the project folder.

## (a) Log in to Vercel, link or create the project, deploy

1. Install the CLI once: `npm i -g vercel`
2. Log in with `vercel login`. Choose your login method; this opens a browser.
3. Link the folder. On the first run this creates the project:
   `vercel link`
   - "Set up and deploy?" → **Y**
   - Scope → your team or personal account
   - "Link to existing project?" → **N** (first time) and name it `neomoto-prototype`;
     **Y** if it already exists
   - Accept the detected settings (Framework: Next.js, Build: `next build`, Output: `.next`)
4. Make a preview deploy: `vercel`
5. Make a production deploy: `vercel --prod`

Alternatively, push the repo to GitHub, then in vercel.com go to **Add New → Project →
Import**. The defaults are correct.

## (b) Set PROTOTYPE_ACCESS_CODE (the access gate)

The gate lives in `proxy.ts` (Next 16's name for middleware). It is **off when the variable is
unset**. Every page needs the code, including `/products/<slug>`, `/admin` and `/demo/*`. Only
static assets bypass it: `/_next/static`, `/_next/image`, `favicon.ico`, `robots.txt` and any path
ending in an image, font, CSS or JS extension (product photos are `public/products/*.jpg`).

**Where the code is.** Only in Vercel: Project `neomoto-prototype` → Settings → Environment
Variables → `PROTOTYPE_ACCESS_CODE` (set for Production and Preview). It is never written in this
repo. To change it:

```powershell
vercel env update PROTOTYPE_ACCESS_CODE --environment production --value <new-code> --yes
vercel env update PROTOTYPE_ACCESS_CODE --environment preview --value <new-code> --yes
vercel --prod
```
(Use `vercel env add PROTOTYPE_ACCESS_CODE --environment <env> --value <code> --yes` the first
time.) Environment changes take effect on the next deploy.

Share links as `https://neomoto-prototype.vercel.app/?code=<code>`. A cookie remembers the code
for 30 days. Visitors without it land on `/access`. Every response also sends
`X-Robots-Tag: noindex, nofollow`, and every page has a robots noindex meta tag.

Note: Vercel's own Deployment Protection puts per-deploy preview URLs
(`neomoto-prototype-<hash>-….vercel.app`) behind a Vercel login. Share the production alias.

Optional: `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits only with country code) overrides the WhatsApp
number in `data/settings.json`. It is not set on Vercel today; add it the same way if Neomoto
confirms a different enquiry number, then redeploy.

## (b2) GitHub and automatic deploys

The code is on GitHub at https://github.com/VishakhS17/NeoMotoProto (branch `main`). The repo is
**public** by the owner's decision (2026-12-03); it holds no secrets, and the access code lives
only in Vercel. To make it private: GitHub → the repo → Settings → General → Danger Zone →
Change repository visibility.

The Vercel project `neomoto-prototype` is connected to that repo, so **a push to `main` deploys
production** and pushes to other branches make preview deploys. To reconnect on a new machine:

```powershell
git remote add origin https://github.com/VishakhS17/NeoMotoProto.git
vercel git connect https://github.com/VishakhS17/NeoMotoProto.git
```
`vercel git connect` needs GitHub added as a login connection in Vercel (Account → Settings →
Authentication → GitHub → Connect). Do not use the dashboard's "Import" on this repo: that makes
a second project without the access code. Use the existing project's "Connect Git Repository".

## (c) Swap in a Neon database later

All data access goes through **one file, `lib/data.ts`**. Nothing else imports `/data/*.json`.

1. Create a Neon project at https://console.neon.tech and copy the pooled connection string.
2. Set the env var locally (`.env.local`) and on Vercel:
   ```powershell
   vercel env add DATABASE_URL production
   ```
   The value looks like `postgresql://USER:PASSWORD@ep-xxxx-pooler.REGION.aws.neon.tech/neondb?sslmode=require`.
3. Install the driver: `npm i @neondatabase/serverless`
4. Create tables that mirror `lib/types.ts`: `products` (variants, wholesale and reviews can be
   JSONB at first, or child tables), `collections`, `brands`, `coupons`, `flash_sales`,
   `currencies`, `zones`, `countries`, `carriers`, `users`, `settings` (a single JSONB row) and,
   for the admin screens, `admin` data (`getAdminData()`: KPI history, customers, review queue,
   redirects, roles, staff, trade accounts and quotes).
   Seed them from the JSON files in `/data`.
5. Edit **`lib/data.ts` only**. Replace the JSON imports with a client and re-implement each
   exported function with the same name and return type. For example:
   ```ts
   import { neon } from "@neondatabase/serverless";
   const sql = neon(process.env.DATABASE_URL!);

   export async function getProducts(): Promise<Product[]> {
     return (await sql`select * from products order by created_at desc`) as Product[];
   }
   export async function getProductBySlug(slug: string): Promise<Product | null> {
     const rows = await sql`select * from products where slug = ${slug} limit 1`;
     return (rows[0] as Product) ?? null;
   }
   ```
   Do the same for the remaining functions (`getCollections`, `getBrands`, `getCoupons`,
   `getSettings`, and so on). Pages and components do not change.
6. Cart, wishlist, trade-account and demo-login state stay in the browser (localStorage) in
   this prototype. Moving them server-side is a separate build task, not part of the swap.
7. Run `npm run build` locally, then `vercel --prod`.

## (d) Before you share the link

Run these from the project folder (PowerShell):

```powershell
npx tsc --noEmit
npm run build
npm run start
```

Then, with the server on http://localhost:3000, optionally run the click-through checks
(Playwright; `npx playwright install chromium` once):

```powershell
node scripts/qa-d4.mjs
node scripts/qa-d5.mjs
```

Against the live site (gate, noindex, product images, checkout to the fake gateway, failure
scenarios, admin, 360/768/1440 px):

```powershell
$env:BASE="https://neomoto-prototype.vercel.app"; $env:CODE="<code from Vercel>"; node scripts/qa-live.mjs
```

Checklist:
- `PROTOTYPE_ACCESS_CODE` is set on Vercel (production and preview) and the share link carries
  `?code=…`. The gate covers every page (store, product pages, `/admin`, `/demo/*`).
- `NEXT_PUBLIC_WHATSAPP_NUMBER` is the number Neomoto wants enquiries on (see HUMAN_TASKS.md).
- Open the link in a private window: you should land on `/access` without the code.
- Demo state (cart, orders, trade account, admin edits) lives in each visitor's browser. To reset a
  demo, clear the site's local storage (DevTools → Application → Local storage → Clear) or use a
  fresh private window.

## (e) Redeploying after changes

`git push` to `main` (the project is connected to GitHub) or `vercel --prod` from the folder. Environment
variable changes need a redeploy to take effect.
