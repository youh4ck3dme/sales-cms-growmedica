import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { getOrder, listOrders, updateOrderStatus } from '@/lib/commerce'
import { rateLimit } from '@/lib/rate-limit'

export async function GET(request: NextRequest) {
  const { session, error } = await requireSession()
  if (error) return error

  const limited = rateLimit(`commerce-orders:${session!.user!.email}`, 60)
  if (!limited.ok) {
    return NextResponse.json(
      { error: 'Rate limit exceeded' },
      { status: 429, headers: { 'Retry-After': String(limited.retryAfterSec) } },
    )
  }

  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit') || '50'
    const orders = await listOrders({ limit, per_page: limit })
    return NextResponse.json({ orders })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load orders' },
      { status: 500 },
    )
  }
}

export async function PATCH(request: NextRequest) {
  const { error } = await requireSession()
  if (error) return error

  try {
    const body = await request.json()
    const id = body.id
    const status = body.status
    if (!id || !status) {
      return NextResponse.json({ error: 'id and status required' }, { status: 400 })
    }
    const order = await updateOrderStatus(id, status)
    return NextResponse.json({ order })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update order' },
      { status: 500 },
    )
  }
}

/** Detail via query ?id= for simplicity when nested routes unavailable */
export async function POST(request: NextRequest) {
  const { error } = await requireSession()
  if (error) return error

  try {
    const body = await request.json()
    if (body.action === 'get' && body.id) {
      const order = await getOrder(body.id)
      return NextResponse.json({ order })
    }
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed' },
      { status: 500 },
    )
  }
}
