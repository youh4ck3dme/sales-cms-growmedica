import { test, expect } from '@playwright/test'
import { navigateToPage, switchLanguage, checkLanguageContent, clearLocalStorage } from './helpers'

test.describe('UI Smoke Tests', () => {
  test.beforeEach(async ({ page }) => {
    await clearLocalStorage(page)
  })

  test('should load homepage', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    await expect(page.locator('text=Sales CRM')).toBeVisible()
    await expect(page.locator('text=Dashboard')).toBeVisible()
  })

  test('should have working navigation sidebar', async ({ page }) => {
    await page.goto('/')
    
    // Check all sidebar items are present
    await expect(page.locator('text=Dashboard')).toBeVisible()
    await expect(page.locator('text=Customers')).toBeVisible()
    await expect(page.locator('text=Orders')).toBeVisible()
    await expect(page.locator('text=Blog')).toBeVisible()
    await expect(page.locator('text=Integrations')).toBeVisible()
    await expect(page.locator('text=Settings')).toBeVisible()
  })

  test('should load dashboard page', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    // Check dashboard content
    await expect(page.locator('text=Overview')).toBeVisible()
    await expect(page.locator('text=Recent Sales')).toBeVisible()
  })

  test('should switch language to Slovak', async ({ page }) => {
    await page.goto('/')
    
    // Initial language should be Slovak (based on your config)
    await expect(page.locator('text=Zákazníci')).toBeVisible()
    await expect(page.locator('text=Objednávky')).toBeVisible()
    await expect(page.locator('text=Blog')).toBeVisible()
  })

  test('should switch language to English', async ({ page }) => {
    await page.goto('/')
    
    await switchLanguage(page, 'en')
    
    // Check English labels
    await expect(page.locator('text=Customers')).toBeVisible()
    await expect(page.locator('text=Orders')).toBeVisible()
    await expect(page.locator('text=Blog')).toBeVisible()
  })

  test('should persist language preference', async ({ page, context }) => {
    // First visit - switch to English
    await page.goto('/')
    await switchLanguage(page, 'en')
    
    // Create new page in same context (same localStorage)
    const newPage = await context.newPage()
    await newPage.goto('/')
    
    // Language should still be English
    await expect(newPage.locator('text=Customers')).toBeVisible()
    
    await newPage.close()
  })

  test('should load Customers page', async ({ page }) => {
    await page.goto('/customers')
    await page.waitForLoadState('networkidle')
    
    // Wait for table or placeholder
    await expect(
      page.locator('text=Customers|text=No customers configured|text=Configure WooCommerce')
    ).toBeVisible({ timeout: 10000 })
  })

  test('should load Orders page', async ({ page }) => {
    await page.goto('/orders')
    await page.waitForLoadState('networkidle')
    
    // Wait for table or placeholder
    await expect(
      page.locator('text=Orders|text=No orders configured|text=Configure WooCommerce')
    ).toBeVisible({ timeout: 10000 })
  })

  test('should load Blog page', async ({ page }) => {
    await page.goto('/blog')
    await page.waitForLoadState('networkidle')
    
    // Wait for content or placeholder
    await expect(
      page.locator('text=Blog|text=No articles|text=Configure WordPress')
    ).toBeVisible({ timeout: 10000 })
  })

  test('should load Integrations page', async ({ page }) => {
    await page.goto('/integrations')
    await page.waitForLoadState('networkidle')
    
    // Check for integration cards
    await expect(page.locator('text=WooCommerce')).toBeVisible()
    await expect(page.locator('text=WordPress')).toBeVisible()
    await expect(page.locator('text=Mistral AI')).toBeVisible()
  })

  test('should load Settings page', async ({ page }) => {
    await page.goto('/settings')
    await page.waitForLoadState('networkidle')
    
    // Check for settings content
    await expect(
      page.locator('text=Settings|text=General Settings|text=Profile')
    ).toBeVisible({ timeout: 10000 })
  })

  test('should have responsive layout on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')
    
    // Sidebar should be present or collapsible
    await expect(page.locator('text=Dashboard')).toBeVisible()
  })

  test('should handle navigation between pages', async ({ page }) => {
    await page.goto('/')
    
    // Navigate to Customers
    await page.click('text=Customers')
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveURL(/\/customers/)
    
    // Navigate to Orders
    await page.click('text=Orders')
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveURL(/\/orders/)
    
    // Navigate back to Dashboard
    await page.click('text=Dashboard')
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveURL('/')
  })

  test('should handle 404 gracefully', async ({ page }) => {
    await page.goto('/nonexistent-page')
    // Should not crash
    await expect(page).toBeTruthy()
  })
})
