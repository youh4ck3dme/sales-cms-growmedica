'use client'

import { BarChart3, Contact, Home, Settings, Zap, ShoppingCart, BookOpen, Package, LogOut } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslation } from '@/lib/use-translation'
import { signOut, useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'

export function AppSidebar() {
  const pathname = usePathname()
  const { t } = useTranslation('navigation')
  const { data: session } = useSession()

  const menuItems = [
    { title: t('dashboard'), url: '/', icon: Home },
    { title: t('orders'), url: '/orders', icon: ShoppingCart },
    { title: t('products') || 'Produkty', url: '/products', icon: Package },
    { title: t('customers'), url: '/customers', icon: Contact },
    { title: t('blog'), url: '/blog', icon: BookOpen },
    { title: t('integrations'), url: '/integrations', icon: Zap },
    { title: t('settings'), url: '/settings', icon: Settings },
  ]

  const email = session?.user?.email || ''
  const initials = email.slice(0, 2).toUpperCase() || 'GM'

  return (
    <Sidebar className="border-r border-white/40 bg-white/35 backdrop-blur-2xl">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700/90 text-white shadow-[0_8px_20px_rgba(6,95,70,0.25)]">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-semibold tracking-tight">GrowMedica</span>
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Sales CMS
            </span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 px-2">
              {menuItems.map((item) => {
                const active = pathname === item.url
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className={
                        active
                          ? 'bg-white/70 shadow-sm backdrop-blur-md'
                          : 'hover:bg-white/45'
                      }
                    >
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="space-y-3 p-4">
        <div className="glass-chip flex items-center gap-3 rounded-2xl p-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-emerald-700/15 text-emerald-900">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium">{session?.user?.name || 'Admin'}</span>
            <span className="truncate text-xs text-muted-foreground">{email}</span>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="glass-chip w-full"
          onClick={() => signOut({ callbackUrl: '/login' })}
        >
          <LogOut className="mr-2 h-4 w-4" />
          {t('logout')}
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}
