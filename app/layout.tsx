import type React from 'react'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { LanguageProvider } from '@/lib/language-context'
import { Providers } from '@/components/providers'
import { ClientShell } from '@/components/client-shell'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'GrowMedica Admin',
  description: 'GrowMedica Sales CMS dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sk" suppressHydrationWarning>
      <body className={inter.className}>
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
