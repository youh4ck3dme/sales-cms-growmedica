/**
 * WooCommerce REST API Connector
 * Handles customers, orders, and products
 */

interface WooCommerceConfig {
  storeUrl: string
  consumerKey: string
  consumerSecret: string
}

export class WooCommerceConnector {
  private config: WooCommerceConfig | null = null

  constructor(config?: WooCommerceConfig) {
    if (config) {
      this.config = config
    }
  }

  setConfig(config: WooCommerceConfig) {
    this.config = config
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

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    if (!this.config) throw new Error('WooCommerce not configured')

    const url = `${this.config.storeUrl}/wp-json/wc/v3${endpoint}`

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getAuthHeader(),
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`WooCommerce API error: ${response.statusText}`)
    }

    return response.json()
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
