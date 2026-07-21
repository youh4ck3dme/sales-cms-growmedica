import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { action, endpoint, method = 'GET', data, storeUrl, consumerKey, consumerSecret } =
      await request.json()

    if (!storeUrl || !consumerKey || !consumerSecret) {
      return NextResponse.json(
        { error: 'WooCommerce credentials missing' },
        { status: 400 },
      )
    }

    const url = `${storeUrl}/wp-json/wc/v3${endpoint}`
    const credentials = `${consumerKey}:${consumerSecret}`
    const authHeader = 'Basic ' + Buffer.from(credentials).toString('base64')

    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
    }

    if (data && (method === 'POST' || method === 'PUT')) {
      options.body = JSON.stringify(data)
    }

    const response = await fetch(url, options)

    if (!response.ok) {
      const error = await response.json()
      return NextResponse.json(
        { error: error.message || 'WooCommerce API error' },
        { status: response.status },
      )
    }

    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error('WooCommerce API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
