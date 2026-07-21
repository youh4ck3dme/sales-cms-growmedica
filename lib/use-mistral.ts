'use client'

import { useState } from 'react'
import { useLanguage } from './language-context'

interface MistralResponse {
  content: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
  }
}

export function useMistral() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { language } = useLanguage()

  const call = async (
    action: string,
    payload: Record<string, any>,
  ): Promise<string | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/mistral', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          payload: { ...payload, language },
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Mistral API error')
      }

      const data: MistralResponse = await response.json()
      return data.content
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const generateBlogPost = (topic: string) =>
    call('generateBlogPost', { topic })

  const summarizeOrder = (orderData: Record<string, any>) =>
    call('summarizeOrder', { orderData })

  const generateEmail = (customerName: string, context: string) =>
    call('generateEmail', { customerName, context })

  const chat = (message: string, context?: Record<string, any>) =>
    call('chat', { message, context })

  return {
    call,
    generateBlogPost,
    summarizeOrder,
    generateEmail,
    chat,
    loading,
    error,
  }
}
