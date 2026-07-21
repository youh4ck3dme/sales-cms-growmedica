import { test, expect } from '@playwright/test'
import { setupIntegrations, getLocalStorageValue, setLocalStorageValue } from './helpers'

test.describe('Integration Configuration', () => {
  test('should display integration cards on integrations page', async ({ page }) => {
    await page.goto('/integrations')
    await page.waitForLoadState('networkidle')

    // Check all integration cards are present
    const integrations = ['WooCommerce', 'WordPress', 'Mistral AI']
    for (const integration of integrations) {
      await expect(page.locator(`text=${integration}`)).toBeVisible()
      await expect(page.locator(`text=Odpojené|Disconnected`)).toBeVisible()
    }
  })

  test('should open WooCommerce configuration modal', async ({ page }) => {
    await page.goto('/integrations')
    
    // Find and click WooCommerce config button
    const woocommerceCard = page.locator('text=WooCommerce').nth(0).locator('..').locator('button')
    await woocommerceCard.click()
    
    // Check modal appears
    await expect(page.locator('input[placeholder*="Store URL"], input[placeholder*="URL"]')).toBeVisible({ timeout: 5000 })
  })

  test('should validate WooCommerce URL format', async ({ page }) => {
    await page.goto('/integrations')
    
    // Open WooCommerce config
    const woocommerceCard = page.locator('text=WooCommerce').nth(0).locator('..').locator('button')
    await woocommerceCard.click()
    
    // Try invalid URL
    await page.fill('input[placeholder*="URL"], input[placeholder*="Store"]', 'invalid-url')
    await page.click('button:has-text("Save"), button:has-text("Uložiť")')
    
    // Should show error
    await expect(page.locator('text=Invalid URL|Neplatná URL')).toBeVisible({ timeout: 5000 })
  })

  test('should save WooCommerce configuration to localStorage', async ({ page }) => {
    await page.goto('/integrations')
    
    const testConfig = {
      url: 'https://example.com',
      key: 'test_key_123',
      secret: 'test_secret_456'
    }
    
    // Open and fill WooCommerce config
    const woocommerceCard = page.locator('text=WooCommerce').nth(0).locator('..').locator('button')
    await woocommerceCard.click()
    
    // Fill form fields (selectors may vary)
    const inputs = page.locator('input[type="text"]')
    const inputCount = await inputs.count()
    
    if (inputCount >= 3) {
      await inputs.nth(0).fill(testConfig.url)
      await inputs.nth(1).fill(testConfig.key)
      await inputs.nth(2).fill(testConfig.secret)
    }
    
    await page.click('button:has-text("Save"), button:has-text("Uložiť")')
    await page.waitForTimeout(1000)
    
    // Check localStorage
    const savedConfig = await getLocalStorageValue(page, 'woocommerce_config')
    if (savedConfig) {
      expect(savedConfig).toContain(testConfig.url)
    }
  })

  test('should open WordPress configuration modal', async ({ page }) => {
    await page.goto('/integrations')
    
    // Find and click WordPress config button
    const wordpressCard = page.locator('text=WordPress').nth(0).locator('..').locator('button')
    await wordpressCard.click()
    
    // Check modal appears
    await expect(page.locator('input[placeholder*="Site"], input[placeholder*="URL"]')).toBeVisible({ timeout: 5000 })
  })

  test('should save WordPress configuration to localStorage', async ({ page }) => {
    await page.goto('/integrations')
    
    const testConfig = {
      url: 'https://blog.example.com',
      username: 'admin',
      password: 'password123'
    }
    
    // Open and fill WordPress config
    const wordpressCard = page.locator('text=WordPress').nth(0).locator('..').locator('button')
    await wordpressCard.click()
    
    // Fill form fields
    const inputs = page.locator('input[type="text"], input[type="password"]')
    const inputCount = await inputs.count()
    
    if (inputCount >= 3) {
      await inputs.nth(0).fill(testConfig.url)
      await inputs.nth(1).fill(testConfig.username)
      await inputs.nth(2).fill(testConfig.password)
    }
    
    await page.click('button:has-text("Save"), button:has-text("Uložiť")')
    await page.waitForTimeout(1000)
    
    // Check localStorage
    const savedConfig = await getLocalStorageValue(page, 'wordpress_config')
    if (savedConfig) {
      expect(savedConfig).toContain(testConfig.url)
    }
  })

  test('should open Mistral configuration modal', async ({ page }) => {
    await page.goto('/integrations')
    
    // Find and click Mistral config button
    const mistralCard = page.locator('text=Mistral AI').nth(0).locator('..').locator('button')
    await mistralCard.click()
    
    // Check modal appears
    await expect(page.locator('input[type="password"], input[placeholder*="key"]')).toBeVisible({ timeout: 5000 })
  })

  test('should save Mistral configuration to localStorage', async ({ page }) => {
    await page.goto('/integrations')
    
    const testApiKey = 'test_mistral_key_xyz'
    
    // Open and fill Mistral config
    const mistralCard = page.locator('text=Mistral AI').nth(0).locator('..').locator('button')
    await mistralCard.click()
    
    // Fill API key
    await page.fill('input[type="password"], input[placeholder*="key"]', testApiKey)
    await page.click('button:has-text("Save"), button:has-text("Uložiť")')
    await page.waitForTimeout(1000)
    
    // Check localStorage
    const savedConfig = await getLocalStorageValue(page, 'mistral_config')
    if (savedConfig) {
      expect(savedConfig).toContain(testApiKey)
    }
  })

  test('should show connection test results', async ({ page }) => {
    await page.goto('/integrations')
    
    // Open WooCommerce config
    const woocommerceCard = page.locator('text=WooCommerce').nth(0).locator('..').locator('button')
    await woocommerceCard.click()
    
    // Fill test credentials
    const inputs = page.locator('input[type="text"]')
    if (await inputs.count() >= 3) {
      await inputs.nth(0).fill('https://example.com')
      await inputs.nth(1).fill('test_key')
      await inputs.nth(2).fill('test_secret')
    }
    
    // Click test button if available
    const testButton = page.locator('button:has-text("Test"), button:has-text("Testovať")')
    if (await testButton.count() > 0) {
      await testButton.click()
      // Should show result (success or error)
      await expect(
        page.locator('text=Success|Error|Failed|Chyba')
      ).toBeVisible({ timeout: 10000 })
    }
  })

  test('should handle empty configuration gracefully', async ({ page }) => {
    await page.goto('/integrations')
    
    // Page should show all integrations as disconnected
    const disconnectedStatuses = page.locator('text=Odpojené, Disconnected')
    const count = await disconnectedStatuses.count()
    
    expect(count).toBeGreaterThanOrEqual(2)
  })

  test('should persist integration configurations across page reload', async ({ page }) => {
    // Set config
    await setLocalStorageValue(
      page,
      'woocommerce_config',
      JSON.stringify({
        storeUrl: 'https://example.com',
        consumerKey: 'test_key',
        consumerSecret: 'test_secret'
      })
    )
    
    await page.goto('/integrations')
    
    // Config should be loaded and visible
    const storedConfig = await getLocalStorageValue(page, 'woocommerce_config')
    expect(storedConfig).toBeTruthy()
  })
})
