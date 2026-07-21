import {
  ShopifyAdminConnector,
  type CommerceCustomer,
  type CommerceOrder,
  type CommerceProduct,
} from '@/lib/api-connectors/shopify-admin'
import { WooCommerceConnector } from '@/lib/api-connectors/woocommerce'
import { getCommerceProvider, isShopifyConfigured, isWooConfigured } from '@/lib/env'

export type { CommerceCustomer, CommerceOrder, CommerceProduct }

function wooFromEnv() {
  const storeUrl = process.env.WOO_STORE_URL
  const consumerKey = process.env.WOO_CONSUMER_KEY
  const consumerSecret = process.env.WOO_CONSUMER_SECRET
  if (!storeUrl || !consumerKey || !consumerSecret) return null
  return new WooCommerceConnector({ storeUrl, consumerKey, consumerSecret })
}

function mapWooOrder(order: any): CommerceOrder {
  return {
    id: order.id,
    order_number: order.number || order.id,
    status: order.status,
    date_created: order.date_created,
    total: String(order.total ?? '0'),
    currency: order.currency,
    billing: {
      first_name: order.billing?.first_name || '',
      last_name: order.billing?.last_name || '',
      email: order.billing?.email,
    },
    line_items: (order.line_items || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      total: String(item.total ?? '0'),
    })),
    raw: order,
  }
}

function mapWooCustomer(c: any): CommerceCustomer {
  return {
    id: c.id,
    first_name: c.first_name || '',
    last_name: c.last_name || '',
    email: c.email || '',
    phone: c.billing?.phone || '',
    billing: {
      city: c.billing?.city || '',
      country: c.billing?.country || '',
    },
    date_created: c.date_created,
  }
}

function mapWooProduct(p: any): CommerceProduct {
  return {
    id: p.id,
    title: p.name,
    status: p.status,
    product_type: p.type,
    variants: [
      {
        id: p.id,
        title: p.name,
        price: String(p.price ?? '0'),
        sku: p.sku,
        inventory_quantity: p.stock_quantity ?? undefined,
      },
    ],
    image: p.images?.[0]?.src || null,
    updated_at: p.date_modified,
  }
}

async function updateWooProduct(id: number, data: Record<string, any>) {
  const storeUrl = process.env.WOO_STORE_URL!
  const key = process.env.WOO_CONSUMER_KEY!
  const secret = process.env.WOO_CONSUMER_SECRET!
  const auth = Buffer.from(`${key}:${secret}`).toString('base64')
  const res = await fetch(`${storeUrl}/wp-json/wc/v3/products/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    throw new Error(`Woo product update failed: ${res.status}`)
  }
  return res.json()
}

export function isCommerceConfigured(): boolean {
  const provider = getCommerceProvider()
  return provider === 'shopify' ? isShopifyConfigured() : isWooConfigured()
}

export async function listOrders(params?: Record<string, string | number>): Promise<CommerceOrder[]> {
  const provider = getCommerceProvider()
  if (provider === 'shopify') {
    const shopify = new ShopifyAdminConnector()
    if (!shopify.isConfigured()) throw new Error('Shopify Admin not configured')
    return shopify.getOrders(params)
  }
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  const data = await woo.getOrders(params as Record<string, any>)
  return (data || []).map(mapWooOrder)
}

export async function getOrder(id: string | number): Promise<CommerceOrder> {
  const provider = getCommerceProvider()
  if (provider === 'shopify') {
    return new ShopifyAdminConnector().getOrder(id)
  }
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  return mapWooOrder(await woo.getOrder(Number(id)))
}

export async function updateOrderStatus(
  id: string | number,
  status: string,
): Promise<CommerceOrder> {
  const provider = getCommerceProvider()
  if (provider === 'shopify') {
    return new ShopifyAdminConnector().updateOrder(id, { note: `Status update: ${status}` })
  }
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  return mapWooOrder(await woo.updateOrder(Number(id), { status }))
}

export async function listCustomers(
  params?: Record<string, string | number>,
): Promise<CommerceCustomer[]> {
  const provider = getCommerceProvider()
  if (provider === 'shopify') {
    const shopify = new ShopifyAdminConnector()
    if (!shopify.isConfigured()) throw new Error('Shopify Admin not configured')
    return shopify.getCustomers(params)
  }
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  const data = await woo.getCustomers(params as Record<string, any>)
  return (data || []).map(mapWooCustomer)
}

export async function listProducts(
  params?: Record<string, string | number>,
): Promise<CommerceProduct[]> {
  const provider = getCommerceProvider()
  if (provider === 'shopify') {
    const shopify = new ShopifyAdminConnector()
    if (!shopify.isConfigured()) throw new Error('Shopify Admin not configured')
    return shopify.getProducts(params)
  }
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  const data = await woo.getProducts(params as Record<string, any>)
  return (data || []).map(mapWooProduct)
}

export async function updateProduct(
  id: string | number,
  payload: { status?: string; price?: string },
): Promise<CommerceProduct> {
  const provider = getCommerceProvider()
  if (provider === 'shopify') {
    const shopify = new ShopifyAdminConnector()
    const current = await shopify.getProduct(id)
    const variantId = current.variants?.[0]?.id
    return shopify.updateProduct(id, {
      status: payload.status,
      variants:
        payload.price && variantId
          ? [{ id: Number(variantId), price: payload.price }]
          : undefined,
    })
  }
  const body: Record<string, any> = {}
  if (payload.status) body.status = payload.status
  if (payload.price) body.regular_price = payload.price
  return mapWooProduct(await updateWooProduct(Number(id), body))
}

export async function testCommerceConnection(): Promise<boolean> {
  const provider = getCommerceProvider()
  if (provider === 'shopify') {
    return new ShopifyAdminConnector().testConnection()
  }
  const woo = wooFromEnv()
  if (!woo) return false
  return woo.testConnection()
}

export async function getDashboardKpis() {
  const orders = await listOrders({ limit: 100, per_page: 100 })
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const monthOrders = orders.filter((o) => new Date(o.date_created) >= monthStart)
  const revenue = monthOrders.reduce((sum, o) => sum + Number.parseFloat(o.total || '0'), 0)
  const customers = await listCustomers({ limit: 50, per_page: 50 })

  return {
    monthlyRevenue: revenue,
    orderCount: monthOrders.length,
    customerCount: customers.length,
    recentOrders: orders.slice(0, 8),
    currency: orders[0]?.currency || 'EUR',
  }
}
