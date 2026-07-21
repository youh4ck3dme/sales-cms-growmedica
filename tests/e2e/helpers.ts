import { Page, expect } from '@playwright/test'

export async function setupIntegrations(page: Page, configs: {
  woocommerce?: { url: string; key: string; secret: string }
  wordpress?: { url: string; username: string; password: string }
  mistral?: { apiKey: string }
}) {
  await page.goto('/integrations')
  await page.waitForLoadState('networkidle')

  if (configs.woocommerce) {
    // Fill WooCommerce config
    await page.fill('input[data-testid="woocommerce-url"]', configs.woocommerce.url)
    await page.fill('input[data-testid="woocommerce-key"]', configs.woocommerce.key)
    await page.fill('input[data-testid="woocommerce-secret"]', configs.woocommerce.secret)
    await page.click('button[data-testid="woocommerce-save"]')
    await expect(page.locator('text=WooCommerce configured')).toBeVisible({ timeout: 5000 })
  }

  if (configs.wordpress) {
    // Fill WordPress config
    await page.fill('input[data-testid="wordpress-url"]', configs.wordpress.url)
    await page.fill('input[data-testid="wordpress-username"]', configs.wordpress.username)
    await page.fill('input[data-testid="wordpress-password"]', configs.wordpress.password)
    await page.click('button[data-testid="wordpress-save"]')
    await expect(page.locator('text=WordPress configured')).toBeVisible({ timeout: 5000 })
  }

  if (configs.mistral) {
    // Fill Mistral config
    await page.fill('input[data-testid="mistral-key"]', configs.mistral.apiKey)
    await page.click('button[data-testid="mistral-save"]')
    await expect(page.locator('text=Mistral configured')).toBeVisible({ timeout: 5000 })
  }
}

export async function switchLanguage(page: Page, language: 'sk' | 'en') {
  await page.click('button[data-testid="language-switcher"]')
  await page.click(`button[data-testid="language-${language}"]`)
  await page.waitForTimeout(500)
}

export async function checkLanguageContent(page: Page, language: 'sk' | 'en') {
  const isSlowak = language === 'sk'
  
  // Check sidebar labels
  if (isSlowak) {
    await expect(page.locator('text=Zákazníci')).toBeVisible()
    await expect(page.locator('text=Objednávky')).toBeVisible()
    await expect(page.locator('text=Blog')).toBeVisible()
  } else {
    await expect(page.locator('text=Customers')).toBeVisible()
    await expect(page.locator('text=Orders')).toBeVisible()
    await expect(page.locator('text=Blog')).toBeVisible()
  }
}

export async function navigateToPage(page: Page, path: string, expectedText?: string) {
  await page.goto(path)
  await page.waitForLoadState('networkidle')
  
  if (expectedText) {
    await expect(page.locator(`text=${expectedText}`)).toBeVisible({ timeout: 10000 })
  }
}

export async function waitForTableLoad(page: Page) {
  // Wait for table to be visible and data to load
  await page.waitForSelector('table', { timeout: 10000 })
  await page.waitForLoadState('networkidle')
}

export async function mockApiResponse(page: Page, urlPattern: string, response: any, status = 200) {
  await page.route(urlPattern, async route => {
    await route.abort('failed')
    // In real tests, we'd mock successful responses
  })
}

export async function clearLocalStorage(page: Page) {
  await page.evaluate(() => {
    localStorage.clear()
  })
}

export async function getLocalStorageValue(page: Page, key: string) {
  return await page.evaluate((key) => localStorage.getItem(key), key)
}

export async function setLocalStorageValue(page: Page, key: string, value: string) {
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key, value })
}
