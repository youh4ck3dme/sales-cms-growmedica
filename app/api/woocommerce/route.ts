import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { getCommerceProvider, isWooConfigured } from '@/lib/env'
import { rateLimit } from '@/lib/rate-limit'

/** Legacy Woo BFF — credentials from env only. Prefer /api/commerce/* */
export async function POST(request: NextRequest) {
  const { session, error } = await requireSession()
  if (error) return error

  const limited = rateLimit(`woo:${session!.user!.email}`, 60)
  if (!limited.ok) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  if (!isWooConfigured()) {
    return NextResponse.json({ error: 'WooCommerce not configured' }, { status: 503 })
  }

  try {
    const { endpoint, method = 'GET', data } = await request.json()
    if (!endpoint) {
      return NextResponse.json({ error: 'endpoint required' }, { status: 400 })
    }

    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
    const url = `${process.env.WOO_STORE_URL}/wp-json/wc/v3${path}`
    const auth =
      'Basic ' +
      Buffer.from(
        `${process.env.WOO_CONSUMER_KEY}:${process.env.WOO_CONSUMER_SECRET}`,
      ).toString('base64')

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: auth },
      body: data && method !== 'GET' ? JSON.stringify(data) : undefined,
    })

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}))
      return NextResponse.json(
        { error: (errBody as { message?: string }).message || 'WooCommerce API error' },
        { status: res.status },
      )
    }

    const result = await res.json()
    return NextResponse.json({ result, provider: getCommerceProvider() })
  } catch (err) {
    console.error('WooCommerce API error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
