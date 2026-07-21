import { NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { getDashboardKpis } from '@/lib/commerce'

export async function GET() {
  const { error } = await requireSession()
  if (error) return error

  try {
    const kpis = await getDashboardKpis()
    return NextResponse.json({ kpis })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load KPIs' },
      { status: 500 },
    )
  }
}
