'use client'

import type React from 'react'
import { useState, useEffect } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { AlertCircle, Loader2 } from 'lucide-react'
import { useTranslation } from '@/lib/use-translation'
import { useIntegrationConfig } from '@/lib/use-integration-config'
import { wooCommerceConnector } from '@/lib/api-connectors/woocommerce'

interface Customer {
  id: number
  first_name: string
  last_name: string
  email: string
  phone: string
  billing?: {
    city: string
    country: string
  }
  date_created: string
}

export default function Customers() {
  const { t } = useTranslation('pages')
  const { config } = useIntegrationConfig()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true)
      setError(null)

      if (!config.woocommerce) {
        setError(t('messages.configureAPI'))
        setLoading(false)
        return
      }

      try {
        wooCommerceConnector.setConfig(config.woocommerce)
        const data = await wooCommerceConnector.getCustomers({ per_page: 100 })
        setCustomers(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Chyba pri načítaní zákazníkov')
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [config.woocommerce, t])

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />

      <div className="flex-1 p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('customers.title')}</h1>
          <p className="text-muted-foreground">
            Spravujte svojich zákazníkov z WooCommerce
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
        ) : customers.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">{t('customers.noData')}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {customers.map((customer) => (
              <Card key={customer.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          {customer.first_name[0]}
                          {customer.last_name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">
                          {customer.first_name} {customer.last_name}
                        </p>
                        <p className="text-sm text-muted-foreground">{customer.email}</p>
                        {customer.phone && (
                          <p className="text-sm text-muted-foreground">{customer.phone}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      {customer.billing?.city && (
                        <div>
                          <p className="text-sm text-muted-foreground">Mesto</p>
                          <p className="font-medium">{customer.billing.city}</p>
                        </div>
                      )}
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
