import { NextRequest, NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { listProductsPage, updateProduct } from '@/lib/commerce'

export async function GET(request: NextRequest) {
  const { error } = await requireSession()
  if (error) return error

  try {
    const { searchParams } = new URL(request.url)
    const page = Number(searchParams.get('page') || '1')
    const perPage = Number(searchParams.get('per_page') || '50')
    const status = searchParams.get('status') || 'any'
    const search = searchParams.get('search') || undefined

    const result = await listProductsPage({
      page,
      per_page: perPage,
      status,
      search,
    })

    return NextResponse.json(result)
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
