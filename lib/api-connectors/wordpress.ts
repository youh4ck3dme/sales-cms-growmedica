/**
 * WordPress REST API Connector
 * Handles blog posts and pages with retry logic and caching
 */

interface WordPressConfig {
  siteUrl: string
  username?: string
  password?: string
}

interface RequestOptions extends RequestInit {
  retries?: number
  timeout?: number
}

export class WordPressConnector {
  private config: WordPressConfig | null = null
  private cache = new Map<string, { data: any; timestamp: number }>()
  private cacheTimeout = 5 * 60 * 1000 // 5 minutes
  private readonly maxRetries = 3
  private readonly retryDelay = 1000

  constructor(config?: WordPressConfig) {
    if (config) {
      this.config = config
    }
  }

  setConfig(config: WordPressConfig) {
    this.config = config
    this.clearCache()
  }

  getConfig() {
    return this.config
  }

  isConfigured(): boolean {
    return !!this.config?.siteUrl
  }

  canWrite(): boolean {
    return Boolean(this.config?.siteUrl && this.config?.username && this.config?.password)
  }

  private getAuthHeader(): string | null {
    if (!this.config?.username || !this.config?.password) return null
    const credentials = `${this.config.username}:${this.config.password}`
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
    if (!this.config) throw new Error('WordPress not configured')

    const { retries = this.maxRetries, timeout = 10000, ...fetchOptions } = options
    const cacheKey = this.getCacheKey(endpoint, fetchOptions)

    // Check cache for GET requests
    if (fetchOptions.method === 'GET' || !fetchOptions.method) {
      const cached = this.getFromCache(cacheKey)
      if (cached) return cached
    }

    const url = `${this.config.siteUrl}/wp-json/wp/v2${endpoint}`

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), timeout)

        const auth = this.getAuthHeader()
        const response = await fetch(url, {
          ...fetchOptions,
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            ...(auth ? { Authorization: auth } : {}),
            ...fetchOptions.headers,
          },
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          const error = await response.text().catch(() => response.statusText)
          throw new Error(`WordPress API error [${response.status}]: ${error}`)
        }

        const data = await response.json()

        // Cache successful GET responses
        if (fetchOptions.method === 'GET' || !fetchOptions.method) {
          this.setInCache(cacheKey, data)
        }

        return data
      } catch (error: any) {
        if (attempt === retries) {
          throw new Error(`WordPress request failed after ${retries + 1} attempts: ${error.message}`)
        }

        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, this.retryDelay * Math.pow(2, attempt)))
      }
    }
  }

  // Posts API
  async getPosts(params?: Record<string, any>) {
    const queryParams: Record<string, any> = { ...(params || {}) }
    // status=any requires auth; fall back to published when read-only
    if (!this.canWrite() && (!queryParams.status || queryParams.status === 'any')) {
      queryParams.status = 'publish'
    }
    const query = new URLSearchParams(
      Object.entries(queryParams).reduce<Record<string, string>>((acc, [k, v]) => {
        if (v != null && v !== '') acc[k] = String(v)
        return acc
      }, {}),
    ).toString()
    return this.makeRequest(`/posts?${query}`)
  }

  async getPost(id: number) {
    return this.makeRequest(`/posts/${id}`)
  }

  async createPost(data: Record<string, any>) {
    if (!this.canWrite()) {
      throw new Error(
        'WordPress Application Password chýba. Nastav WORDPRESS_APP_USER a WORDPRESS_APP_PASSWORD.',
      )
    }
    return this.makeRequest('/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updatePost(id: number, data: Record<string, any>) {
    if (!this.canWrite()) {
      throw new Error(
        'WordPress Application Password chýba. Nastav WORDPRESS_APP_USER a WORDPRESS_APP_PASSWORD.',
      )
    }
    return this.makeRequest(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deletePost(id: number) {
    if (!this.canWrite()) {
      throw new Error(
        'WordPress Application Password chýba. Nastav WORDPRESS_APP_USER a WORDPRESS_APP_PASSWORD.',
      )
    }
    return this.makeRequest(`/posts/${id}`, {
      method: 'DELETE',
    })
  }

  // Categories API
  async getCategories(params?: Record<string, any>) {
    const query = new URLSearchParams(params || {}).toString()
    return this.makeRequest(`/categories?${query}`)
  }

  // Tags API
  async getTags(params?: Record<string, any>) {
    const query = new URLSearchParams(params || {}).toString()
    return this.makeRequest(`/tags?${query}`)
  }

  // Test connection — prefer authenticated /users/me when credentials exist
  async testConnection(): Promise<boolean> {
    try {
      if (this.canWrite()) {
        await this.makeRequest('/users/me')
      } else {
        await this.makeRequest('/posts?per_page=1')
      }
      return true
    } catch {
      return false
    }
  }
}

export const wordPressConnector = new WordPressConnector()
