'use client'

import { useEffect, useState } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Loader2 } from 'lucide-react'
import { clientApi } from '@/lib/client-api'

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
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState<string | number | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await clientApi.getProducts()
      setProducts(data.products || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chyba produktov')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const savePrice = async (product: Product) => {
    const key = String(product.id)
    const price = priceDrafts[key] || product.variants?.[0]?.price
    if (!price) return
    setSaving(product.id)
    try {
      await clientApi.updateProduct(product.id, { price })
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update zlyhal')
    } finally {
      setSaving(null)
    }
  }

  const toggleStatus = async (product: Product) => {
    const next = product.status === 'active' || product.status === 'publish' ? 'draft' : 'active'
    setSaving(product.id)
    try {
      await clientApi.updateProduct(product.id, { status: next })
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update zlyhal')
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />
      <div className="flex-1 p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Produkty</h1>
          <p className="text-muted-foreground">Katalóg, cena a publish status</p>
        </div>

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="flex items-center gap-2 pt-6">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-sm text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Žiadne produkty
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {products.map((product) => {
              const variant = product.variants?.[0]
              const key = String(product.id)
              return (
                <Card key={product.id}>
                  <CardContent className="pt-6 flex flex-col md:flex-row gap-4 md:items-center justify-between">
                    <div className="flex gap-4 items-start">
                      {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image}
                          alt=""
                          className="h-16 w-16 rounded object-cover border"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded bg-muted" />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{product.title}</p>
                          <Badge variant="secondary">{product.status}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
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
                        className="w-28"
                        defaultValue={variant?.price}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                        }
                      />
                      <Button
                        size="sm"
                        variant="outline"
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
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
