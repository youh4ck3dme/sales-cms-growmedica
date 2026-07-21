import { test, expect } from '@playwright/test'
import { clearLocalStorage, loginAsAdmin, switchLanguage } from './helpers'

test.describe('UI Smoke Tests', () => {
  test.beforeEach(async ({ page }) => {
    await clearLocalStorage(page)
    await loginAsAdmin(page)
  })

  test('should load homepage branded GrowMedica', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('text=GrowMedica').first()).toBeVisible()
    await expect(page.locator('text=Dashboard').first()).toBeVisible()
  })

  test('should have working navigation sidebar', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: /Prístrojový panel|Dashboard/i }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Objednávky|Orders/i }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Produkty|Products/i }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Zákazníci|Customers/i }).first()).toBeVisible()
  })

  test('should load orders page', async ({ page }) => {
    await page.goto('/orders')
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 })
  })

  test('should load products page', async ({ page }) => {
    await page.goto('/products')
    await expect(page.locator('text=Produkty').first()).toBeVisible({ timeout: 10000 })
  })

  test('should load customers page', async ({ page }) => {
    await page.goto('/customers')
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 })
  })

  test('should load blog page', async ({ page }) => {
    await page.goto('/blog')
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 })
  })

  test('should load integrations status page', async ({ page }) => {
    await page.goto('/integrations')
    await expect(page.locator('text=Commerce').first()).toBeVisible({ timeout: 10000 })
    await expect(page.locator('text=WordPress').first()).toBeVisible()
    await expect(page.locator('text=Mistral').first()).toBeVisible()
  })

  test('should load settings page', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 })
  })

  test('should switch language to English when switcher exists', async ({ page }) => {
    await page.goto('/')
    await switchLanguage(page, 'en')
    await expect(page.getByRole('link', { name: /Orders|Objednávky/i }).first()).toBeVisible()
  })

  test('unauthenticated users redirect to login', async ({ page, context }) => {
    await context.clearCookies()
    await page.goto('/')
    await expect(page).toHaveURL(/\/login/)
  })
})
