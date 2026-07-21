/**
 * Shared commerce types + WooCommerce-backed operations (server-side only).
 */

import { WooCommerceConnector } from '@/lib/api-connectors/woocommerce'
import { isWooConfigured } from '@/lib/env'

export type CommerceOrder = {
  id: string | number
  order_number?: string | number
  name?: string
  status: string
  financial_status?: string
  fulfillment_status?: string | null
  date_created: string
  total: string
  currency?: string
  billing?: {
    first_name: string
    last_name: string
    email?: string
  }
  line_items?: Array<{
    id: string | number
    name: string
    quantity: number
    total: string
  }>
  raw?: unknown
}

export type CommerceCustomer = {
  id: string | number
  first_name: string
  last_name: string
  email: string
  phone: string
  billing?: { city: string; country: string }
  date_created: string
  orders_count?: number
  total_spent?: string
}

export type CommerceProduct = {
  id: string | number
  title: string
  status: string
  vendor?: string
  product_type?: string
  variants?: Array<{
    id: string | number
    title: string
    price: string
    sku?: string
    inventory_quantity?: number
  }>
  image?: string | null
  updated_at?: string
}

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
  return isWooConfigured()
}

export async function listOrders(params?: Record<string, string | number>): Promise<CommerceOrder[]> {
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  const data = await woo.getOrders(params as Record<string, any>)
  return (data || []).map(mapWooOrder)
}

export async function getOrder(id: string | number): Promise<CommerceOrder> {
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  return mapWooOrder(await woo.getOrder(Number(id)))
}

export async function updateOrderStatus(
  id: string | number,
  status: string,
): Promise<CommerceOrder> {
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  return mapWooOrder(await woo.updateOrder(Number(id), { status }))
}

export async function listCustomers(
  params?: Record<string, string | number>,
): Promise<CommerceCustomer[]> {
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  const data = await woo.getCustomers(params as Record<string, any>)
  return (data || []).map(mapWooCustomer)
}

export async function listProducts(
  params?: Record<string, string | number>,
): Promise<CommerceProduct[]> {
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')
  const data = await woo.getProducts(params as Record<string, any>)
  return (data || []).map(mapWooProduct)
}

export async function listProductsPage(params?: {
  page?: number
  per_page?: number
  status?: string
  search?: string
}): Promise<{
  products: CommerceProduct[]
  page: number
  perPage: number
  total: number
  totalPages: number
}> {
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')

  const page = Math.max(1, Number(params?.page || 1))
  const perPage = Math.min(100, Math.max(1, Number(params?.per_page || 50)))
  const status = params?.status || 'any'
  const search = params?.search?.trim() || undefined

  const { items, total, totalPages } = await woo.getProductsPage({
    page,
    per_page: perPage,
    status,
    ...(search ? { search } : {}),
  })

  return {
    products: items.map(mapWooProduct),
    page,
    perPage,
    total,
    totalPages: Math.max(1, totalPages),
  }
}

export async function updateProduct(
  id: string | number,
  payload: { status?: string; price?: string },
): Promise<CommerceProduct> {
  const body: Record<string, any> = {}
  if (payload.status) body.status = payload.status
  if (payload.price) body.regular_price = payload.price
  return mapWooProduct(await updateWooProduct(Number(id), body))
}

export async function testCommerceConnection(): Promise<boolean> {
  const woo = wooFromEnv()
  if (!woo) return false
  return woo.testConnection()
}

export async function getDashboardKpis() {
  const woo = wooFromEnv()
  if (!woo) throw new Error('WooCommerce not configured')

  const orders = await listOrders({ limit: 100, per_page: 100 })
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const monthOrders = orders.filter((o) => new Date(o.date_created) >= monthStart)
  const revenue = monthOrders.reduce((sum, o) => sum + Number.parseFloat(o.total || '0'), 0)
  // Use X-WP-Total — listCustomers({ per_page: 50 }) would silently cap the KPI at 50
  const customerCount = await woo.getCustomersTotal()

  return {
    monthlyRevenue: revenue,
    orderCount: monthOrders.length,
    customerCount,
    recentOrders: orders.slice(0, 8),
    currency: orders[0]?.currency || 'EUR',
  }
}
