# Deploy — GrowMedica Sales CMS

## Aktívny Vercel projekt

| | |
|---|---|
| **Project** | `sales-crm-design-h4ck3d` (team `h4ck3d`) |
| **URL** | https://sales-crm-design-h4ck3d.vercel.app |
| **Git** | `youh4ck3dme/sales-cms-growmedica` |
| **Branch (foundation)** | `migration/sales-cms-foundation` |

Neskôr custom domain: `dashboard.growmedica.sk`.

## Env (Vercel)

Z [`.env.example`](../.env.example) — WooCommerce + WordPress + Auth + Mistral.

## Iteratívny flow (test → push)

1. Lokálne: `npm run dev` → otestuj bod
2. `git push origin HEAD:migration/sales-cms-foundation`
3. Vercel redeploy
4. Smoke: https://sales-crm-design-h4ck3d.vercel.app/api/health  
   (ak Vercel Login = vypni Deployment Protection)

## Storefront cutover

```
NEXT_PUBLIC_DASHBOARD_URL=https://sales-crm-design-h4ck3d.vercel.app
```

### Rollback

```
NEXT_PUBLIC_DASHBOARD_URL=https://growmedica-nexus.lovable.app/admin
```

## Checklist

| Bod | Test |
|---|---|
| 1 Auth | `/login` |
| 2 Health | `/api/health` JSON |
| 3 Orders | `/orders` (Woo) |
| 4 Products | `/products` |
| 5 Blog | `/blog` (WP app password) |
| 6 Embed | storefront `/dashboard` |
