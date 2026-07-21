# Testing — GrowMedica Sales CMS

## Suites

| Suite | Path | Purpose |
|---|---|---|
| UI smoke | `tests/e2e/01-ui-smoke.spec.ts` | Nav, pages load, language |
| Integrations | `tests/e2e/02-integrations.spec.ts` | `/integrations` health UI (no browser secrets) |
| AI features | `tests/e2e/03-ai-features.spec.ts` | AI UI + graceful errors |
| Connectors | `tests/unit/` / `npm run test:unit` | Woo/WP/Mistral connector unit tests |

> `/integrations` is **status-only** (reads `/api/health`). Do not expect localStorage secret forms — that pattern was removed.

## Run

```bash
npm install
npx playwright install   # first time
npm test                 # Playwright e2e
npm run test:unit
```

Useful:

```bash
npm run test:ui          # Playwright UI mode (if script exists)
npx playwright test tests/e2e/01-ui-smoke.spec.ts
```

Package manager for this repo is **npm** (not pnpm).

## CI

GitHub Actions runs type-check / tests on push (see `.github/workflows/`).  
Playwright: 1 worker in CI, screenshots/video on failure.

## Auth in e2e

Tests that hit protected pages need session or mock auth setup as configured in Playwright fixtures. Unauthenticated requests to `/api/commerce/*` should redirect / 401.

## Manual smoke (production)

1. https://sales-crm-design-h4ck3d.vercel.app/api/health
2. Login → `/products` pagination (50 items, next page)
3. `/orders` loads Woo data
4. Storefront `https://www.growmedica.cz/dashboard` iframe

## Common issues

| Issue | Fix |
|---|---|
| Port 3000 in use | `lsof -ti:3000 \| xargs kill -9` |
| Browsers missing | `npx playwright install` |
| Woo 401 in app | Keys truncated — use full 43-char `ck_`/`cs_` |
| Health `reachable: false` | Redeploy after env fix; check `WOO_STORE_URL` |
| Iframe = Vercel login | Disable Deployment Protection on Production |

## Resources

- [Playwright](https://playwright.dev)
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- [`docs/DEPLOY.md`](./docs/DEPLOY.md)
