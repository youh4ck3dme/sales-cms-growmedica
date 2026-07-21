'use client'

import { useEffect, useState } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Loader2, Sparkles } from 'lucide-react'
import { useTranslation } from '@/lib/use-translation'
import { clientApi } from '@/lib/client-api'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Order {
  id: string | number
  order_number?: string | number
  status: string
  date_created: string
  total: string
  currency?: string
  billing?: { first_name: string; last_name: string }
  line_items?: Array<{ id: string | number; name: string; quantity: number; total: string }>
}

export default function Orders() {
  const { t } = useTranslation('pages')
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [summary, setSummary] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | number | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await clientApi.getOrders({ limit: '100' })
      setOrders(data.orders || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chyba pri načítaní objednávok')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleGenerateEmail = async (order: Order) => {
    setSelectedId(order.id)
    setAiLoading(true)
    setEmailSuggestion(null)
    try {
      const res = await clientApi.mistral('generateEmail', {
        language: 'sk',
        customerName: `${order.billing?.first_name || ''} ${order.billing?.last_name || ''}`.trim(),
        context: `Objednávka #${order.order_number || order.id}, suma: ${order.total} ${order.currency || 'EUR'}`,
      })
      setEmailSuggestion(res.content)
    } catch (err) {
      setEmailSuggestion(err instanceof Error ? err.message : 'AI chyba')
    } finally {
      setAiLoading(false)
    }
  }

  const handleSummarize = async (order: Order) => {
    setSelectedId(order.id)
    setAiLoading(true)
    setSummary(null)
    try {
      const res = await clientApi.mistral('summarizeOrder', {
        language: 'sk',
        orderData: order,
      })
      setSummary(res.content)
    } catch (err) {
      setSummary(err instanceof Error ? err.message : 'AI chyba')
    } finally {
      setAiLoading(false)
    }
  }

  const handleStatusChange = async (order: Order, status: string) => {
    try {
      await clientApi.updateOrder(order.id, { status })
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update zlyhal')
    }
  }

  const getStatusColor = (status: string) => {
    if (['completed', 'paid'].includes(status)) return 'bg-green-100 text-green-800'
    if (['processing', 'partially_fulfilled'].includes(status)) return 'bg-blue-100 text-blue-800'
    if (['pending', 'authorized'].includes(status)) return 'bg-yellow-100 text-yellow-800'
    if (['cancelled', 'refunded', 'voided'].includes(status)) return 'bg-red-100 text-red-800'
    return 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />
      <div className="flex-1 p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('orders.title')}</h1>
          <p className="text-muted-foreground">Objednávky z commerce API (Shopify / Woo)</p>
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
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              {t('orders.noData')}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">#{order.order_number || order.id}</p>
                        <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {order.billing?.first_name} {order.billing?.last_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold">
                        {order.total} {order.currency || 'EUR'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.date_created).toLocaleDateString('sk-SK')}
                      </p>
                    </div>
                  </div>

                  {order.line_items && order.line_items.length > 0 && (
                    <div className="border-t pt-4 space-y-1">
                      {order.line_items.map((item) => (
                        <div key={item.id} className="text-sm text-muted-foreground flex justify-between">
                          <span>
                            {item.name} x{item.quantity}
                          </span>
                          <span>{item.total}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 border-t pt-4">
                    <Select onValueChange={(v) => handleStatusChange(order, v)}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Zmeniť status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">pending</SelectItem>
                        <SelectItem value="processing">processing</SelectItem>
                        <SelectItem value="completed">completed</SelectItem>
                        <SelectItem value="cancelled">cancelled</SelectItem>
                        <SelectItem value="paid">paid</SelectItem>
                      </SelectContent>
                    </Select>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleGenerateEmail(order)}
                          disabled={aiLoading && selectedId === order.id}
                        >
                          <Sparkles className="h-4 w-4 mr-2" />
                          AI E-mail
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Návrh e-mailu</DialogTitle>
                        </DialogHeader>
                        {aiLoading && selectedId === order.id ? (
                          <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        ) : (
                          <p className="text-sm whitespace-pre-wrap">{emailSuggestion}</p>
                        )}
                      </DialogContent>
                    </Dialog>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSummarize(order)}
                          disabled={aiLoading && selectedId === order.id}
                        >
                          AI Zhrnutie
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Zhrnutie objednávky</DialogTitle>
                        </DialogHeader>
                        {aiLoading && selectedId === order.id ? (
                          <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        ) : (
                          <p className="text-sm whitespace-pre-wrap">{summary}</p>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
