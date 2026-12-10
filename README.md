# Mehr Ethnics

Premium Indian heritage e-commerce site for sarees and home furnishings, built with Next.js, TypeScript, Tailwind CSS and Framer Motion. Jaipur-first delivery, pan-India shipping, Razorpay and Cash on Delivery.

Brand line: **A Legacy of Indian Elegance.**
Supporting line: **Rooted in Tradition. Made for Modern Living.**

## Run it

```bash
npm install
cp .env.example .env.local     # then edit the values
npm run dev                    # http://127.0.0.1:3000
```

Production:

```bash
npm run build
npm start
```

The first request creates `data/db.json` from the seed in `src/lib/seed.ts`.

## Admin

- URL: `/admin` (sign in at `/login`).
- Seed admin: `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env.local`. Default: `admin@mehrethnics.in` / `MehrAdmin@2026`.
- **Change these before launch.** The seed is only used when `data/db.json` is first created. To reseed, stop the server, delete `data/db.json`, set new values, and start again.
- Sessions are signed HTTP-only cookies; passwords use scrypt. Admin routes check the role on every request.

Admin sections: overview with revenue and bestsellers, orders (status, tracking, payment, cancel/refund mark), products (images upload, variants, stock, publish), categories (create/edit/reorder, banners), marketing (homepage copy, coupons, bestseller/new flags), content (brand copy, heritage articles, review moderation, customer messages, FAQs, policies), delivery (PIN codes, charges, COD, pan-India).

## Payments

Razorpay is integrated server-side:

1. Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`.
2. Set `RAZORPAY_WEBHOOK_SECRET` and add the webhook `https://<your-domain>/api/webhooks/razorpay` for `payment.captured` and `payment.failed`.
3. Orders are created in Razorpay with the server-computed total. The browser only opens Checkout.
4. `/api/payments/verify` checks the signature with HMAC SHA-256 and then fetches the payment from Razorpay to confirm order id, amount and status.
5. The webhook does the same check with its own secret.

When keys are missing the checkout shows COD only and online payment returns a clear error. No payment is ever marked successful by the app itself.

## Email

`src/lib/email.ts` sends order mail through Resend when `RESEND_API_KEY` and `EMAIL_FROM` are set. Without a key it logs the message and does not claim delivery.

## Delivery rules

Set in Admin → Delivery & COD. Default: selected Jaipur PIN codes in 1–2 days, ₹59 local charge, free above ₹1,999, ₹49 COD fee, pan-India ₹149 / free above ₹4,999. The same rules drive the product page PIN checker, the checkout quote and order creation, so prices cannot be changed in the browser.

## Data storage

This build stores data in `data/db.json` with serialised writes. It suits a single Node server (VPS, Railway, Render, a persistent container). It is **not** suitable for serverless hosts without a database, because the filesystem is not shared or persistent there.

To go live on Vercel or similar, replace the functions in `src/lib/db.ts` with your database client. Every page and route already goes through `readDB` / `mutateDB`, so the rest of the app does not change.

## Brand assets and images

- The supplied folder had no logo file, only three product photographs of bedsheet sets. Those three are used as the real bedsheet product images. The header uses a typographic wordmark in the brand style; replace `src/components/brand/Logo.tsx` with the supplied logo when available.
- Atmospheric images in `/public/images/editorial` and `/public/images/heritage`, and the saree, cushion and curtain images, are AI-generated previews. Products that use them have `placeholderImages: true`, so the product page shows a note that real photography is being prepared. Replace them in Admin → Products → Images.
- Replace the placeholder WhatsApp number, phone, email and Instagram handle in Admin → Content.

## What is verified

Checked with a running server: all page routes return 200, admin redirects to login, login works, PIN checker local and national, quote with coupon, COD order creation with stock decrement, order lookup and confirmation page, review submit + moderation, newsletter, contact, search, product edits persisting, and sitemap/robots.

Not verified here: a live Razorpay payment (no keys), real email delivery (no Resend key), and visual checks of every page.

## Structure

```
src/app                 routes (storefront, account, admin, API)
src/components          header, footer, bag, search, home sections, admin
src/lib                 db, seed, auth, pricing, catalog, orders, delivery, razorpay, email
public/images           product and editorial images
data/db.json            runtime database (created on first run, gitignored)
```
