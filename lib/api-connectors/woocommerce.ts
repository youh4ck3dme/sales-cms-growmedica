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

  private async makeRequest(endpoint: string, options: RequestOptions = {}): Promise<any> {
    if (!this.config) throw new Error('WooCommerce not configured')

    const { retries = this.maxRetries, timeout = 10000, ...fetchOptions } = options
    const cacheKey = this.getCacheKey(endpoint, fetchOptions)

    // Check cache for GET requests
    if (fetchOptions.method === 'GET' || !fetchOptions.method) {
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

        // Cache successful GET responses
        if (fetchOptions.method === 'GET' || !fetchOptions.method) {
          this.setInCache(cacheKey, data)
        }

        return data
      } catch (error: any) {
        if (attempt === retries) {
          throw new Error(`WooCommerce request failed after ${retries + 1} attempts: ${error.message}`)
        }

        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, this.retryDelay * Math.pow(2, attempt)))
      }
    }
  }

  // Customers API
  async getCustomers(params?: Record<string, any>) {
    const query = new URLSearchParams(params || {}).toString()
    return this.makeRequest(`/customers?${query}`)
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

  async getProduct(id: number) {
    return this.makeRequest(`/products/${id}`)
  }

  // Test connection
  async testConnection(): Promise<boolean> {
    try {
      await this.makeRequest('/system/status')
      return true
    } catch {
      return false
    }
  }
}

export const wooCommerceConnector = new WooCommerceConnector()
