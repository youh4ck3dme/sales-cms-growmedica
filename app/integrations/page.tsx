'use client'

import type React from 'react'
import { useState, useEffect } from 'react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { AlertCircle, Check, Loader2, ExternalLink } from 'lucide-react'
import { useTranslation } from '@/lib/use-translation'
import { useIntegrationConfig } from '@/lib/use-integration-config'
import { wooCommerceConnector } from '@/lib/api-connectors/woocommerce'
import { wordPressConnector } from '@/lib/api-connectors/wordpress'
import { mistralConnector } from '@/lib/api-connectors/mistral'

export default function Integrations() {
  const { t } = useTranslation('pages')
  const { config, updateConfig, getStatus } = useIntegrationConfig()
  const [status, setStatus] = useState(getStatus())
  const [testing, setTesting] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<{ [key: string]: boolean }>({})

  // WooCommerce form state
  const [wcForm, setWcForm] = useState({
    storeUrl: config.woocommerce?.storeUrl || '',
    consumerKey: config.woocommerce?.consumerKey || '',
    consumerSecret: config.woocommerce?.consumerSecret || '',
  })

  // WordPress form state
  const [wpForm, setWpForm] = useState({
    siteUrl: config.wordpress?.siteUrl || '',
    username: config.wordpress?.username || '',
    password: config.wordpress?.password || '',
  })

  // Mistral form state
  const [mistralForm, setMistralForm] = useState({
    apiKey: config.mistral?.apiKey || '',
  })

  useEffect(() => {
    setStatus(getStatus())
  }, [config, getStatus])

  const handleWooCommerceConnect = () => {
    updateConfig({
      woocommerce: {
        storeUrl: wcForm.storeUrl,
        consumerKey: wcForm.consumerKey,
        consumerSecret: wcForm.consumerSecret,
      },
    })
  }

  const handleWordPressConnect = () => {
    updateConfig({
      wordpress: {
        siteUrl: wpForm.siteUrl,
        username: wpForm.username,
        password: wpForm.password,
      },
    })
  }

  const handleMistralConnect = () => {
    updateConfig({
      mistral: {
        apiKey: mistralForm.apiKey,
      },
    })
  }

  const testWooCommerceConnection = async () => {
    setTesting('woocommerce')
    try {
      wooCommerceConnector.setConfig({
        storeUrl: wcForm.storeUrl,
        consumerKey: wcForm.consumerKey,
        consumerSecret: wcForm.consumerSecret,
      })
      const result = await wooCommerceConnector.testConnection()
      setTestResult((prev) => ({ ...prev, woocommerce: result }))
    } catch (error) {
      setTestResult((prev) => ({ ...prev, woocommerce: false }))
    } finally {
      setTesting(null)
    }
  }

  const testWordPressConnection = async () => {
    setTesting('wordpress')
    try {
      wordPressConnector.setConfig({
        siteUrl: wpForm.siteUrl,
        username: wpForm.username,
        password: wpForm.password,
      })
      const result = await wordPressConnector.testConnection()
      setTestResult((prev) => ({ ...prev, wordpress: result }))
    } catch (error) {
      setTestResult((prev) => ({ ...prev, wordpress: false }))
    } finally {
      setTesting(null)
    }
  }

  const testMistralConnection = async () => {
    setTesting('mistral')
    try {
      mistralConnector.setConfig({
        apiKey: mistralForm.apiKey,
      })
      const result = await mistralConnector.testConnection()
      setTestResult((prev) => ({ ...prev, mistral: result }))
    } catch (error) {
      setTestResult((prev) => ({ ...prev, mistral: false }))
    } finally {
      setTesting(null)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />

      <div className="flex-1 p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('integrations.title')}</h1>
          <p className="text-muted-foreground">
            {t('common.configuration')} WordPress, WooCommerce a Mistral AI
          </p>
        </div>

        <div className="grid gap-6">
          {/* WooCommerce */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span>WooCommerce</span>
                    <Badge variant={status.woocommerce ? 'default' : 'secondary'}>
                      {status.woocommerce ? t('integrations.connected') : t('integrations.disconnected')}
                    </Badge>
                  </CardTitle>
                  <CardDescription>Synchronizácia produktov, objednávok a zákazníkov</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant={status.woocommerce ? 'outline' : 'default'}>
                    {status.woocommerce ? 'Zmeniť' : t('integrations.configure')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>WooCommerce {t('integrations.configure')}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>{t('integrations.apiUrl')}</Label>
                      <Input
                        placeholder="https://example.com"
                        value={wcForm.storeUrl}
                        onChange={(e) => setWcForm({ ...wcForm, storeUrl: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Consumer Key</Label>
                      <Input
                        placeholder="ck_..."
                        value={wcForm.consumerKey}
                        onChange={(e) => setWcForm({ ...wcForm, consumerKey: e.target.value })}
                        type="password"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Consumer Secret</Label>
                      <Input
                        placeholder="cs_..."
                        value={wcForm.consumerSecret}
                        onChange={(e) => setWcForm({ ...wcForm, consumerSecret: e.target.value })}
                        type="password"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={testWooCommerceConnection}
                        disabled={testing === 'woocommerce'}
                      >
                        {testing === 'woocommerce' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {t('integrations.testConnection')}
                      </Button>
                      {testResult.woocommerce !== undefined && (
                        <span className="flex items-center text-sm">
                          {testResult.woocommerce ? (
                            <Check className="h-4 w-4 text-green-600 mr-1" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-red-600 mr-1" />
                          )}
                          {testResult.woocommerce ? 'OK' : 'Chyba'}
                        </span>
                      )}
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleWooCommerceConnect}>Uložiť</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          {/* WordPress */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span>WordPress</span>
                    <Badge variant={status.wordpress ? 'default' : 'secondary'}>
                      {status.wordpress ? t('integrations.connected') : t('integrations.disconnected')}
                    </Badge>
                  </CardTitle>
                  <CardDescription>Správa článkov a obsahu blogu</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant={status.wordpress ? 'outline' : 'default'}>
                    {status.wordpress ? 'Zmeniť' : t('integrations.configure')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>WordPress {t('integrations.configure')}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>{t('integrations.apiUrl')}</Label>
                      <Input
                        placeholder="https://example.com"
                        value={wpForm.siteUrl}
                        onChange={(e) => setWpForm({ ...wpForm, siteUrl: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Používateľ</Label>
                      <Input
                        placeholder="admin"
                        value={wpForm.username}
                        onChange={(e) => setWpForm({ ...wpForm, username: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Heslo</Label>
                      <Input
                        placeholder="••••••••"
                        value={wpForm.password}
                        onChange={(e) => setWpForm({ ...wpForm, password: e.target.value })}
                        type="password"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={testWordPressConnection}
                        disabled={testing === 'wordpress'}
                      >
                        {testing === 'wordpress' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {t('integrations.testConnection')}
                      </Button>
                      {testResult.wordpress !== undefined && (
                        <span className="flex items-center text-sm">
                          {testResult.wordpress ? (
                            <Check className="h-4 w-4 text-green-600 mr-1" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-red-600 mr-1" />
                          )}
                          {testResult.wordpress ? 'OK' : 'Chyba'}
                        </span>
                      )}
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleWordPressConnect}>Uložiť</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          {/* Mistral AI */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span>Mistral AI</span>
                    <Badge variant={status.mistral ? 'default' : 'secondary'}>
                      {status.mistral ? t('integrations.connected') : t('integrations.disconnected')}
                    </Badge>
                  </CardTitle>
                  <CardDescription>Generovanie obsahu a analýza dát s AI</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant={status.mistral ? 'outline' : 'default'}>
                    {status.mistral ? 'Zmeniť' : t('integrations.configure')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Mistral AI {t('integrations.configure')}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>{t('integrations.apiKey')}</Label>
                      <Input
                        placeholder="sk-..."
                        value={mistralForm.apiKey}
                        onChange={(e) => setMistralForm({ ...mistralForm, apiKey: e.target.value })}
                        type="password"
                      />
                      <p className="text-xs text-muted-foreground">
                        Získajte na console.mistral.ai
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={testMistralConnection}
                        disabled={testing === 'mistral'}
                      >
                        {testing === 'mistral' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {t('integrations.testConnection')}
                      </Button>
                      {testResult.mistral !== undefined && (
                        <span className="flex items-center text-sm">
                          {testResult.mistral ? (
                            <Check className="h-4 w-4 text-green-600 mr-1" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-red-600 mr-1" />
                          )}
                          {testResult.mistral ? 'OK' : 'Chyba'}
                        </span>
                      )}
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleMistralConnect}>Uložiť</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
