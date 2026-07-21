# Deploy — GrowMedica Sales CMS

## Aktívny Vercel projekt

| | |
|---|---|
| **Project** | `sales-crm-design-h4ck3d` (team `h4ck3d`) |
| **URL** | https://sales-crm-design-h4ck3d.vercel.app |
| **Git** | `youh4ck3dme/sales-cms-growmedica` |
| **Branch (foundation)** | `migration/sales-cms-foundation` |

Neskôr custom domain: `dashboard.growmedica.sk` (DNS + Vercel Domains).

## Env (Vercel → Project → Settings → Environment Variables)

Z [`.env.example`](../.env.example):

```
AUTH_SECRET=...
ADMIN_EMAILS=admin@growmedica.sk
ADMIN_PASSWORD=...
COMMERCE_PROVIDER=shopify
SHOPIFY_STORE_DOMAIN=....myshopify.com
SHOPIFY_ADMIN_ACCESS_TOKEN=shpat_...
SHOPIFY_API_VERSION=2025-01
NEXT_PUBLIC_SITE_URL=https://sales-crm-design-h4ck3d.vercel.app
ALLOWED_FRAME_ANCESTORS=https://growmedica.sk https://*.growmedica.sk https://growmedicanextjs.vercel.app https://sales-crm-design-h4ck3d.vercel.app http://localhost:5555 http://127.0.0.1:5555
MISTRAL_API_KEY=...
# optional WP
# WORDPRESS_BASE_URL=
# WORDPRESS_APP_USER=
# WORDPRESS_APP_PASSWORD=
```

## Iteratívny flow (test → push)

1. Lokálne: `npm run dev` → otestuj bod
2. `git push origin HEAD:migration/sales-cms-foundation`
3. Vercel preview/production redeploy
4. Smoke: https://sales-crm-design-h4ck3d.vercel.app/api/health  
   (ak vráti Vercel Login stránku = **Deployment Protection** — vypni Vercel Authentication pre Production, inak iframe/storefront neuvidia app)

## Storefront cutover (až po otestovaní Auth + Orders)

V `growmedicanextjs`:

```
NEXT_PUBLIC_DASHBOARD_URL=https://sales-crm-design-h4ck3d.vercel.app
```

Neskôr nahraď `https://dashboard.growmedica.sk`.

### Rollback

```
NEXT_PUBLIC_DASHBOARD_URL=https://growmedica-nexus.lovable.app/admin
```

## Checklist po bodoch

| Bod | Test na Vercel |
|---|---|
| 1 Auth | `/login` → ADMIN_EMAILS user → dashboard |
| 2 Health | `/api/health` JSON bez Vercel SSO |
| 3 Orders | `/orders` so Shopify tokenom |
| 4 Products | `/products` |
| 5 Blog | `/blog` (ak WP env) |
| 6 Embed | storefront `/dashboard` iframe |
| 7 CSP | Safari + Chrome, bez frame block |

## Docker (voliteľné)

```bash
docker compose up --build
```
