# Fáza D — WooCommerce cutover

Keď storefront prejde na `CMS_PROVIDER=wordpress` a Woo beží na `cms.growmedica.sk`:

1. Nastav na Sales CMS (Vercel Production):
   ```
   COMMERCE_PROVIDER=woo
   WOO_STORE_URL=https://cms.growmedica.sk
   WOO_CONSUMER_KEY=...
   WOO_CONSUMER_SECRET=...
   ```
2. Over `/api/health` → `commerce.provider === "woo"` a `reachable: true`.
3. Odstráň / rotuj `SHOPIFY_ADMIN_ACCESS_TOKEN` (už nie je potrebný pre admin).
4. Smoke: Orders, Customers, Products, KPI dashboard.

Kód už podporuje switch cez [`lib/commerce.ts`](../lib/commerce.ts) — žiadny ďalší feature branch.
