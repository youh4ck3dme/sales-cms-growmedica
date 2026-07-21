# Deploy — GrowMedica Sales CMS

## Aktívny Vercel projekt

| | |
|---|---|
| **Project** | `sales-crm-design-h4ck3d` (team `h4ck3d`) |
| **URL** | https://sales-crm-design-h4ck3d.vercel.app |
| **Git** | `youh4ck3dme/sales-cms-growmedica` |
| **Branch (foundation)** | `migration/sales-cms-foundation` |
| **Root** | repo root (nie monorepo subfolder) |

Neskôr custom domain: `dashboard.growmedica.sk`.

## Env (Vercel)

Z [`.env.example`](../.env.example). Minimálne:

| Key | Notes |
|---|---|
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `ADMIN_EMAILS` | comma-separated |
| `ADMIN_PASSWORD` | shared password for listed emails |
| `WOO_STORE_URL` | e.g. `https://cms.growmedica.cz` |
| `WOO_CONSUMER_KEY` / `WOO_CONSUMER_SECRET` | full keys (~43 chars) |
| `WORDPRESS_BASE_URL` | usually same host as Woo |
| `WORDPRESS_APP_USER` / `WORDPRESS_APP_PASSWORD` | needed for blog writes |
| `MISTRAL_API_KEY` / `MISTRAL_MODEL` | AI features |
| `NEXT_PUBLIC_SITE_URL` | this deployment URL |
| `ALLOWED_FRAME_ANCESTORS` | storefront origins for iframe |

Sensitive keys → Vercel type **sensitive** (production + preview).

**Do not set** any `SHOPIFY_*` on this project.

## Deploy commands

```bash
# from sales-cms repo root
vercel link --yes --project sales-crm-design-h4ck3d --scope h4ck3d
vercel deploy --prod --yes --scope h4ck3d
```

Alebo push na `migration/sales-cms-foundation` (ak je Git integration zapnutá).

## Iteratívny flow

1. Lokálne: `npm run dev` → otestuj
2. `git push origin HEAD:migration/sales-cms-foundation`
3. Vercel redeploy (alebo CLI vyššie)
4. Smoke: https://sales-crm-design-h4ck3d.vercel.app/api/health  
   Ak Vercel Login = vypni **Deployment Protection / Authentication** pre Production

Expected health (happy path):

```json
{
  "ok": true,
  "auth": true,
  "commerce": { "provider": "woo", "configured": true, "reachable": true },
  "woo": true,
  "wp": { "configured": false, "reachable": false },
  "mistral": true
}
```

`wp.configured: false` = chýba Application Password (blog write).

## Docker (optional)

```bash
docker compose up --build
```

See `Dockerfile` + `docker-compose.yml`.

## Storefront cutover

Storefront Vercel project: **`growmedica-wordpress-dashboard`** (domain `www.growmedica.cz`).

```
NEXT_PUBLIC_DASHBOARD_URL=https://sales-crm-design-h4ck3d.vercel.app
CMS_PROVIDER=wordpress
WORDPRESS_BASE_URL=https://cms.growmedica.cz
WOO_CONSUMER_KEY=…
WOO_CONSUMER_SECRET=…
WORDPRESS_REVALIDATION_SECRET=…
```

Deploy storefront from **repo root** (Vercel Root Directory = `storefront`).

### Rollback dashboard iframe

```
NEXT_PUBLIC_DASHBOARD_URL=https://growmedica-nexus.lovable.app/admin
```

## Checklist

| Bod | Test |
|---|---|
| 1 Auth | `/login` |
| 2 Health | `/api/health` → `commerce.reachable: true` |
| 3 Orders | `/orders` |
| 4 Products | `/products` — 50/page, pager, total count |
| 5 Blog | `/blog` (requires WP app password) |
| 6 Embed | storefront `/dashboard` iframe |
| 7 Storefront catalog | live product page from Woo |

Viac: [`STATUS.md`](./STATUS.md) · [`ARCHITECTURE.md`](./ARCHITECTURE.md).
