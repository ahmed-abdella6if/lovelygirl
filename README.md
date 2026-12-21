# Lovely Girl — Store & Admin

Bilingual (Arabic RTL / English LTR) skincare store with guest checkout, Cash on Delivery, Paymob online payments and a full admin dashboard at `/admin`.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide · Supabase (Postgres, Auth, Storage, RLS) · Vercel serverless functions.

---

## 1. How it fits together

```
Browser (React SPA)
  ├─ reads catalog/content directly from Supabase (anon key, RLS: public read only)
  ├─ cart preview → rpc calc_cart()            ← prices, promos, coupons, shipping computed in Postgres
  ├─ POST /api/checkout ─────────────┐
  └─ /admin (Supabase Auth session)  │          ← every write checked by RLS + role
                                     ▼
Vercel functions (/api, service-role key, never shipped to the browser)
  ├─ checkout.ts       rate-limit → rpc place_order() (atomic: validate, price, stock lock, coupon lock)
  │                    → Paymob: create intention → redirect to Unified Checkout
  ├─ paymob/webhook.ts HMAC-verified → rpc apply_paymob_transaction() (idempotent)
  ├─ paymob/return.ts  HMAC-verified redirect → order page
  ├─ admin/paymob.ts   integration status + "Re-check payment" (server-to-server)
  ├─ admin/users.ts    owner-only admin account management
  └─ sitemap.ts        /sitemap.xml
```

**Never trusted from the browser:** prices, discounts, shipping fees, totals, stock, payment status. The browser sends only product IDs, quantities, a coupon code and the delivery details; `place_order` recomputes everything.

### Database (`supabase/migrations`)
| File | Contents |
|---|---|
| `…01_schema.sql` | all tables, constraints, indexes, `updated_at` triggers |
| `…02_functions.sql` | pricing, `calc_cart`, `place_order`, stock/coupon triggers, status history, Paymob reconciliation, public order lookup, dashboard stats |
| `…03_security.sql` | RLS on every table, role policies, function grants, `media` storage bucket |
| `…04_seed.sql` | settings, social links, 27 governorates + areas, categories, **sample** products, homepage content, pages, FAQ |
| `…05_admin_rpc.sql` | `admin_update_order` (status change with history note) |

All five are **already applied** to the Supabase project `xyghsgxtgtugeojwdzqe`.

Roles: **owner** (everything + admin users) · **admin** (everything except admin users) · **editor** (products, categories, coupons, promotions, homepage/content) · **support** (orders, customers, reviews).

---

## 2. Run locally

```bash
npm install
npm run dev          # http://localhost:5173  — also serves /api/* locally
```

`.env.local` is already filled in for this project (it is git-ignored). Use `.env.example` as the template anywhere else.

### Create the first admin (owner)
There is no public sign-up (it is disabled in Supabase Auth). Create the owner from your machine:

```bash
npm run create-admin -- you@example.com "a-long-strong-password" owner "Your Name"
```

Then sign in at `/admin`. Add other staff from **Admin users** in the dashboard.

---

## 3. Deploy to Vercel

1. Push the repo to GitHub and import it in Vercel (framework preset **Vite**; `vercel.json` is included).
2. Add these **Environment Variables** (Production + Preview):

| Variable | Value | Exposed to browser? |
|---|---|---|
| `VITE_SUPABASE_URL` | `https://xyghsgxtgtugeojwdzqe.supabase.co` | yes (public) |
| `VITE_SUPABASE_ANON_KEY` | publishable key from Supabase → Settings → API | yes (public) |
| `SUPABASE_URL` | same URL | **no** |
| `SUPABASE_SERVICE_ROLE_KEY` | service-role / secret key | **no** |
| `SITE_URL` | your domain, e.g. `https://www.lovelygirlclub.com` | no |
| `RATE_LIMIT_SALT` | any long random string | no |
| `PAYMOB_*` | see section 4 | no |

3. Deploy. Check `https://your-domain/sitemap.xml` and `/admin`.

> Only variables prefixed `VITE_` reach the browser. Never prefix a secret with `VITE_`.

---

## 4. Paymob setup (online payments)

The integration is complete but **switched off** until you add credentials. It never fakes a payment: an order is only marked **Paid** after a Paymob callback whose HMAC verifies **and** whose amount matches the order total.

1. In the Paymob dashboard (start in **Test mode**):
   - **Settings → Account Info**: copy the **Secret key**, **Public key** and **HMAC secret**.
   - **Developers → Payment Integrations**: note the integration IDs you want (card, wallet, …).
2. Set in Vercel:
   ```
   PAYMOB_SECRET_KEY=egy_sk_test_…
   PAYMOB_PUBLIC_KEY=egy_pk_test_…
   PAYMOB_HMAC_SECRET=…
   PAYMOB_INTEGRATION_IDS=1234567,7654321
   # optional: enables "Re-check" on an order (server-to-server status lookup)
   PAYMOB_API_KEY=…
   ```
3. For **each** integration in Paymob, set:
   - Transaction processed callback → `https://your-domain/api/paymob/webhook`
   - Transaction response callback → `https://your-domain/api/paymob/return`

   (Both URLs are shown with copy buttons in **Admin → Payments**.)
4. Redeploy. **Admin → Payments** should show every check green and “TEST / sandbox”.
5. Turn on **Online payment (Paymob)** in Admin → Payments.
6. Place a test order with Paymob's test cards. Confirm the order turns **Paid / Confirmed** in Admin → Orders.
7. Going live: replace the keys with the `…_live_…` ones and live integration IDs, then redeploy. The dashboard badge switches to **LIVE**.

How payment states map:

| Paymob result | Order |
|---|---|
| success, not pending | payment **Paid**, order **Confirmed** |
| pending | stays **Pending**; the customer's page auto-refreshes |
| declined / cancelled | payment **Failed**, order **Cancelled**, stock returned, cart kept so the customer can retry |
| refunded / voided | payment **Refunded** |
| amount ≠ order total | ignored and logged (`AMOUNT_MISMATCH`) |
| duplicate callback | recorded once (`payment_events.event_key`) |

Implementation: Paymob **Intention API** (`POST /v1/intention/`) plus **Unified Checkout** (`https://eg.checkout.paymob.com`), following developers.paymob.com (Create Intention, Unified Checkout Redirection, HMAC Transaction Callback).

---

## 5. Managing the store (admin)

Everything customer-facing comes from the database:

- **Products**: bilingual content, prices / sale prices, stock, SKU, categories, multiple images (the first is the main image, the second shows on hover), size variants with their own price and stock, featured / best-seller / active flags, display order, SEO.
- **Orders**: search by number, phone or name; filter by status, payment, method and date; CSV export; status and payment updates with a timestamped history; edit delivery details; internal notes; printable invoice; WhatsApp the customer; cancel (returns stock and releases the coupon).
- **Shipping**: per-governorate fees, optional areas with special fees, delivery estimates, free-shipping threshold, enable/disable any location.
- **Coupons & Promotions**: % or fixed, minimum order, maximum discount, dates, total and per-customer limits; automatic cart, product and category promotions.
- **Homepage**: announcement bar (colours, link, countdown), section order and visibility, hero (separate desktop and mobile images), best sellers source, brand intro, banners, why-us cards, reviews, Instagram gallery.
- **Pages & FAQ**, **Social & contact** (links, WhatsApp number, floating button, footer), **Settings** (name, logo, favicon, maintenance mode, accepting orders, tax, SEO and share image), **Payments**, **Admin users**, **Newsletter** (CSV export), **Reviews** (approve, reject, feature on homepage).

---

## 6. Before launch: replace the placeholders

- The **9 seeded products** (names, prices, stock, ingredients) and the **SVG artwork** in `public/seed` are placeholders so the design has something to show. Replace them with your real catalog and photos (Admin → Products).
- Review the **Privacy, Terms and Shipping & Returns** text (Admin → Pages & FAQ). It is generic starter copy, not legal advice.
- Store **email** (`lgclub2026@gmail.com`) is set in Admin → Social & contact and shows in the footer, Contact page and invoices.
- **Bundles**: in Admin → Products, open or create a product and switch on *This product is a bundle*, then pick the products inside and their quantities. The bundle has its own price; its stock is calculated from the products inside, and orders take stock from them (cancelling gives it back).
- Upload a 1200×630 **social share image** (Settings → SEO).
- Check shipping fees per governorate (Admin → Shipping).
- The **WELCOME10** coupon is seeded **inactive**.
- Optional: in Supabase → Auth, enable leaked-password protection and MFA for admins.

`npm run seed-art` regenerates the placeholder SVGs.
