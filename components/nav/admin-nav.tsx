'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  Banknote, Bell, ChevronDown, LayoutDashboard, Menu,
  Search, Settings, ShieldAlert, ShieldCheck, ScrollText, CreditCard, type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

const PRIMARY_NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/verification', label: 'Verify', icon: ShieldCheck },
  { href: '/admin/payouts', label: 'Payouts', icon: Banknote },
  { href: '/admin/disputes', label: 'Disputes', icon: CreditCard },
  { href: '/admin/reports', label: 'Reports', icon: Bell },
]

const PLATFORM_NAV = [
  { href: '/admin/search', label: 'Search', icon: Search },
  { href: '/admin/fraud', label: 'Fraud flags', icon: ShieldAlert },
  { href: '/admin/audit', label: 'Audit log', icon: ScrollText },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]
type NavItem = { href: string; label: string; icon: LucideIcon }

export function AdminNav() {
  const pathname = usePathname()
  const router = useRouter()
  const isActive = (href: string) => pathname === href || (href !== '/admin' && pathname.startsWith(href + '/'))
  const switchRole = (role: string) => {
    router.push(role === 'creator' ? '/dashboard' : role === 'fan' ? '/home' : '/admin')
  }

  const navLinks = (items: NavItem[]) => items.map(({ href, label, icon: Icon }) => (
    <Link
      key={href}
      href={href}
      aria-current={isActive(href) ? 'page' : undefined}
      className={cn(
        'flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm transition-colors',
        isActive(href) ? 'bg-soft font-semibold text-accent-deep' : 'text-ink hover:bg-soft/60'
      )}
    >
      <Icon size={17} aria-hidden="true" />
      {label}
    </Link>
  ))

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-surface px-4">
        <Link href="/admin" className="font-brand text-base font-extrabold tracking-tight text-accent-deep">
          Nectrr Hive<span className="text-accent">.</span>
        </Link>
        <div className="flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Switch role</span>
            <select
              aria-label="Switch role"
              value="admin"
              onChange={event => switchRole(event.target.value)}
              className="h-9 appearance-none rounded-full border border-line bg-surface py-0 pl-3 pr-8 text-xs font-semibold text-ink"
            >
              <option value="fan">Fan</option>
              <option value="creator">Creator</option>
              <option value="admin">Admin</option>
            </select>
            <ChevronDown size={13} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
          </label>
          <Sheet>
            <SheetTrigger asChild>
              <button type="button" aria-label="Open menu" className="grid size-9 place-items-center rounded-full border border-line bg-surface text-ink">
                <Menu size={18} />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(360px,calc(100vw-32px))] border-line bg-surface p-4 text-ink">
              <div className="mb-4">
                <SheetTitle>Admin account</SheetTitle>
                <SheetDescription>Appearance and session controls.</SheetDescription>
              </div>
              <div className="mb-4 flex min-h-11 items-center justify-between rounded-xl border border-line px-3">
                <span className="text-sm font-medium">Dark mode</span>
                <ThemeToggle />
              </div>
              <nav aria-label="Admin menu navigation" className="space-y-1 md:hidden">
                {[...PRIMARY_NAV, ...PLATFORM_NAV].map(({ href, label, icon: Icon }) => (
                  <SheetClose asChild key={href}>
                    <Link href={href} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm hover:bg-soft">
                      <Icon size={17} aria-hidden="true" />{label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
              <Button variant="ghost" className="mt-4 w-full justify-start" onClick={() => signOut({ redirectTo: '/' })}>
                Sign out
              </Button>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <nav aria-label="Admin navigation" className="fixed bottom-0 left-0 top-14 z-30 hidden w-[184px] flex-col border-r border-line bg-surface px-3 py-3 md:flex">
        <div className="space-y-1">{navLinks(PRIMARY_NAV)}</div>
        <div className="my-3 border-t border-line" />
        <div className="space-y-1">{navLinks(PLATFORM_NAV)}</div>
      </nav>
    </>
  )
}
