/**
 * Mistral AI Connector
 * Handles AI-powered content generation and analysis with rate limiting and error handling
 */

interface MistralConfig {
  apiKey: string
}

interface RequestPayload {
  model: string
  messages: Array<{ role: string; content: string }>
  temperature?: number
  max_tokens?: number
}

export class MistralConnector {
  private config: MistralConfig | null = null
  private requestQueue: Array<{ payload: RequestPayload; resolve: Function; reject: Function }> = []
  private isProcessing = false
  private readonly requestsPerMinute = 10
  private lastRequestTime = 0
  private readonly minTimeBetweenRequests = 6000 // 60000 / 10 requests

  constructor(config?: MistralConfig) {
    if (config) {
      this.config = config
    }
  }

  setConfig(config: MistralConfig) {
    this.config = config
  }

  getConfig() {
    return this.config
  }

  isConfigured(): boolean {
    return !!this.config?.apiKey
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.requestQueue.length === 0) return

    this.isProcessing = true
    try {
      while (this.requestQueue.length > 0) {
        const { payload, resolve, reject } = this.requestQueue.shift()!

        // Rate limiting
        const timeSinceLastRequest = Date.now() - this.lastRequestTime
        if (timeSinceLastRequest < this.minTimeBetweenRequests) {
          await new Promise(r => setTimeout(r, this.minTimeBetweenRequests - timeSinceLastRequest))
        }

        try {
          const result = await this.executeRequest(payload)
          this.lastRequestTime = Date.now()
          resolve(result)
        } catch (error) {
          reject(error)
        }
      }
    } finally {
      this.isProcessing = false
    }
  }

  private async executeRequest(payload: RequestPayload, retries = 3): Promise<any> {
    if (!this.config) throw new Error('Mistral not configured')

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 30000)

        const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.config.apiKey}`,
          },
          body: JSON.stringify(payload),
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: response.statusText }))
          
          // Handle rate limiting
          if (response.status === 429) {
            const retryAfter = response.headers.get('retry-after') || '5'
            const waitTime = Math.min(parseInt(retryAfter) * 1000, 30000)
            if (attempt < retries) {
              await new Promise(r => setTimeout(r, waitTime))
              continue
            }
          }

          throw new Error(`Mistral API error [${response.status}]: ${error.message || response.statusText}`)
        }

        return await response.json()
      } catch (error: any) {
        if (attempt === retries) {
          throw new Error(`Mistral request failed after ${retries + 1} attempts: ${error.message}`)
        }
        await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)))
      }
    }
  }

  private async queueRequest(payload: RequestPayload): Promise<any> {
    return new Promise((resolve, reject) => {
      this.requestQueue.push({ payload, resolve, reject })
      this.processQueue().catch(reject)
    })
  }

  private async makeRequest(payload: RequestPayload): Promise<any> {
    return this.queueRequest(payload)
  }

  // Generate blog post content
  async generateBlogPost(topic: string, language: 'sk' | 'en' = 'en'): Promise<string> {
    const langLabel = language === 'sk' ? 'Slovak' : 'English'
    const prompt =
      language === 'sk'
        ? `Napíš profesionálny článok na blogu o téme: "${topic}". Článok by mal mať 3-4 odstavce, byť informatívny a zaujímavý. Formát: HTML.`
        : `Write a professional blog post about: "${topic}". The post should have 3-4 paragraphs, be informative and engaging. Format: HTML.`

    const response = await this.makeRequest({
      model: 'mistral-large-latest',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    })

    return response.choices[0].message.content
  }

  // Summarize order
  async summarizeOrder(orderData: Record<string, any>, language: 'sk' | 'en' = 'en'): Promise<string> {
    const prompt =
      language === 'sk'
        ? `Vytvor krátke zhrnutie tejto objednávky v slovenčine:\n${JSON.stringify(orderData)}\nZhrnutie by malo byť stručné a výstižné, maximálne 3 vety.`
        : `Create a brief summary of this order:\n${JSON.stringify(orderData)}\nThe summary should be concise and to the point, maximum 3 sentences.`

    const response = await this.makeRequest({
      model: 'mistral-large-latest',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 500,
    })

    return response.choices[0].message.content
  }

  // Generate email suggestion
  async generateEmailSuggestion(
    customerName: string,
    context: string,
    language: 'sk' | 'en' = 'en',
  ): Promise<string> {
    const prompt =
      language === 'sk'
        ? `Napíš profesionálny e-mail pre zákazníka ${customerName} s nasledujúcim kontextom:\n${context}\nE-mail by mal byť zdvorilosťný a profesionálny.`
        : `Write a professional email for customer ${customerName} with the following context:\n${context}\nThe email should be polite and professional.`

    const response = await this.makeRequest({
      model: 'mistral-large-latest',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.6,
      max_tokens: 800,
    })

    return response.choices[0].message.content
  }

  // Chat with context
  async chat(message: string, context?: Record<string, any>): Promise<string> {
    let fullMessage = message
    if (context) {
      fullMessage += `\n\nContext:\n${JSON.stringify(context)}`
    }

    const response = await this.makeRequest({
      model: 'mistral-large-latest',
      messages: [
        {
          role: 'user',
          content: fullMessage,
        },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    })

    return response.choices[0].message.content
  }

  // Test connection
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config?.apiKey}`,
        },
        body: JSON.stringify({
          model: 'mistral-large-latest',
          messages: [{ role: 'user', content: 'test' }],
          max_tokens: 10,
        }),
      })
      return response.ok
    } catch {
      return false
    }
  }
}

export const mistralConnector = new MistralConnector()
