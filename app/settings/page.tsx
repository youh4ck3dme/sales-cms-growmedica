'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { signOut, useSession } from 'next-auth/react'
import { Topbar } from '@/components/topbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  User,
  Bell,
  Shield,
  Users,
  Zap,
  Loader2,
  AlertCircle,
  LogOut,
  ExternalLink,
  Check,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useLanguage } from '@/lib/language-context'
import { clientApi } from '@/lib/client-api'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const PREFS_KEY = 'gm-sales-cms-admin-prefs'

type Prefs = {
  displayName: string
  notifyOrders: boolean
  notifyHealth: boolean
  notifyBlog: boolean
}

const defaultPrefs: Prefs = {
  displayName: '',
  notifyOrders: true,
  notifyHealth: true,
  notifyBlog: false,
}

function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (!raw) return defaultPrefs
    return { ...defaultPrefs, ...JSON.parse(raw) }
  } catch {
    return defaultPrefs
  }
}

function savePrefs(prefs: Prefs) {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
}

type SettingsPayload = {
  me: { email?: string | null; name?: string | null }
  admins: Array<{ email: string; role: string; isYou: boolean }>
  auth: { sharedPassword: boolean; note: string }
  connections: { woo: boolean; wordpressWrite: boolean; mistral: boolean }
}

export default function Settings() {
  const { toast } = useToast()
  const { data: session } = useSession()
  const { language, setLanguage } = useLanguage()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<SettingsPayload | null>(null)
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs)

  useEffect(() => {
    setPrefs(loadPrefs())
    clientApi
      .getSettings()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Chyba nastavení'))
      .finally(() => setLoading(false))
  }, [])

  const email = data?.me.email || session?.user?.email || ''
  const initials = email.slice(0, 2).toUpperCase() || 'GM'

  const handleSaveProfile = () => {
    savePrefs(prefs)
    toast({
      title: 'Uložené',
      description: 'Profil a jazyk sú uložené v tomto prehliadači.',
    })
  }

  const handleSaveNotifications = () => {
    savePrefs(prefs)
    toast({
      title: 'Preferencie uložené',
      description: 'Notifikácie sú zatiaľ lokálne (e-mailový dispatch príde neskôr).',
    })
  }

  const Status = ({ ok, label }: { ok: boolean; label: string }) => (
    <Badge variant={ok ? 'default' : 'secondary'} className="gap-1">
      {ok ? <Check className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
      {label}
    </Badge>
  )

  return (
    <div className="flex min-h-screen flex-col">
      <Topbar />
      <div className="flex-1 space-y-6 p-6 animate-fade-up">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Nastavenia</h1>
          <p className="text-muted-foreground">
            Admin účet, prístupy a preferencie GrowMedica Sales CMS
          </p>
        </div>

        {error && (
          <Card className="border-red-200/60 bg-red-50/70">
            <CardContent className="flex items-center gap-2 pt-6 text-sm text-red-700">
              <AlertCircle className="h-5 w-5" />
              {error}
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-5">
              <TabsTrigger value="profile" className="gap-2">
                <User className="h-4 w-4" />
                Profil
              </TabsTrigger>
              <TabsTrigger value="team" className="gap-2">
                <Users className="h-4 w-4" />
                Admini
              </TabsTrigger>
              <TabsTrigger value="security" className="gap-2">
                <Shield className="h-4 w-4" />
                Bezpečnosť
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-2">
                <Bell className="h-4 w-4" />
                Notifikácie
              </TabsTrigger>
              <TabsTrigger value="connections" className="gap-2">
                <Zap className="h-4 w-4" />
                Pripojenia
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Profil</CardTitle>
                  <CardDescription>
                    Údaje z Auth.js session. Display name sa ukladá lokálne v prehliadači.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16 border border-white/50">
                      <AvatarFallback className="bg-emerald-700/15 text-lg text-emerald-900">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{prefs.displayName || data?.me.name || 'Admin'}</p>
                      <p className="text-sm text-muted-foreground">{email}</p>
                      <Badge variant="secondary" className="mt-2">
                        Admin
                      </Badge>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="displayName">Zobrazované meno</Label>
                      <Input
                        id="displayName"
                        value={prefs.displayName}
                        placeholder={data?.me.name || 'Admin'}
                        onChange={(e) => setPrefs((p) => ({ ...p, displayName: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail</Label>
                      <Input id="email" value={email} disabled />
                    </div>
                  </div>

                  <div className="space-y-2 max-w-xs">
                    <Label>Jazyk UI</Label>
                    <Select
                      value={language}
                      onValueChange={(v) => setLanguage(v as 'sk' | 'en')}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sk">Slovenčina</SelectItem>
                        <SelectItem value="en">English</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button onClick={handleSaveProfile}>Uložiť profil</Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="team" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Admini s prístupom</CardTitle>
                  <CardDescription>
                    Zoznam z <code className="text-xs">ADMIN_EMAILS</code>. Všetci zdieľajú jedno{' '}
                    <code className="text-xs">ADMIN_PASSWORD</code>. Pozvánky / role per user prídu s
                    DB neskôr.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {(data?.admins.length || 0) === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Žiadni admini v env — nastav ADMIN_EMAILS na Verceli.
                    </p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>E-mail</TableHead>
                          <TableHead>Rola</TableHead>
                          <TableHead>Stav</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data!.admins.map((admin) => (
                          <TableRow key={admin.email}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback>
                                    {admin.email.slice(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{admin.email}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{admin.role}</Badge>
                            </TableCell>
                            <TableCell>
                              {admin.isYou ? (
                                <Badge className="bg-emerald-100 text-emerald-800">Vy</Badge>
                              ) : (
                                <Badge variant="outline">Povolený</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                  <p className="mt-4 text-xs text-muted-foreground">
                    Pridať admina: doplň e-mail do ADMIN_EMAILS (čiarkou) → Vercel → Redeploy.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Heslo</CardTitle>
                  <CardDescription>{data?.auth.note}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Status
                      ok={Boolean(data?.auth.sharedPassword)}
                      label={data?.auth.sharedPassword ? 'ADMIN_PASSWORD nastavené' : 'Chýba heslo'}
                    />
                  </div>
                  <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                    <li>Vercel → Project → Settings → Environment Variables</li>
                    <li>
                      Zmeň <code className="text-xs">ADMIN_PASSWORD</code> (production + preview)
                    </li>
                    <li>Redeploy Sales CMS</li>
                  </ol>
                  <Button variant="outline" asChild>
                    <a
                      href="https://vercel.com/h4ck3d/sales-crm-design-h4ck3d/settings/environment-variables"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Otvoriť Vercel env
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Relácia</CardTitle>
                  <CardDescription>Aktuálne prihlásenie v tomto prehliadači</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{email}</p>
                    <p className="text-sm text-muted-foreground">Auth.js JWT session</p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => signOut({ callbackUrl: '/login' })}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Odhlásiť sa
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Preferencie upozornení</CardTitle>
                  <CardDescription>
                    Zatiaľ lokálne v prehliadači. E-mailový dispatch (Woo webhook) príde neskôr.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <Label>Nové objednávky</Label>
                      <p className="text-sm text-muted-foreground">WooCommerce order created</p>
                    </div>
                    <Switch
                      checked={prefs.notifyOrders}
                      onCheckedChange={(v) => setPrefs((p) => ({ ...p, notifyOrders: v }))}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <Label>Health / výpadky</Label>
                      <p className="text-sm text-muted-foreground">Woo / WP / Mistral down</p>
                    </div>
                    <Switch
                      checked={prefs.notifyHealth}
                      onCheckedChange={(v) => setPrefs((p) => ({ ...p, notifyHealth: v }))}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <Label>Blog drafty</Label>
                      <p className="text-sm text-muted-foreground">AI / WordPress draft ready</p>
                    </div>
                    <Switch
                      checked={prefs.notifyBlog}
                      onCheckedChange={(v) => setPrefs((p) => ({ ...p, notifyBlog: v }))}
                    />
                  </div>
                  <Button onClick={handleSaveNotifications}>Uložiť preferencie</Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="connections" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pripojenia</CardTitle>
                  <CardDescription>
                    Secrets len cez env. Detailný health je na stránke Integrácie.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Status ok={Boolean(data?.connections.woo)} label="WooCommerce" />
                    <Status
                      ok={Boolean(data?.connections.wordpressWrite)}
                      label="WP zápis (App Password)"
                    />
                    <Status ok={Boolean(data?.connections.mistral)} label="Mistral AI" />
                    <Status ok={Boolean(data?.auth.sharedPassword)} label="Auth" />
                  </div>
                  <Button asChild>
                    <Link href="/integrations">
                      Otvoriť Integrácie
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  )
}
