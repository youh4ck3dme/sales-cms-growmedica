# Status — production cutover (2026-07-21)

## Done

| Item | State |
|---|---|
| Sales CMS live on Vercel `sales-crm-design-h4ck3d` | ✅ |
| Shopify removed from Sales CMS (code + Vercel env) | ✅ |
| Auth.js login (`ADMIN_EMAILS` / `ADMIN_PASSWORD`) | ✅ |
| WooCommerce commerce (orders, products, customers, KPIs) | ✅ |
| Products UI: 50/page + WP-style pagination + search | ✅ |
| Liquid-glass UI polish (shell, cards, sidebar, topbar) | ✅ |
| Storefront iframe → Sales CMS | ✅ `NEXT_PUBLIC_DASHBOARD_URL` |
| Storefront catalog/cart → Woo REST + Store API | ✅ |
| Shopify Storefront env removed from storefront Vercel | ✅ |

## Live URLs

| What | URL |
|---|---|
| Sales CMS | https://sales-crm-design-h4ck3d.vercel.app |
| Health | https://sales-crm-design-h4ck3d.vercel.app/api/health |
| Products | https://sales-crm-design-h4ck3d.vercel.app/products |
| Storefront | https://www.growmedica.cz |
| Dashboard embed | https://www.growmedica.cz/dashboard |

## Woo / WP backends

| | |
|---|---|
| CMS base | `https://cms.growmedica.cz` (`WOO_STORE_URL` / `WORDPRESS_BASE_URL`) |
| Woo keys | Full `ck_`/`cs_` (length ≈ 43). Truncated keys → 401 |
| Product count (approx.) | ~496 publish · ~592 `status=any` |

## Open / limited

| Item | Note |
|---|---|
| WordPress Application Password | ✅ `WORDPRESS_APP_USER=info@growmedica.cz` + app password on Vercel → `wp.reachable: true` |
| Custom domain | Planned: `dashboard.growmedica.sk` |
| Vercel Deployment Protection | Must stay **off** for Production or iframe shows Vercel login |
| Legacy Nexus | Rollback: `NEXT_PUBLIC_DASHBOARD_URL=https://growmedica-nexus.lovable.app/admin` |

## Smoke checklist

1. `/api/health` → `ok: true`, `commerce.reachable: true`
2. `/login` → dashboard
3. `/products` → 50 items, pager shows total, next page works
4. `/orders` → Woo data
5. Storefront `/dashboard` iframe loads Sales CMS
6. Storefront product page (e.g. `/produkty/balicek-senior-pohyb`) returns live Woo title/price
