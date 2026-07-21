'use client'

import { useCallback, useEffect, useState } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Loader2, Search } from 'lucide-react'
import { clientApi } from '@/lib/client-api'
import { WpPagination } from '@/components/wp-pagination'

const PER_PAGE = 50

interface Product {
  id: string | number
  title: string
  status: string
  vendor?: string
  product_type?: string
  variants?: Array<{
    id: string | number
    title: string
    price: string
    sku?: string
    inventory_quantity?: number
  }>
  image?: string | null
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [searchDraft, setSearchDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState<string | number | null>(null)

  const load = useCallback(async (nextPage = page, nextSearch = search) => {
    setLoading(true)
    setError(null)
    try {
      const data = await clientApi.getProducts({
        page: String(nextPage),
        per_page: String(PER_PAGE),
        status: 'any',
        ...(nextSearch.trim() ? { search: nextSearch.trim() } : {}),
      })
      setProducts(data.products || [])
      setPage(data.page || nextPage)
      setTotal(data.total || 0)
      setTotalPages(data.totalPages || 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chyba produktov')
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => {
    load(page, search)
  }, [page, search]) // eslint-disable-line react-hooks/exhaustive-deps

  const savePrice = async (product: Product) => {
    const key = String(product.id)
    const price = priceDrafts[key] || product.variants?.[0]?.price
    if (!price) return
    setSaving(product.id)
    try {
      await clientApi.updateProduct(product.id, { price })
      await load(page, search)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update zlyhal')
    } finally {
      setSaving(null)
    }
  }

  const toggleStatus = async (product: Product) => {
    const next = product.status === 'active' || product.status === 'publish' ? 'draft' : 'publish'
    setSaving(product.id)
    try {
      await clientApi.updateProduct(product.id, { status: next })
      await load(page, search)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update zlyhal')
    } finally {
      setSaving(null)
    }
  }

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchDraft)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <div className="flex-1 space-y-6 p-6 md:p-8 animate-fade-up">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Produkty</h1>
            <p className="mt-1 text-muted-foreground">
              Katalóg WooCommerce · {total.toLocaleString('sk-SK')} položiek · {PER_PAGE} na stránku
            </p>
          </div>
          <form onSubmit={submitSearch} className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Hľadať produkt…"
              className="glass-chip pl-10"
            />
          </form>
        </div>

        {error && (
          <Card className="border-red-200/60 bg-red-50/70">
            <CardContent className="flex items-center gap-2 pt-6">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-sm text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        <Card className="overflow-hidden">
          <CardContent className="space-y-4 p-4 md:p-6">
            <WpPagination
              page={page}
              totalPages={totalPages}
              total={total}
              perPage={PER_PAGE}
              onPageChange={setPage}
            />

            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : products.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground">Žiadne produkty</div>
            ) : (
              <div className="grid gap-3">
                {products.map((product, index) => {
                  const variant = product.variants?.[0]
                  const key = String(product.id)
                  return (
                    <div
                      key={product.id}
                      className="glass-row flex flex-col gap-4 rounded-2xl p-4 md:flex-row md:items-center md:justify-between"
                      style={{ animationDelay: `${Math.min(index, 12) * 20}ms` }}
                    >
                      <div className="flex items-start gap-4">
                        {product.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.image}
                            alt=""
                            className="h-16 w-16 rounded-xl border border-white/50 object-cover shadow-sm"
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-xl bg-muted/60" />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium">{product.title}</p>
                            <Badge variant="secondary" className="glass-chip">
                              {product.status}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {product.vendor || product.product_type || '—'}
                            {variant?.sku ? ` · SKU ${variant.sku}` : ''}
                            {variant?.inventory_quantity != null
                              ? ` · stock ${variant.inventory_quantity}`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Input
                          className="glass-chip w-28"
                          defaultValue={variant?.price}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          className="glass-chip"
                          disabled={saving === product.id}
                          onClick={() => savePrice(product)}
                        >
                          Uložiť cenu
                        </Button>
                        <Button
                          size="sm"
                          disabled={saving === product.id}
                          onClick={() => toggleStatus(product)}
                        >
                          {product.status === 'active' || product.status === 'publish'
                            ? 'Draft'
                            : 'Publish'}
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <WpPagination
              page={page}
              totalPages={totalPages}
              total={total}
              perPage={PER_PAGE}
              onPageChange={(p) => {
                setPage(p)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
