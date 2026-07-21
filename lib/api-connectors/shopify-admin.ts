/**
 * Shopify Admin REST connector (server-side only).
 */

export interface ShopifyAdminConfig {
  storeDomain: string
  accessToken: string
  apiVersion?: string
}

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

function fromEnv(): ShopifyAdminConfig | null {
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN?.trim()
  const accessToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim()
  if (!storeDomain || !accessToken) return null
  return {
    storeDomain: storeDomain.replace(/^https?:\/\//, '').replace(/\/$/, ''),
    accessToken,
    apiVersion: process.env.SHOPIFY_API_VERSION || '2025-01',
  }
}

export class ShopifyAdminConnector {
  private config: ShopifyAdminConfig | null

  constructor(config?: ShopifyAdminConfig) {
    this.config = config || fromEnv()
  }

  isConfigured(): boolean {
    return Boolean(this.config?.storeDomain && this.config?.accessToken)
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    if (!this.config) throw new Error('Shopify Admin not configured')

    const version = this.config.apiVersion || '2025-01'
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
    const url = `https://${this.config.storeDomain}/admin/api/${version}${path}`

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': this.config.accessToken,
        ...options.headers,
      },
    })

    if (!response.ok) {
      const text = await response.text().catch(() => response.statusText)
      throw new Error(`Shopify Admin error [${response.status}]: ${text}`)
    }

    if (response.status === 204) return null
    return response.json()
  }

  async getOrders(params?: Record<string, string | number>): Promise<CommerceOrder[]> {
    const query = new URLSearchParams({
      status: 'any',
      limit: String(params?.limit || params?.per_page || 50),
      ...Object.fromEntries(
        Object.entries(params || {})
          .filter(([k]) => !['per_page', 'orderby', 'order'].includes(k))
          .map(([k, v]) => [k, String(v)]),
      ),
    }).toString()

    const data = await this.request(`/orders.json?${query}`)
    return (data.orders || []).map((order: Record<string, any>) => this.mapOrder(order))
  }

  async getOrder(id: string | number): Promise<CommerceOrder> {
    const data = await this.request(`/orders/${id}.json`)
    return this.mapOrder(data.order)
  }

  async updateOrder(
    id: string | number,
    payload: { note?: string; tags?: string; financial_status?: string },
  ): Promise<CommerceOrder> {
    const data = await this.request(`/orders/${id}.json`, {
      method: 'PUT',
      body: JSON.stringify({ order: { id, ...payload } }),
    })
    return this.mapOrder(data.order)
  }

  async getCustomers(params?: Record<string, string | number>): Promise<CommerceCustomer[]> {
    const query = new URLSearchParams({
      limit: String(params?.limit || params?.per_page || 50),
    }).toString()
    const data = await this.request(`/customers.json?${query}`)
    return (data.customers || []).map((c: Record<string, any>) => this.mapCustomer(c))
  }

  async getProducts(params?: Record<string, string | number>): Promise<CommerceProduct[]> {
    const query = new URLSearchParams({
      limit: String(params?.limit || params?.per_page || 50),
      ...(params?.ids ? { ids: String(params.ids) } : {}),
    }).toString()
    const data = await this.request(`/products.json?${query}`)
    return (data.products || []).map((p: Record<string, any>) => this.mapProduct(p))
  }

  async getProduct(id: string | number): Promise<CommerceProduct> {
    const data = await this.request(`/products/${id}.json`)
    return this.mapProduct(data.product)
  }

  async updateProduct(
    id: string | number,
    payload: { status?: string; title?: string; variants?: Array<{ id: number; price?: string }> },
  ): Promise<CommerceProduct> {
    const data = await this.request(`/products/${id}.json`, {
      method: 'PUT',
      body: JSON.stringify({ product: { id, ...payload } }),
    })
    return this.mapProduct(data.product)
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.request('/shop.json')
      return true
    } catch {
      return false
    }
  }

  private mapOrder(order: Record<string, any>): CommerceOrder {
    return {
      id: order.id,
      order_number: order.order_number || order.name,
      name: order.name,
      status: order.financial_status || order.fulfillment_status || 'unknown',
      financial_status: order.financial_status,
      fulfillment_status: order.fulfillment_status,
      date_created: order.created_at,
      total: String(order.total_price ?? '0'),
      currency: order.currency,
      billing: {
        first_name: order.billing_address?.first_name || order.customer?.first_name || '',
        last_name: order.billing_address?.last_name || order.customer?.last_name || '',
        email: order.email || order.customer?.email,
      },
      line_items: (order.line_items || []).map((item: Record<string, any>) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        total: String(item.price ?? '0'),
      })),
      raw: order,
    }
  }

  private mapCustomer(c: Record<string, any>): CommerceCustomer {
    return {
      id: c.id,
      first_name: c.first_name || '',
      last_name: c.last_name || '',
      email: c.email || '',
      phone: c.phone || c.default_address?.phone || '',
      billing: {
        city: c.default_address?.city || '',
        country: c.default_address?.country || '',
      },
      date_created: c.created_at,
      orders_count: c.orders_count,
      total_spent: c.total_spent,
    }
  }

  private mapProduct(p: Record<string, any>): CommerceProduct {
    return {
      id: p.id,
      title: p.title,
      status: p.status,
      vendor: p.vendor,
      product_type: p.product_type,
      variants: (p.variants || []).map((v: Record<string, any>) => ({
        id: v.id,
        title: v.title,
        price: String(v.price ?? '0'),
        sku: v.sku,
        inventory_quantity: v.inventory_quantity,
      })),
      image: p.image?.src || p.images?.[0]?.src || null,
      updated_at: p.updated_at,
    }
  }
}

export const shopifyAdminConnector = new ShopifyAdminConnector()
