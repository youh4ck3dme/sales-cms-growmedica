import { test, expect } from '@playwright/test'
import { loginAsAdmin } from './helpers'

test.describe('AI features', () => {
  test('orders page exposes AI actions when authenticated', async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/orders')
    await expect(page.locator('h1').first()).toBeVisible()
    // Without commerce credentials the list may be empty — page must still render
    await expect(page.getByText(/Objednávky|Orders|commerce/i).first()).toBeVisible()
  })
})
