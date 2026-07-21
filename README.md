# GrowMedica Sales CMS

Admin dashboard for GrowMedica. Replaces **growmedica-nexus** behind the storefront `/dashboard` iframe.

**Live:** https://sales-crm-design-h4ck3d.vercel.app  
**Login:** https://sales-crm-design-h4ck3d.vercel.app/login  
**GitHub:** `youh4ck3dme/sales-cms-growmedica` · branch `migration/sales-cms-foundation`  
**Vercel:** team `h4ck3d` · project `sales-crm-design-h4ck3d`

## What it does

| Area | Source | Notes |
|---|---|---|
| Auth | Auth.js (NextAuth v5) credentials | `ADMIN_EMAILS` + `ADMIN_PASSWORD` |
| Orders / products / customers | WooCommerce REST API | Server-only BFF — no secrets in browser |
| Blog CRUD | WordPress REST | Needs Application Password |
| AI (e-maily, sumáre) | Mistral | Server-only |
| Embed | CSP `frame-ancestors` | Storefront iframe on `/dashboard` |

**Shopify is not used** in this app (removed from code and Vercel env).

## Stack

- Next.js 15 App Router + React
- Auth.js · Tailwind · shadcn/ui
- Playwright e2e · GitHub Actions CI · Docker standalone

## Quick start

```bash
npm install
cp .env.example .env.local
# AUTH_SECRET, ADMIN_EMAILS, ADMIN_PASSWORD, WOO_*, WORDPRESS_*, MISTRAL_*
npm run dev
```

Open http://localhost:3000/login

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server `:3000` |
| `npm run build` / `npm start` | Production |
| `npm run type-check` | `tsc --noEmit` |
| `npm test` | Playwright e2e |
| `npm run test:unit` | Connector unit tests |

## Documentation

| Doc | Content |
|---|---|
| [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | Routes, BFF APIs, auth, commerce |
| [`docs/DEPLOY.md`](./docs/DEPLOY.md) | Vercel, env, cutover, smoke checklist |
| [`docs/STATUS.md`](./docs/STATUS.md) | Current production status (cutover done) |
| [`TESTING.md`](./TESTING.md) | E2E / unit tests |

## Env

See [`.env.example`](./.env.example). Never put Woo/WP/Mistral secrets in the client — `/integrations` is **status-only** (`/api/health`).

WooCommerce keys must be full length (`ck_` / `cs_` ≈ **43** znakov). Skrátené kľúče (napr. 35) → `401 Unauthorized`.

## Storefront bridge

Storefront (`growmedica-wordpress-dashboard` / `www.growmedica.cz`):

```
NEXT_PUBLIC_DASHBOARD_URL=https://sales-crm-design-h4ck3d.vercel.app
```

Detail: storefront `storefront/docs/DASHBOARD_DEPLOY.md`.
