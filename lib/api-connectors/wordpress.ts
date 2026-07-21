/**
 * WordPress REST API Connector
 * Handles blog posts and pages
 */

interface WordPressConfig {
  siteUrl: string
  username: string
  password: string
}

export class WordPressConnector {
  private config: WordPressConfig | null = null

  constructor(config?: WordPressConfig) {
    if (config) {
      this.config = config
    }
  }

  setConfig(config: WordPressConfig) {
    this.config = config
  }

  getConfig() {
    return this.config
  }

  isConfigured(): boolean {
    return !!this.config?.siteUrl && !!this.config?.username && !!this.config?.password
  }

  private getAuthHeader(): string {
    if (!this.config) throw new Error('WordPress not configured')
    const credentials = `${this.config.username}:${this.config.password}`
    return 'Basic ' + Buffer.from(credentials).toString('base64')
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    if (!this.config) throw new Error('WordPress not configured')

    const url = `${this.config.siteUrl}/wp-json/wp/v2${endpoint}`

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getAuthHeader(),
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`WordPress API error: ${response.statusText}`)
    }

    return response.json()
  }

  // Posts API
  async getPosts(params?: Record<string, any>) {
    const query = new URLSearchParams(params || {}).toString()
    return this.makeRequest(`/posts?${query}`)
  }

  async getPost(id: number) {
    return this.makeRequest(`/posts/${id}`)
  }

  async createPost(data: Record<string, any>) {
    return this.makeRequest('/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updatePost(id: number, data: Record<string, any>) {
    return this.makeRequest(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deletePost(id: number) {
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

  // Test connection
  async testConnection(): Promise<boolean> {
    try {
      await this.makeRequest('/posts?per_page=1')
      return true
    } catch {
      return false
    }
  }
}

export const wordPressConnector = new WordPressConnector()
