import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { updateProduct } from '@/lib/commerce'

type Params = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, { params }: Params) {
  const { error } = await requireSession()
  if (error) return error

  try {
    const { id } = await params
    const body = await request.json()
    const product = await updateProduct(id, {
      status: body.status,
      price: body.price,
    })
    return NextResponse.json({ product })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update product' },
      { status: 500 },
    )
  }
}
