'use client'

import { useEffect, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

const HERO_VIDEO =
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/hero-amber-z3hBWww4xrjdc1lZKN6ilsHl9FdPSH.mp4'

function safeCallbackPath(raw: string | null): string {
  if (!raw) return '/'
  // Only allow relative paths (avoid open redirect)
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw
  try {
    const u = new URL(raw)
    if (typeof window !== 'undefined' && u.origin === window.location.origin) {
      return u.pathname + u.search + u.hash || '/'
    }
  } catch {
    /* ignore */
  }
  return '/'
}

export default function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = safeCallbackPath(searchParams.get('callbackUrl'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [embedded, setEmbedded] = useState(false)

  useEffect(() => {
    try {
      setEmbedded(window.self !== window.top)
    } catch {
      setEmbedded(true)
    }
  }, [])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
      callbackUrl,
    })

    setLoading(false)

    if (result?.error) {
      setError('Neplatné prihlasovacie údaje alebo e-mail nie je v ADMIN_EMAILS.')
      return
    }

    // Full navigation keeps session cookie + stays inside storefront iframe
    if (embedded) {
      window.location.assign(callbackUrl)
      return
    }

    router.push(callbackUrl)
    router.refresh()
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 z-0 h-full w-full object-cover"
        src={HERO_VIDEO}
      />
      <div className="absolute inset-0 z-[1] bg-gradient-to-br from-emerald-950/35 via-black/25 to-emerald-900/40" />
      <div className="absolute inset-x-0 bottom-0 z-[1] h-1/2 bg-gradient-to-t from-black/50 to-transparent" />

      <Card className="relative z-10 w-full max-w-md animate-fade-up border-white/40 bg-white/55 shadow-[0_20px_60px_rgba(0,0,0,0.25)] backdrop-blur-xl">
        <CardHeader className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.16em] text-emerald-900/70">
            GrowMedica · Sales CMS
          </p>
          <CardTitle className="text-2xl font-semibold tracking-tight">Prihlásenie</CardTitle>
          <CardDescription>
            {embedded
              ? 'Prihlásenie do admin dashboardu (vložené v obchode)'
              : 'Admin dashboard — WooCommerce + WordPress'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/70"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Heslo</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white/70"
                required
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Prihlásiť sa do dashboardu
            </Button>
            {embedded && (
              <p className="text-center text-xs text-muted-foreground">
                Po prihlásení ostaneš v dashboard iframe na storefronte.
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
