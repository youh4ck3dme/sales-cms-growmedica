import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { getOrder, updateOrderStatus } from '@/lib/commerce'

type Params = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: Params) {
  const { error } = await requireSession()
  if (error) return error

  try {
    const { id } = await params
    const order = await getOrder(id)
    return NextResponse.json({ order })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load order' },
      { status: 500 },
    )
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { error } = await requireSession()
  if (error) return error

  try {
    const { id } = await params
    const body = await request.json()
    if (!body.status) {
      return NextResponse.json({ error: 'status required' }, { status: 400 })
    }
    const order = await updateOrderStatus(id, body.status)
    return NextResponse.json({ order })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update order' },
      { status: 500 },
    )
  }
}
