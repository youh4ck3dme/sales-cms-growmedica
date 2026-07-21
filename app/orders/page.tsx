'use client'

import type React from 'react'
import { useState, useEffect } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Loader2, Sparkles } from 'lucide-react'
import { useTranslation } from '@/lib/use-translation'
import { useIntegrationConfig } from '@/lib/use-integration-config'
import { wooCommerceConnector } from '@/lib/api-connectors/woocommerce'
import { useMistral } from '@/lib/use-mistral'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

interface Order {
  id: number
  order_number?: string
  status: string
  date_created: string
  total: string
  billing?: {
    first_name: string
    last_name: string
  }
  line_items?: Array<{
    id: number
    name: string
    quantity: number
    total: string
  }>
}

export default function Orders() {
  const { t } = useTranslation('pages')
  const { config } = useIntegrationConfig()
  const { generateEmail, loading: aiLoading } = useMistral()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null)

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true)
      setError(null)

      if (!config.woocommerce) {
        setError(t('messages.configureAPI'))
        setLoading(false)
        return
      }

      try {
        wooCommerceConnector.setConfig(config.woocommerce)
        const data = await wooCommerceConnector.getOrders({ per_page: 100, orderby: 'date', order: 'desc' })
        setOrders(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Chyba pri načítaní objednávok')
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [config.woocommerce, t])

  const handleGenerateEmail = async (order: Order) => {
    setSelectedOrder(order)
    const context = `Objednávka #${order.order_number} od ${order.billing?.first_name} ${order.billing?.last_name}, suma: ${order.total} EUR`
    const suggestion = await generateEmail(
      `${order.billing?.first_name} ${order.billing?.last_name}`,
      context,
    )
    setEmailSuggestion(suggestion)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'processing':
        return 'bg-blue-100 text-blue-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />

      <div className="flex-1 p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('orders.title')}</h1>
          <p className="text-muted-foreground">
            Spravujte svoje objednávky z WooCommerce
          </p>
        </div>

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="flex items-center gap-2 pt-6">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">{t('orders.noData')}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">#{order.order_number || order.id}</p>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {order.billing?.first_name} {order.billing?.last_name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold">{order.total} EUR</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.date_created).toLocaleDateString('sk-SK')}
                        </p>
                      </div>
                    </div>

                    {order.line_items && order.line_items.length > 0 && (
                      <div className="border-t pt-4">
                        <p className="text-sm font-medium mb-2">Položky:</p>
                        <div className="space-y-1">
                          {order.line_items.map((item) => (
                            <div key={item.id} className="text-sm text-muted-foreground flex justify-between">
                              <span>
                                {item.name} x{item.quantity}
                              </span>
                              <span>{item.total} EUR</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 border-t pt-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleGenerateEmail(order)}
                            disabled={aiLoading}
                          >
                            <Sparkles className="h-4 w-4 mr-2" />
                            AI E-mail
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>Návrh e-mailu</DialogTitle>
                          </DialogHeader>
                          {aiLoading ? (
                            <div className="flex items-center justify-center py-6">
                              <Loader2 className="h-6 w-6 animate-spin" />
                            </div>
                          ) : emailSuggestion ? (
                            <div className="space-y-4">
                              <div className="bg-muted p-4 rounded-lg max-h-96 overflow-y-auto">
                                <p className="text-sm whitespace-pre-wrap">{emailSuggestion}</p>
                              </div>
                              <Button className="w-full">Kopírovať</Button>
                            </div>
                          ) : null}
                        </DialogContent>
                      </Dialog>
                      <Button variant="outline" size="sm">
                        {t('common.edit')}
                      </Button>
                    </div>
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
