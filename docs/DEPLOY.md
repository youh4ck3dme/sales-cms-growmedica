# Deploy — GrowMedica Sales CMS

## Vercel

1. Create project **`growmedica-sales-cms`** (team `h4ck3d`), root = repo root.
2. Framework: Next.js. Install: `pnpm install`. Build: `pnpm build`.
3. Set Production env from [`.env.example`](../.env.example):
   - `AUTH_SECRET`, `ADMIN_EMAILS`, `ADMIN_PASSWORD`
   - `COMMERCE_PROVIDER=shopify`
   - `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_ADMIN_ACCESS_TOKEN`, `SHOPIFY_API_VERSION`
   - `MISTRAL_API_KEY` (optional)
   - `WORDPRESS_*` (optional until blog)
   - `NEXT_PUBLIC_SITE_URL=https://dashboard.growmedica.sk`
   - `ALLOWED_FRAME_ANCESTORS=https://growmedica.sk https://*.growmedica.sk https://growmedicanextjs.vercel.app http://localhost:5555 http://127.0.0.1:5555`
4. Attach custom domain **`dashboard.growmedica.sk`**.
5. Smoke: `curl -s https://dashboard.growmedica.sk/api/health`

## Storefront cutover

In Vercel project **`growmedicanextjs`**:

```
NEXT_PUBLIC_DASHBOARD_URL=https://dashboard.growmedica.sk
```

Redeploy storefront. Verify `https://growmedica.sk/dashboard` iframe + Safari.

### Rollback

```
NEXT_PUBLIC_DASHBOARD_URL=https://growmedica-nexus.lovable.app/admin
```

Keep Nexus live ~2 weeks.

## Docker

```bash
docker compose up --build
```

Requires `.env.local` with production secrets.

## CI

GitHub Actions [`.github/workflows/ci.yml`](../.github/workflows/ci.yml): type-check → build → Playwright.
