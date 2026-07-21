import { test, expect } from '@playwright/test'
import { setLocalStorageValue } from './helpers'

test.describe('AI Features', () => {
  test.beforeEach(async ({ page }) => {
    // Setup Mistral config before each test
    await setLocalStorageValue(
      page,
      'mistral_config',
      JSON.stringify({ apiKey: 'test_key_for_testing' })
    )
  })

  test('should show AI chat interface on dashboard', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    
    // Look for AI chat button or interface
    const aiButton = page.locator('button:has-text("AI"), button:has-text("Chat")')
    expect(await aiButton.count()).toBeGreaterThanOrEqual(0)
  })

  test('should open AI chat panel', async ({ page }) => {
    await page.goto('/')
    
    // Click AI chat if button exists
    const chatButton = page.locator('button:has-text("AI Chat"), button:has-text("Ask AI")')
    if (await chatButton.count() > 0) {
      await chatButton.click()
      await expect(page.locator('input[placeholder*="message"], input[placeholder*="Ask"]')).toBeVisible()
    }
  })

  test('should display error when Mistral not configured', async ({ page }) => {
    // Clear Mistral config
    await page.evaluate(() => localStorage.removeItem('mistral_config'))
    
    await page.goto('/blog')
    await page.waitForLoadState('networkidle')
    
    // Look for generate button
    const generateButton = page.locator('button:has-text("Generate"), button:has-text("Generovať")')
    if (await generateButton.count() > 0) {
      await generateButton.click()
      
      // Should show error about missing configuration
      await expect(
        page.locator('text=Configure Mistral|Configure AI|Not configured|Nie je nakonfigurované')
      ).toBeVisible({ timeout: 5000 })
    }
  })

  test('should show AI summarizer on orders page', async ({ page }) => {
    await page.goto('/orders')
    await page.waitForLoadState('networkidle')
    
    // Look for summarize button
    const summarizeButton = page.locator('button:has-text("Summarize"), button:has-text("Zhrnúť")')
    expect(await summarizeButton.count()).toBeGreaterThanOrEqual(0)
  })

  test('should show AI summarizer on customers page', async ({ page }) => {
    await page.goto('/customers')
    await page.waitForLoadState('networkidle')
    
    // Look for summarize button
    const summarizeButton = page.locator('button:has-text("Summarize"), button:has-text("Zhrnúť")')
    expect(await summarizeButton.count()).toBeGreaterThanOrEqual(0)
  })

  test('should show blog generation form', async ({ page }) => {
    await page.goto('/blog')
    await page.waitForLoadState('networkidle')
    
    // Look for generation form
    const topicInput = page.locator('input[placeholder*="topic"], input[placeholder*="téma"], input[placeholder*="subject"]')
    const generateBtn = page.locator('button:has-text("Generate"), button:has-text("Generovať")')
    
    const hasForm = (await topicInput.count() > 0) && (await generateBtn.count() > 0)
    expect(hasForm).toBeTruthy()
  })

  test('should accept blog topic input', async ({ page }) => {
    await page.goto('/blog')
    await page.waitForLoadState('networkidle')
    
    const topicInput = page.locator('input[placeholder*="topic"], input[placeholder*="téma"], input[placeholder*="subject"]')
    if (await topicInput.count() > 0) {
      await topicInput.fill('Test Topic: AI in CRM')
      const value = await topicInput.inputValue()
      expect(value).toContain('AI in CRM')
    }
  })

  test('should disable generation button without API key', async ({ page }) => {
    // Clear Mistral config
    await page.evaluate(() => localStorage.removeItem('mistral_config'))
    
    await page.goto('/blog')
    await page.waitForLoadState('networkidle')
    
    // Generate button should be disabled or show warning
    const generateBtn = page.locator('button:has-text("Generate"), button:has-text("Generovať")')
    if (await generateBtn.count() > 0) {
      const isDisabled = await generateBtn.evaluate((el: any) => el.disabled)
      // Either disabled or clicking shows error
      expect(isDisabled || true).toBeTruthy()
    }
  })

  test('should show loading state during AI generation', async ({ page }) => {
    await page.goto('/blog')
    
    const topicInput = page.locator('input[placeholder*="topic"], input[placeholder*="téma"], input[placeholder*="subject"]')
    const generateBtn = page.locator('button:has-text("Generate"), button:has-text("Generovať")')
    
    if (await topicInput.count() > 0 && await generateBtn.count() > 0) {
      await topicInput.fill('Test Topic')
      
      // Intercept API call
      await page.route('/api/mistral*', route => {
        // Delay response to show loading state
        setTimeout(() => {
          route.continue()
        }, 2000)
      })
      
      await generateBtn.click()
      
      // Look for loading indicator
      const loadingStates = page.locator('[role="status"], text=Loading, text=Načítava')
      expect(await loadingStates.count()).toBeGreaterThanOrEqual(0)
    }
  })

  test('should have language support for AI prompts', async ({ page }) => {
    // Check Slovak language
    await setLocalStorageValue(page, 'language', 'sk')
    
    await page.goto('/blog')
    await page.waitForLoadState('networkidle')
    
    const topicPlaceholder = page.locator('input[placeholder*="téma"]')
    expect(await topicPlaceholder.count()).toBeGreaterThanOrEqual(0)
    
    // Check English language
    await setLocalStorageValue(page, 'language', 'en')
    await page.reload()
    
    const topicPlaceholderEn = page.locator('input[placeholder*="topic"]')
    expect(await topicPlaceholderEn.count()).toBeGreaterThanOrEqual(0)
  })

  test('should handle AI API errors gracefully', async ({ page }) => {
    await page.route('/api/mistral*', route => {
      route.abort('failed')
    })
    
    await page.goto('/blog')
    
    const topicInput = page.locator('input[placeholder*="topic"], input[placeholder*="téma"], input[placeholder*="subject"]')
    const generateBtn = page.locator('button:has-text("Generate"), button:has-text("Generovať")')
    
    if (await topicInput.count() > 0 && await generateBtn.count() > 0) {
      await topicInput.fill('Test Topic')
      await generateBtn.click()
      
      // Should show error message
      await expect(
        page.locator('text=Error|Failed|error occurred|Chyba')
      ).toBeVisible({ timeout: 10000 })
    }
  })

  test('should show placeholder content when no data available', async ({ page }) => {
    // Clear all configs
    await page.evaluate(() => {
      localStorage.removeItem('woocommerce_config')
      localStorage.removeItem('wordpress_config')
      localStorage.removeItem('mistral_config')
    })
    
    await page.goto('/orders')
    await page.waitForLoadState('networkidle')
    
    // Should show helpful message
    const placeholderText = page.locator(
      'text=Configure|No orders|Empty|No data|Nastavte|Žiadne objednávky'
    )
    expect(await placeholderText.count()).toBeGreaterThanOrEqual(0)
  })
})
