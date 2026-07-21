'use client'

import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type WpPaginationProps = {
  page: number
  totalPages: number
  total: number
  perPage: number
  onPageChange: (page: number) => void
  className?: string
}

function pageWindow(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const pages = new Set<number>([1, total, current])
  for (let i = current - 1; i <= current + 1; i++) {
    if (i > 1 && i < total) pages.add(i)
  }
  if (current <= 3) {
    pages.add(2)
    pages.add(3)
    pages.add(4)
  }
  if (current >= total - 2) {
    pages.add(total - 1)
    pages.add(total - 2)
    pages.add(total - 3)
  }

  const sorted = [...pages].sort((a, b) => a - b)
  const out: Array<number | 'ellipsis'> = []
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) out.push('ellipsis')
    out.push(sorted[i])
  }
  return out
}

export function WpPagination({
  page,
  totalPages,
  total,
  perPage,
  onPageChange,
  className,
}: WpPaginationProps) {
  if (totalPages < 1 || total === 0) return null

  const from = (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)
  const items = pageWindow(page, totalPages)

  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p className="text-sm text-muted-foreground">
        Zobrazené <span className="font-medium text-foreground">{from}–{to}</span> z{' '}
        <span className="font-medium text-foreground">{total}</span> položiek
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="glass-chip h-9 gap-1"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
          Predošlá
        </Button>
        {items.map((item, idx) =>
          item === 'ellipsis' ? (
            <span
              key={`e-${idx}`}
              className="flex h-9 w-9 items-center justify-center text-muted-foreground"
            >
              …
            </span>
          ) : (
            <Button
              key={item}
              type="button"
              variant={item === page ? 'default' : 'ghost'}
              size="icon"
              className={cn(
                'h-9 w-9',
                item === page ? 'shadow-sm' : 'glass-chip',
              )}
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          ),
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="glass-chip h-9 gap-1"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Ďalšia
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
