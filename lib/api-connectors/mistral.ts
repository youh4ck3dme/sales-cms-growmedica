/**
 * Mistral AI Connector
 * Handles AI-powered content generation and analysis
 */

interface MistralConfig {
  apiKey: string
}

export class MistralConnector {
  private config: MistralConfig | null = null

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

  private async makeRequest(payload: Record<string, any>) {
    if (!this.config) throw new Error('Mistral not configured')

    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Mistral API error: ${error.message || response.statusText}`)
    }

    return response.json()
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
