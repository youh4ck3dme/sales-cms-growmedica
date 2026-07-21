import { defineConfig, devices } from '@playwright/test'

const testEnv = {
  AUTH_SECRET: 'test-auth-secret-32chars-minimum!!',
  ADMIN_EMAILS: 'admin@growmedica.test',
  ADMIN_PASSWORD: 'test-password-123456',
  COMMERCE_PROVIDER: 'shopify',
  NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI
    ? [['github'], ['list']]
    : [
        ['html', { outputFolder: 'playwright-report' }],
        ['list'],
      ],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    navigationTimeout: 30000,
    actionTimeout: 10000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
    env: {
      ...process.env,
      ...testEnv,
    },
  },
})
