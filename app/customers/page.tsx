'use client'

import { useEffect, useState } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { AlertCircle, Loader2 } from 'lucide-react'
import { useTranslation } from '@/lib/use-translation'
import { clientApi } from '@/lib/client-api'

interface Customer {
  id: string | number
  first_name: string
  last_name: string
  email: string
  phone: string
  billing?: { city: string; country: string }
  orders_count?: number
  total_spent?: string
}

export default function Customers() {
  const { t } = useTranslation('pages')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    clientApi
      .getCustomers()
      .then((data) => setCustomers(data.customers || []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Chyba'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />
      <div className="flex-1 p-6 space-y-6 animate-fade-up">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('customers.title')}</h1>
          <p className="text-muted-foreground">Zákazníci z WooCommerce</p>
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
        ) : customers.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              {t('customers.noData')}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {customers.map((customer) => (
              <Card key={customer.id}>
                <CardContent className="pt-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <Avatar>
                      <AvatarFallback>
                        {(customer.first_name?.[0] || '?') + (customer.last_name?.[0] || '')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {customer.first_name} {customer.last_name}
                      </p>
                      <p className="text-sm text-muted-foreground">{customer.email}</p>
                      {customer.phone && (
                        <p className="text-sm text-muted-foreground">{customer.phone}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    {customer.billing?.city && <p>{customer.billing.city}</p>}
                    {customer.orders_count != null && (
                      <p className="text-muted-foreground">{customer.orders_count} obj.</p>
                    )}
                    {customer.total_spent && (
                      <p className="font-medium">{customer.total_spent}</p>
                    )}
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
