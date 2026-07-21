"use client"

import { Search, Bell } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useTranslation } from "@/lib/use-translation"
import { useSession, signOut } from "next-auth/react"
import Link from "next/link"

export function Topbar() {
  const { t } = useTranslation('common')
  const { data: session } = useSession()
  const email = session?.user?.email || ''
  const initials = email.slice(0, 2).toUpperCase() || 'GM'
  
  return (
    <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/40 bg-white/35 px-6 py-4 backdrop-blur-xl">
      <div className="flex max-w-md flex-1 items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder={t('search')} className="glass-chip pl-10" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <LanguageSwitcher />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="glass-chip relative rounded-full">
              <Bell className="h-4 w-4" />
              <Badge className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center p-0 text-[10px]">
                3
              </Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 border-white/50 bg-white/90 backdrop-blur-xl">
            <DropdownMenuLabel>Notifikácie</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium">Woo katalóg sync</p>
                <p className="text-xs text-muted-foreground">Produkty sa načítavajú po 50 na stránku</p>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
              <Avatar className="h-9 w-9 border border-white/60">
                <AvatarFallback className="bg-emerald-700/15 text-emerald-900">{initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="border-white/50 bg-white/90 backdrop-blur-xl">
            <DropdownMenuLabel>{email || 'Účet'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings">Nastavenia</Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: '/login' })}>
              Odhlásiť
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
