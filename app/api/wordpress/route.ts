import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { action, endpoint, method = 'GET', data, siteUrl, username, password } =
      await request.json()

    if (!siteUrl || !username || !password) {
      return NextResponse.json(
        { error: 'WordPress credentials missing' },
        { status: 400 },
      )
    }

    const url = `${siteUrl}/wp-json/wp/v2${endpoint}`
    const credentials = `${username}:${password}`
    const authHeader = 'Basic ' + Buffer.from(credentials).toString('base64')

    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
    }

    if (data && (method === 'POST' || method === 'PUT')) {
      options.body = JSON.stringify(data)
    }

    const response = await fetch(url, options)

    if (!response.ok) {
      const error = await response.json()
      return NextResponse.json(
        { error: error.message || 'WordPress API error' },
        { status: response.status },
      )
    }

    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error('WordPress API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
