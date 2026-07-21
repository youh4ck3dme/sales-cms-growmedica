import { NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { ShopifyAdminConnector } from '@/lib/api-connectors/shopify-admin'
import { isShopifyConfigured } from '@/lib/env'

/** Direct Shopify Admin BFF — prefer /api/commerce/* for UI. */
export async function POST(request: Request) {
  const { error } = await requireSession()
  if (error) return error

  if (!isShopifyConfigured()) {
    return NextResponse.json({ error: 'Shopify not configured' }, { status: 503 })
  }

  try {
    const body = await request.json()
    const shopify = new ShopifyAdminConnector()
    const action = body.action as string

    switch (action) {
      case 'orders':
        return NextResponse.json({ orders: await shopify.getOrders(body.params) })
      case 'customers':
        return NextResponse.json({ customers: await shopify.getCustomers(body.params) })
      case 'products':
        return NextResponse.json({ products: await shopify.getProducts(body.params) })
      case 'test':
        return NextResponse.json({ ok: await shopify.testConnection() })
      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Shopify error' },
      { status: 500 },
    )
  }
}
