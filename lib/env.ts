import { z } from 'zod'

const envSchema = z.object({
  AUTH_SECRET: z.string().min(16).optional(),
  ADMIN_EMAILS: z.string().default(''),
  ADMIN_PASSWORD: z.string().optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  ALLOWED_FRAME_ANCESTORS: z.string().optional(),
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
    return envSchema.parse(process.env)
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

export function isWooConfigured(): boolean {
  return Boolean(
    process.env.WOO_STORE_URL &&
      process.env.WOO_CONSUMER_KEY &&
      process.env.WOO_CONSUMER_SECRET,
  )
}

/** WordPress Application Password (spaces optional — WP accepts both). */
export function getWordPressAppPassword(): string {
  return (process.env.WORDPRESS_APP_PASSWORD || '').replace(/\s+/g, '').trim()
}

export function getWordPressAppUser(): string {
  return (process.env.WORDPRESS_APP_USER || '').trim()
}

export function getWordPressBaseUrl(): string {
  return (process.env.WORDPRESS_BASE_URL || '').trim().replace(/\/$/, '')
}

export function isWordPressConfigured(): boolean {
  return Boolean(
    getWordPressBaseUrl() && getWordPressAppUser() && getWordPressAppPassword(),
  )
}

/** Site URL only — enough for public published posts (read-only). */
export function isWordPressBaseConfigured(): boolean {
  return Boolean(getWordPressBaseUrl())
}

export function isMistralConfigured(): boolean {
  return Boolean(process.env.MISTRAL_API_KEY)
}
