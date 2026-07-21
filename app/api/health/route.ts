import { NextResponse } from 'next/server'
import {
  isMistralConfigured,
  isWooConfigured,
  isWordPressBaseConfigured,
  isWordPressConfigured,
} from '@/lib/env'
import { isCommerceConfigured, testCommerceConnection } from '@/lib/commerce'
import { wordpressFromEnv } from '@/lib/wordpress-server'

export async function GET() {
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
      provider: 'woo',
      configured: isWooConfigured(),
      reachable: commerceOk,
    },
    woo: isWooConfigured(),
    wp: {
      configured: isWordPressConfigured(),
      baseConfigured: isWordPressBaseConfigured(),
      reachable: wpOk,
    },
    mistral: isMistralConfigured(),
    timestamp: new Date().toISOString(),
  })
}
