# PizzaHub — Frontend (Client)

A pizza ordering & delivery marketplace where customers browse admin-approved pizzas from local vendors, place orders (demo payment), and vendors sell subscriptions for a one-time Premium activation via Stripe. Built with Next.js, Better Auth, MongoDB (via the companion Express API), Stripe Checkout (Vendor Premium only), and ImgBB image hosting.

- **Live website:** https://mission-scic-a8-client.vercel.app
- **Production server:** https://mission-scic-a8-server.vercel.app
- **Client repository:** https://github.com/saifur18234/Mission-SCIC-A9-Client.git
- **Server repository:** https://github.com/saifur18234/Mission-SCIC-A9-Server.git

> This frontend is a separate repository/Vercel project from the Express server. There are **no Next.js API routes** in this project — every backend call goes to the Express server over HTTP.

---

## Features

- **Authentication** — email/password registration & login, plus **Continue with Google** on both Sign In and Sign Up (new and existing Google users), session persistence, logout.
- **Role-based dashboards** (single reusable dashboard layout, role-driven sidebar):
  - *Customer:* overview statistics, My Orders (status filters, cancel pending orders), profile settings.
  - *Vendor:* overview statistics, My Products, Add/Edit Product (ImgBB upload, starts *pending*), Incoming Orders (accept / cancel / complete), Premium Status, profile settings.
  - *Admin:* platform statistics, All Users / Vendors / Customers (search + role/premium filters + pagination), Product Approvals, All Products, All Orders, Payment Records, Settings.
- **Browse Pizza** — public catalog of approved pizzas with name search, price-range filters, sorting (newest, price ↑, price ↓), pagination, loading/empty/error states.
- **Product details & ordering** — `/products/[id]`, quantity picker, order placement against the Express API (prices computed server-side; labelled **Demo Payment — no real charge** for customer orders).
- **Vendor Premium** — upgrade page that creates a Stripe Checkout Session via the server (email pre-filled), with dedicated success/cancel pages. Activation happens only after backend verification of the Stripe session.
- **Profile management** — edit name, upload/remove profile image (ImgBB via server), shared avatar component with initial-letter fallback.
- **Dark / light mode** — persisted theme toggle in navbar and dashboard header.
- Fully responsive (mobile drawer sidebar, stacking cards, no horizontal overflow).

## Tech stack (from `package.json`)

| Package | Purpose |
|---|---|
| `next` 16.4.5 | React framework (App Router, JavaScript/JSX) |
| `react` / `react-dom` 19.3 | UI runtime |
| `better-auth` 1.7.16 (client) | Auth client (`createAuthClient`, `jwtClient` plugin) |
| `lucide-react` | Icons |
| `react-hot-toast` | Toast notifications |
| Tailwind CSS v4 (`@tailwindcss/turbopack`) | Styling via Turbopack loader in `next.config.mjs` |

No Framer Motion or ShadCN is used; animations are lightweight CSS transitions.

## Architecture

```
Browser (this Next.js app)
  ├─ Better Auth client ──► https://<server>/api/auth/*        (Express + Better Auth)
  ├─ REST calls (lib/api.js, credentials: include) ──► https://<server>/api/*
  └─ Image uploads (multipart) ──► https://<server>/api/upload/image ──► ImgBB
                                        │
                     Express server ──► MongoDB (pizzahub) · Stripe · Google OAuth
```

Route protection lives in the dashboard layout: it resolves the Better Auth session, then fetches the fresh user (`GET /api/me`) from the server and redirects to `/login` when unauthenticated. (A client-domain proxy guard was removed because the session cookie is host-only to the API domain and therefore never visible on the frontend domain in production.)

### Folder structure (shortened)

```
src/
  app/
    page.js                 Home (hero, featured pizzas, how it works)
    browse-pizza/           Public catalog with search/filter/sort/pagination
    products/[id]/          Product details + order form
    login/  signup/         Auth pages (email/password + Google)
    payment/success|cancelled/  Stripe Premium return pages
    dashboard/              Role-based dashboard (layout + per-role pages)
    components/             Navbar, Footer, ProductCard, ProfileAvatar,
                            GoogleButton, ImageUpload, ThemeToggle, DashboardBits…
    lib/                    api.js (server calls), auth-client.js, utils.js
  proxy.js                  Route guard placeholder removed — see layout guard
```

## Environment variables (names only)

| Variable | Purpose | Used by |
|---|---|---|
| `NEXT_PUBLIC_SERVER_URL` | Public URL of the Express server (auth + all APIs). **Required in production**; baked in at build time. | Client (browser) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (public). Currently configured but not directly needed by the redirect-based Checkout flow. | Client (optional) |

Server secrets (`BETTER_AUTH_SECRET`, `MONGODB_URI`, Google/Stripe/ImgBB keys) must **never** be placed in this repository's env — they belong only in the server repo's `.env`/Vercel project. See the server README for the full variable table.

`.env.example` in this repo shows the expected names. Never commit a real `.env`.

## Local development

Prerequisites: Node.js 20+, and the server running locally (see server README), with MongoDB reachable from the server.

```bash
# 1) Start the Express server first (separate folder/repo), default http://localhost:8000
# 2) Frontend:
npm install
cp env-example .env.local   # set NEXT_PUBLIC_SERVER_URL=http://localhost:8000
npm run dev                 # http://localhost:3000
```

Scripts: `npm run dev` · `npm run build` · `npm start` · `npm run lint`

> Note: Tailwind is wired through the Turbopack loader, so use the default `npm run build` (Turbopack). Building with `--webpack` skips Tailwind processing in this setup.

## Google OAuth configuration

Better Auth runs on the Express server, so Google redirects to the **server** origin. Register these Authorized redirect URIs on the Web OAuth client used by the server:

- Local: `http://localhost:8000/api/auth/callback/google`
- Production: `https://mission-scic-a8-server.vercel.app/api/auth/callback/google`

## Payments — please note

- **Customer pizza orders do not use Stripe.** Orders are recorded with a "Demo Payment" label and no real charge.
- **Stripe is used only for Vendor Premium** (one-time lifetime activation), created and verified by the Express backend.

## Testing

- `npm run lint` — ESLint (Next.js config).
- `npm run build` — production build.
- Manual flows: register/login (email + Google), browse & order as customer, vendor premium upgrade (Stripe test card `4242 4242 4242 4242` in test mode), vendor product CRUD + incoming orders, admin approvals/users/orders/payments, profile image upload/remove, dark/light toggle, mobile drawer.

## Admin account

There is no admin sign-up. Promote an existing user directly in MongoDB (`pizzahub.user` collection): set `role: "admin"` for that user's document, then log in again. No seeded credentials are documented here.

## Known limitations

- Single category: products are pizzas (category is fixed to `Pizza` server-side); no location field or location filter yet.
- Product details route is `/products/[id]` with a single image per product.
- Orders have no delivery date/address fields yet; vendor "reject" is modelled as *cancelled* (plus a *completed* state).
- Vendor Premium is a **lifetime one-time** payment (verified by backend session lookup), not a recurring subscription.
- See the server README for API, database, and deployment details.
