import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './helpers'

test.describe('Integrations status', () => {
  test('shows server-side integration cards without secret forms', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/integrations')
    await expect(page.locator('text=Secrets sa nastavujú len cez env').first()).toBeVisible()
    await expect(page.locator('input[type="password"]')).toHaveCount(0)
  })
})
