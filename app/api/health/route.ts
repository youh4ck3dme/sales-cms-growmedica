import { NextResponse } from 'next/server'
import {
  getCommerceProvider,
  isMistralConfigured,
  isShopifyConfigured,
  isWooConfigured,
  isWordPressConfigured,
} from '@/lib/env'
import { isCommerceConfigured, testCommerceConnection } from '@/lib/commerce'
import { wordpressFromEnv } from '@/lib/wordpress-server'

export async function GET() {
  const provider = getCommerceProvider()
  let commerceOk = false
  try {
    commerceOk = isCommerceConfigured() ? await testCommerceConnection() : false
  } catch {
    commerceOk = false
  }

  let wpOk = false
  try {
    const wp = wordpressFromEnv()
    wpOk = wp ? await wp.testConnection() : false
  } catch {
    wpOk = false
  }

  return NextResponse.json({
    ok: true,
    auth: Boolean(process.env.AUTH_SECRET && process.env.ADMIN_EMAILS),
    commerce: {
      provider,
      configured: provider === 'shopify' ? isShopifyConfigured() : isWooConfigured(),
      reachable: commerceOk,
    },
    shopify: isShopifyConfigured(),
    woo: isWooConfigured(),
    wp: { configured: isWordPressConfigured(), reachable: wpOk },
    mistral: isMistralConfigured(),
    timestamp: new Date().toISOString(),
  })
}
