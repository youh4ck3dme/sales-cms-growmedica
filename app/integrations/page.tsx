'use client'

import { useEffect, useState } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Check, Loader2 } from 'lucide-react'
import { clientApi } from '@/lib/client-api'

type Health = {
  auth: boolean
  commerce: { provider: string; configured: boolean; reachable: boolean }
  shopify: boolean
  woo: boolean
  wp: { configured: boolean; reachable: boolean }
  mistral: boolean
}

export default function Integrations() {
  const [health, setHealth] = useState<Health | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    clientApi
      .getHealth()
      .then((data) => setHealth(data as unknown as Health))
      .catch((err) => setError(err instanceof Error ? err.message : 'Health check failed'))
      .finally(() => setLoading(false))
  }, [])

  const Status = ({ ok, label }: { ok: boolean; label: string }) => (
    <Badge variant={ok ? 'default' : 'secondary'} className="gap-1">
      {ok ? <Check className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
      {label}
    </Badge>
  )

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />
      <div className="flex-1 p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrácie</h1>
          <p className="text-muted-foreground">
            Stav serverových pripojení. Secrets sa nastavujú len cez env (Vercel / .env.local), nie v
            prehliadači.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : error ? (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6 text-sm text-red-700">{error}</CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Commerce ({health?.commerce.provider})
                  <Status
                    ok={Boolean(health?.commerce.reachable)}
                    label={health?.commerce.reachable ? 'OK' : 'Nedostupné'}
                  />
                </CardTitle>
                <CardDescription>
                  COMMERCE_PROVIDER={health?.commerce.provider}. Shopify: SHOPIFY_* · Woo: WOO_*
                </CardDescription>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Status ok={Boolean(health?.shopify)} label="Shopify configured" />
                <Status ok={Boolean(health?.woo)} label="Woo configured" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  WordPress
                  <Status
                    ok={Boolean(health?.wp.reachable)}
                    label={health?.wp.reachable ? 'OK' : 'Nedostupné'}
                  />
                </CardTitle>
                <CardDescription>WORDPRESS_BASE_URL + APP_USER + APP_PASSWORD</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Mistral AI
                  <Status ok={Boolean(health?.mistral)} label={health?.mistral ? 'Configured' : 'Missing'} />
                </CardTitle>
                <CardDescription>MISTRAL_API_KEY (server only)</CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Auth
                  <Status ok={Boolean(health?.auth)} label={health?.auth ? 'Ready' : 'Incomplete'} />
                </CardTitle>
                <CardDescription>AUTH_SECRET + ADMIN_EMAILS + ADMIN_PASSWORD</CardDescription>
              </CardHeader>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
