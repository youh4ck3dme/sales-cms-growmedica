'use client'

import { usePathname } from 'next/navigation'
import { SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/app-sidebar'

export function ClientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isLogin = pathname?.startsWith('/login')

  if (isLogin) {
    return <>{children}</>
  }

  return (
    <SidebarProvider>
      <div className="dash-atmosphere flex min-h-screen w-full">
        <AppSidebar />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </SidebarProvider>
  )
}
