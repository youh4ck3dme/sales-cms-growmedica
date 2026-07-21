import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { rateLimit } from '@/lib/rate-limit'

export async function POST(request: NextRequest) {
  const { session, error } = await requireSession()
  if (error) return error

  const limited = rateLimit(`mistral:${session!.user!.email}`, 20, 60_000)
  if (!limited.ok) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfterSec) } },
    )
  }

  try {
    const { action, payload } = await request.json()

    const apiKey = process.env.MISTRAL_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'Mistral API key not configured' }, { status: 503 })
    }

    const model = process.env.MISTRAL_MODEL || 'mistral-large-latest'
    let systemPrompt = ''
    let userMessage = ''

    switch (action) {
      case 'generateBlogPost':
        systemPrompt =
          payload.language === 'sk'
            ? 'Ste profesionálny copywriter. Napíšte pútavý a informatívny články pre blog.'
            : 'You are a professional copywriter. Write engaging and informative blog posts.'
        userMessage =
          payload.language === 'sk'
            ? `Napíš článok o téme "${payload.topic}". Článok by mal mať 3-4 odstavce. Formát: HTML.`
            : `Write an article about "${payload.topic}". The article should have 3-4 paragraphs. Format: HTML.`
        break

      case 'summarizeOrder':
        systemPrompt =
          payload.language === 'sk'
            ? 'Ste asistent pre zhrnutie objednávok. Vytvárajte krátke a jasné zhrnutia.'
            : 'You are an assistant for summarizing orders. Create brief and clear summaries.'
        userMessage =
          payload.language === 'sk'
            ? `Vytvor zhrnutie tejto objednávky v slovenčine (max 3 vety):\n${JSON.stringify(payload.orderData)}`
            : `Create a summary of this order in English (max 3 sentences):\n${JSON.stringify(payload.orderData)}`
        break

      case 'generateEmail':
        systemPrompt =
          payload.language === 'sk'
            ? 'Ste asistent pre písanie e-mailov. Napíšte profesionálne a zdvorilosťné e-maily.'
            : 'You are an assistant for writing emails. Write professional and polite emails.'
        userMessage =
          payload.language === 'sk'
            ? `Napíš e-mail pre ${payload.customerName} s týmto kontextom: ${payload.context}`
            : `Write an email for ${payload.customerName} with this context: ${payload.context}`
        break

      case 'chat':
        userMessage = payload.message
        if (payload.context) {
          userMessage += `\n\nContext:\n${JSON.stringify(payload.context)}`
        }
        break

      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }

    const messages: Array<{ role: string; content: string }> = []
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt })
    }
    messages.push({ role: 'user', content: userMessage })

    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    })

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}))
      return NextResponse.json(
        { error: (errBody as any).message || 'Mistral API error' },
        { status: response.status },
      )
    }

    const data = await response.json()
    return NextResponse.json({
      content: data.choices[0].message.content,
      usage: data.usage,
    })
  } catch (err) {
    console.error('Mistral API error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
