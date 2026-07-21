import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { isAdminEmail } from '@/lib/env'

/**
 * Cross-site iframe (storefront /dashboard → Sales CMS) needs SameSite=None.
 * Avoid __Host- cookie prefix (incompatible with SameSite=None).
 */
const secureCookie = {
  httpOnly: true,
  sameSite: 'none' as const,
  path: '/',
  secure: true,
  partitioned: true,
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = String(credentials?.email || '').trim().toLowerCase()
        const password = String(credentials?.password || '')
        const adminPassword = process.env.ADMIN_PASSWORD || ''

        if (!email || !password || !adminPassword) {
          return null
        }

        if (!isAdminEmail(email)) {
          return null
        }

        if (password !== adminPassword) {
          return null
        }

        return {
          id: email,
          email,
          name: email.split('@')[0],
        }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  cookies: {
    sessionToken: {
      name: '__Secure-authjs.session-token',
      options: secureCookie,
    },
    callbackUrl: {
      name: '__Secure-authjs.callback-url',
      options: secureCookie,
    },
    csrfToken: {
      name: '__Secure-authjs.csrf-token',
      options: secureCookie,
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.email) {
        token.email = user.email
        token.name = user.name
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = token.email as string
        session.user.name = (token.name as string) || session.user.email
      }
      return session
    },
    async authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl
      if (
        pathname.startsWith('/login') ||
        pathname.startsWith('/api/auth') ||
        pathname.startsWith('/api/health')
      ) {
        return true
      }
      return !!session?.user
    },
  },
  trustHost: true,
})
