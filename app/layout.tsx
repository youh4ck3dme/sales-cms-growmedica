import type React from 'react'
import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { LanguageProvider } from '@/lib/language-context'
import { Providers } from '@/components/providers'
import { ClientShell } from '@/components/client-shell'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-jakarta',
})

export const metadata: Metadata = {
  title: 'GrowMedica Admin',
  description: 'GrowMedica Sales CMS dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sk" suppressHydrationWarning>
      <body className={`${jakarta.variable} font-sans antialiased`} style={{ fontFamily: 'var(--font-jakarta), ui-sans-serif, system-ui' }}>
        <Providers>
          <LanguageProvider>
            <ClientShell>{children}</ClientShell>
            <Toaster />
          </LanguageProvider>
        </Providers>
      </body>
    </html>
  )
}
