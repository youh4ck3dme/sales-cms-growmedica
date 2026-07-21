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
    <Sidebar className="border-r">
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
            <BarChart3 className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold">GrowMedica</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={pathname === item.url}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 space-y-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium truncate">{session?.user?.name || 'Admin'}</span>
            <span className="text-xs text-muted-foreground truncate">{email}</span>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => signOut({ callbackUrl: '/login' })}
        >
          <LogOut className="h-4 w-4 mr-2" />
          {t('logout')}
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}
