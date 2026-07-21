# Architecture — GrowMedica Sales CMS

## High-level

```
Browser / storefront iframe
        │
        ▼
  Sales CMS (Next.js)  ──Auth.js──► session cookie
        │
        ├── /api/commerce/*  ──► WooCommerce REST (cms.*)
        ├── /api/wordpress   ──► WP REST (+ app password)
        ├── /api/mistral     ──► Mistral API
        └── /api/health      ──► status (no secrets)
```

Storefront catalog/cart is **separate** (Next.js storefront → Woo REST + Store API). This app is admin-only.

## App routes (UI)

| Path | Purpose |
|---|---|
| `/login` | Credentials login |
| `/` | KPI dashboard (obrat, objednávky, zákazníci) |
| `/orders` | Woo orders + AI e-mail / sumár |
| `/products` | Woo products — **50 / page**, WP-style pagination |
| `/customers` | Woo customers |
| `/blog` | WP posts CRUD |
| `/integrations` | Health badges (Woo / WP / Mistral / auth) |
| `/settings` | App settings shell |

UI: soft **liquid-glass** (frosted panels, sage mist background, Plus Jakarta Sans, emerald accent).

## BFF APIs (server-only)

All commerce/WP/AI routes require a valid Auth.js session (except `/api/health` and login).

| Endpoint | Method | Role |
|---|---|---|
| `/api/health` | GET | Public-ish status JSON |
| `/api/commerce/orders` | GET, PATCH via `/[id]` | List / update order status |
| `/api/commerce/products` | GET, PATCH | Paginated products; update price/status |
| `/api/commerce/customers` | GET | Customers |
| `/api/commerce/kpis` | GET | Dashboard KPIs |
| `/api/wordpress` | GET/POST/PUT/DELETE | Blog posts |
| `/api/mistral` | POST | AI actions (`generateEmail`, `summarizeOrder`, …) |
| `/api/woocommerce` | * | Legacy connector proxy (rate-limited) |

### Products pagination

`GET /api/commerce/products?page=1&per_page=50&status=any&search=`

Response:

```json
{
  "products": [ /* mapped */ ],
  "page": 1,
  "perPage": 50,
  "total": 592,
  "totalPages": 12
}
```

Totals come from Woo headers `X-WP-Total` / `X-WP-TotalPages`.

## Auth

- Provider: Auth.js credentials
- Gate: e-mail must be in `ADMIN_EMAILS` (comma-separated) + matching `ADMIN_PASSWORD`
- Middleware protects app routes; login is public
- Logout via sidebar / topbar → `/login`

## Commerce mapping

`lib/commerce.ts` maps Woo entities to UI shapes (`CommerceOrder`, `CommerceProduct`, …).  
Connector: `lib/api-connectors/woocommerce.ts` (Basic auth, retries, short cache).

Health check uses `GET /products?per_page=1` (not `/system/status` — wrong path / privileges).

## Embed / CSP

`ALLOWED_FRAME_ANCESTORS` (space-separated origins) feeds CSP `frame-ancestors` so the storefront can iframe this app.

Must include at least:

- `https://www.growmedica.cz` (and `.sk` if used)
- storefront Vercel preview/production hosts
- `http://localhost:5555` for local iframe testing

## Key files

| Path | Role |
|---|---|
| `lib/auth.ts` / `middleware.ts` | Session + route protection |
| `lib/commerce.ts` | Woo-backed domain ops |
| `lib/env.ts` | Env helpers (`isWooConfigured`, …) |
| `app/api/**` | BFF |
| `components/client-shell.tsx` | Sidebar layout + glass atmosphere |
| `components/wp-pagination.tsx` | WordPress-style pager |
| `app/globals.css` | Liquid-glass tokens |
