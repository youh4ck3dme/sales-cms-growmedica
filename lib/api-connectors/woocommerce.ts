/**
 * WooCommerce REST API Connector
 * Handles customers, orders, and products with retry logic and error handling
 */

interface WooCommerceConfig {
  storeUrl: string
  consumerKey: string
  consumerSecret: string
}

interface RequestOptions extends RequestInit {
  retries?: number
  timeout?: number
}

export class WooCommerceConnector {
  private config: WooCommerceConfig | null = null
  private cache = new Map<string, { data: any; timestamp: number }>()
  private cacheTimeout = 5 * 60 * 1000 // 5 minutes
  private readonly maxRetries = 3
  private readonly retryDelay = 1000

  constructor(config?: WooCommerceConfig) {
    if (config) {
      this.config = config
    }
  }

  setConfig(config: WooCommerceConfig) {
    this.config = config
    this.clearCache()
  }

  getConfig() {
    return this.config
  }

  isConfigured(): boolean {
    return !!this.config?.storeUrl && !!this.config?.consumerKey && !!this.config?.consumerSecret
  }

  private getAuthHeader(): string {
    if (!this.config) throw new Error('WooCommerce not configured')
    const credentials = `${this.config.consumerKey}:${this.config.consumerSecret}`
    return 'Basic ' + Buffer.from(credentials).toString('base64')
  }

  private getCacheKey(endpoint: string, options?: RequestInit): string {
    return `${endpoint}:${JSON.stringify(options || {})}`
  }

  private getFromCache(cacheKey: string): any | null {
    const cached = this.cache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data
    }
    this.cache.delete(cacheKey)
    return null
  }

  private setInCache(cacheKey: string, data: any): void {
    this.cache.set(cacheKey, { data, timestamp: Date.now() })
  }

  clearCache(): void {
    this.cache.clear()
  }

  private async makeRequestWithMeta(
    endpoint: string,
    options: RequestOptions = {},
  ): Promise<{ data: any; total: number; totalPages: number }> {
    if (!this.config) throw new Error('WooCommerce not configured')

    const { retries = this.maxRetries, timeout = 10000, ...fetchOptions } = options
    const cacheKey = this.getCacheKey(endpoint, fetchOptions)
    const isGet = fetchOptions.method === 'GET' || !fetchOptions.method

    if (isGet) {
      const cached = this.getFromCache(cacheKey)
      if (cached) return cached
    }

    const url = `${this.config.storeUrl}/wp-json/wc/v3${endpoint}`

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), timeout)

        const response = await fetch(url, {
          ...fetchOptions,
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: this.getAuthHeader(),
            ...fetchOptions.headers,
          },
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          const error = await response.text().catch(() => response.statusText)
          throw new Error(`WooCommerce API error [${response.status}]: ${error}`)
        }

        const data = await response.json()
        const result = {
          data,
          total: Number(response.headers.get('X-WP-Total') || (Array.isArray(data) ? data.length : 0)),
          totalPages: Number(response.headers.get('X-WP-TotalPages') || 1),
        }

        if (isGet) {
          this.setInCache(cacheKey, result)
        }

        return result
      } catch (error: any) {
        if (attempt === retries) {
          throw new Error(`WooCommerce request failed after ${retries + 1} attempts: ${error.message}`)
        }

        await new Promise((resolve) => setTimeout(resolve, this.retryDelay * Math.pow(2, attempt)))
      }
    }

    throw new Error('WooCommerce request failed')
  }

  private async makeRequest(endpoint: string, options: RequestOptions = {}): Promise<any> {
    const { data } = await this.makeRequestWithMeta(endpoint, options)
    return data
  }

  // Customers API
  async getCustomers(params?: Record<string, any>) {
    const query = new URLSearchParams(params || {}).toString()
    return this.makeRequest(`/customers?${query}`)
  }

  /** Total customer count from X-WP-Total (cheap: per_page=1). */
  async getCustomersTotal(): Promise<number> {
    const { total } = await this.makeRequestWithMeta('/customers?per_page=1')
    return total
  }

  async getCustomer(id: number) {
    return this.makeRequest(`/customers/${id}`)
  }

  async createCustomer(data: Record<string, any>) {
    return this.makeRequest('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateCustomer(id: number, data: Record<string, any>) {
    return this.makeRequest(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  // Orders API
  async getOrders(params?: Record<string, any>) {
    const query = new URLSearchParams(params || {}).toString()
    return this.makeRequest(`/orders?${query}`)
  }

  async getOrder(id: number) {
    return this.makeRequest(`/orders/${id}`)
  }

  async createOrder(data: Record<string, any>) {
    return this.makeRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateOrder(id: number, data: Record<string, any>) {
    return this.makeRequest(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  // Products API
  async getProducts(params?: Record<string, any>) {
    const query = new URLSearchParams(params || {}).toString()
    return this.makeRequest(`/products?${query}`)
  }

  async getProductsPage(params?: Record<string, any>) {
    const query = new URLSearchParams(
      Object.entries(params || {}).reduce<Record<string, string>>((acc, [k, v]) => {
        if (v != null && v !== '') acc[k] = String(v)
        return acc
      }, {}),
    ).toString()
    const { data, total, totalPages } = await this.makeRequestWithMeta(`/products?${query}`)
    return {
      items: Array.isArray(data) ? data : [],
      total,
      totalPages,
    }
  }

  async getProduct(id: number) {
    return this.makeRequest(`/products/${id}`)
  }

  // Test connection — products endpoint works with read-only REST keys;
  // /system_status often requires higher privileges and false-negatives health.
  async testConnection(): Promise<boolean> {
    try {
      await this.makeRequest('/products?per_page=1')
      return true
    } catch {
      return false
    }
  }
}

export const wooCommerceConnector = new WooCommerceConnector()
