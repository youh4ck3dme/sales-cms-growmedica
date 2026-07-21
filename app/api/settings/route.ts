import { NextResponse } from 'next/server'
import { requireSession } from '@/lib/auth-guard'
import { getAdminEmails, isWordPressConfigured, isWooConfigured, isMistralConfigured } from '@/lib/env'

/** Safe admin settings snapshot — never returns passwords/secrets. */
export async function GET() {
  const { session, error } = await requireSession()
  if (error) return error

  const emails = getAdminEmails()
  const me = (session!.user!.email || '').toLowerCase()

  return NextResponse.json({
    me: {
      email: session!.user!.email,
      name: session!.user!.name,
    },
    admins: emails.map((email) => ({
      email,
      role: 'admin',
      isYou: email === me,
    })),
    auth: {
      sharedPassword: Boolean(process.env.ADMIN_PASSWORD),
      note: 'Heslo je spoločné (ADMIN_PASSWORD v env). Zmena len cez Vercel / .env.local + redeploy.',
    },
    connections: {
      woo: isWooConfigured(),
      wordpressWrite: isWordPressConfigured(),
      mistral: isMistralConfigured(),
    },
  })
}
