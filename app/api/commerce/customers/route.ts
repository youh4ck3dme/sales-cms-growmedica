import { NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { listCustomers } from '@/lib/commerce'

export async function GET() {
  const { error } = await requireSession()
  if (error) return error

  try {
    const customers = await listCustomers({ limit: 100, per_page: 100 })
    return NextResponse.json({ customers })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load customers' },
      { status: 500 },
    )
  }
}
