'use client'

import { useEffect, useState } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DollarSign, ShoppingCart, Users, Package, Loader2, AlertCircle } from 'lucide-react'
import { clientApi } from '@/lib/client-api'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [kpis, setKpis] = useState<{
    monthlyRevenue: number
    orderCount: number
    customerCount: number
    recentOrders: any[]
    currency: string
  } | null>(null)

  useEffect(() => {
    clientApi
      .getKpis()
      .then((data) => setKpis(data.kpis))
      .catch((err) => setError(err instanceof Error ? err.message : 'Chyba KPI'))
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    {
      title: 'Mesačný obrat',
      value: kpis
        ? `${kpis.monthlyRevenue.toLocaleString('sk-SK', { maximumFractionDigits: 0 })} ${kpis.currency}`
        : '—',
      icon: DollarSign,
    },
    {
      title: 'Objednávky (mesiac)',
      value: kpis ? String(kpis.orderCount) : '—',
      icon: ShoppingCart,
    },
    {
      title: 'Zákazníci',
      value: kpis ? String(kpis.customerCount) : '—',
      icon: Users,
    },
    {
      title: 'Katalóg',
      value: 'Produkty',
      icon: Package,
      href: '/products',
    },
  ]

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        </div>

        {error && (
          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="flex items-center gap-2 pt-6">
              <AlertCircle className="h-5 w-5 text-amber-700" />
              <p className="text-sm text-amber-800">
                {error} — skontrolujte Shopify/Woo env a /integrations.
              </p>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Prehľad</TabsTrigger>
              <TabsTrigger value="recent">Posledné objednávky</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                  <Card key={stat.title}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                      <stat.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      {stat.href ? (
                        <Link href={stat.href} className="text-2xl font-bold hover:underline">
                          {stat.value}
                        </Link>
                      ) : (
                        <div className="text-2xl font-bold">{stat.value}</div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="recent" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Posledné objednávky</CardTitle>
                  <CardDescription>Z commerce providera (Shopify / Woo)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(kpis?.recentOrders || []).length === 0 ? (
                    <p className="text-muted-foreground text-sm">Žiadne objednávky</p>
                  ) : (
                    kpis!.recentOrders.map((order) => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between border-b pb-2 last:border-0"
                      >
                        <div>
                          <p className="font-medium">#{order.order_number || order.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {order.billing?.first_name} {order.billing?.last_name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            {order.total} {order.currency || 'EUR'}
                          </p>
                          <Badge variant="secondary">{order.status}</Badge>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  )
}
