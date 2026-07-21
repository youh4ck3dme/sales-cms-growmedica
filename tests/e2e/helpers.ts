import { Page, expect } from '@playwright/test'

export const TEST_ADMIN = {
  email: 'admin@growmedica.test',
  password: 'test-password-123456',
}

export async function loginAsAdmin(page: Page) {
  await page.goto('/login')
  await page.fill('#email', TEST_ADMIN.email)
  await page.fill('#password', TEST_ADMIN.password)
  await page.click('button[type="submit"]')
  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 15000 })
}

export async function switchLanguage(page: Page, language: 'sk' | 'en') {
  const switcher = page.locator('[data-testid="language-switcher"]')
  if (await switcher.count()) {
    await switcher.click()
    await page.click(`[data-testid="language-${language}"]`)
    await page.waitForTimeout(300)
  }
}

export async function navigateToPage(page: Page, path: string, expectedText?: string) {
  await page.goto(path)
  await page.waitForLoadState('networkidle')
  if (expectedText) {
    await expect(page.locator(`text=${expectedText}`).first()).toBeVisible({ timeout: 10000 })
  }
}

export async function clearLocalStorage(page: Page) {
  await page.goto('/login')
  await page.evaluate(() => localStorage.clear())
}
