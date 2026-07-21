import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { listProducts, updateProduct } from '@/lib/commerce'

export async function GET() {
  const { error } = await requireSession()
  if (error) return error

  try {
    const products = await listProducts({ limit: 100, per_page: 100 })
    return NextResponse.json({ products })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load products' },
      { status: 500 },
    )
  }
}

export async function PATCH(request: NextRequest) {
  const { error } = await requireSession()
  if (error) return error

  try {
    const body = await request.json()
    if (!body.id) {
      return NextResponse.json({ error: 'id required' }, { status: 400 })
    }
    const product = await updateProduct(body.id, {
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
