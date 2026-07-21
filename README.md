# GrowMedica Sales CMS

Admin dashboard for GrowMedica — replaces **growmedica-nexus** behind the storefront iframe at `/dashboard`.

## Stack

- Next.js 15 App Router + Auth.js (credentials + `ADMIN_EMAILS`)
- Commerce BFF: Shopify Admin (default) or WooCommerce via `COMMERCE_PROVIDER`
- WordPress REST + Mistral AI (server-only secrets)
- Playwright e2e + GitHub Actions CI + Docker standalone

## Quick start

```bash
npm install
cp .env.example .env.local
# fill AUTH_SECRET, ADMIN_EMAILS, ADMIN_PASSWORD, SHOPIFY_* (or WOO_*)
npm run dev
```

Open http://localhost:3000/login

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server :3000 |
| `npm run build` / `npm start` | Production |
| `npm run type-check` | `tsc --noEmit` |
| `npm test` | Playwright e2e |
| `npm run test:unit` | Connector unit tests |

## Env

See [`.env.example`](./.env.example). Never put Woo/WP/Shopify secrets in the browser — `/integrations` is status-only.

## Deploy

See [`docs/DEPLOY.md`](./docs/DEPLOY.md). Live: https://sales-crm-design-h4ck3d.vercel.app → neskôr `dashboard.growmedica.sk`.

## Commerce providers

- `COMMERCE_PROVIDER=shopify` (default dual-run while storefront is Shopify)
- `COMMERCE_PROVIDER=woo` after WordPress/Woo cutover
