import { z } from 'zod'

const envSchema = z.object({
  AUTH_SECRET: z.string().min(16).optional(),
  ADMIN_EMAILS: z.string().default(''),
  ADMIN_PASSWORD: z.string().optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  ALLOWED_FRAME_ANCESTORS: z.string().optional(),
  COMMERCE_PROVIDER: z.enum(['shopify', 'woo']).default('shopify'),
  SHOPIFY_STORE_DOMAIN: z.string().optional(),
  SHOPIFY_ADMIN_ACCESS_TOKEN: z.string().optional(),
  SHOPIFY_API_VERSION: z.string().default('2025-01'),
  WOO_STORE_URL: z.string().optional(),
  WOO_CONSUMER_KEY: z.string().optional(),
  WOO_CONSUMER_SECRET: z.string().optional(),
  WORDPRESS_BASE_URL: z.string().optional(),
  WORDPRESS_APP_USER: z.string().optional(),
  WORDPRESS_APP_PASSWORD: z.string().optional(),
  MISTRAL_API_KEY: z.string().optional(),
  MISTRAL_MODEL: z.string().default('mistral-large-latest'),
})

export type AppEnv = z.infer<typeof envSchema>

export function getEnv(): AppEnv {
  const parsed = envSchema.safeParse(process.env)
  if (!parsed.success) {
    console.warn('Env validation warnings:', parsed.error.flatten().fieldErrors)
    return envSchema.parse({
      ...process.env,
      COMMERCE_PROVIDER: process.env.COMMERCE_PROVIDER || 'shopify',
    })
  }
  return parsed.data
}

export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  const allowed = getAdminEmails()
  if (allowed.length === 0) return false
  return allowed.includes(email.trim().toLowerCase())
}

export function isShopifyConfigured(): boolean {
  return Boolean(
    process.env.SHOPIFY_STORE_DOMAIN?.endsWith('.myshopify.com') &&
      process.env.SHOPIFY_ADMIN_ACCESS_TOKEN,
  )
}

export function isWooConfigured(): boolean {
  return Boolean(
    process.env.WOO_STORE_URL &&
      process.env.WOO_CONSUMER_KEY &&
      process.env.WOO_CONSUMER_SECRET,
  )
}

export function isWordPressConfigured(): boolean {
  return Boolean(
    process.env.WORDPRESS_BASE_URL &&
      process.env.WORDPRESS_APP_USER &&
      process.env.WORDPRESS_APP_PASSWORD,
  )
}

export function isMistralConfigured(): boolean {
  return Boolean(process.env.MISTRAL_API_KEY)
}

export function getCommerceProvider(): 'shopify' | 'woo' {
  return process.env.COMMERCE_PROVIDER === 'woo' ? 'woo' : 'shopify'
}
