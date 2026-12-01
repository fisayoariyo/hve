'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, PlusCircle, Disc3, Users, Crown, Radio,
  BarChart3, ShoppingBag, Calendar, Megaphone, Palette, Settings,
  Wallet, MessageSquare, Bot, Shield, Hexagon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { AccountMenu } from '@/components/hive/AccountMenu'

// Grouped for sidebar sections
const NAV_GROUPS = [
  {
    label: 'Main',
    items: [
      { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
      { href: '/dashboard/create', label: 'Create', icon: PlusCircle },
      { href: '/dashboard/releases', label: 'Releases', icon: Disc3 },
      { href: '/dashboard/live', label: 'Live Studio', icon: Radio },
      { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Community',
    items: [
      { href: '/dashboard/community', label: 'Community', icon: Users },
      { href: '/dashboard/members', label: 'Members', icon: Users },
      { href: '/dashboard/memberships', label: 'Memberships', icon: Crown },
      { href: '/dashboard/inbox', label: 'Inbox', icon: MessageSquare },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { href: '/dashboard/store', label: 'Store', icon: ShoppingBag },
      { href: '/dashboard/events', label: 'Events', icon: Calendar },
      { href: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
      { href: '/dashboard/scouts', label: 'Scouts', icon: Shield },
      { href: '/dashboard/marketing', label: 'Marketing', icon: Megaphone },
    ],
  },
  {
    label: 'Settings',
    items: [
      { href: '/dashboard/jenny', label: 'Jenny AI', icon: Bot },
      { href: '/dashboard/branding', label: 'Branding', icon: Palette },
      { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ],
  },
]

// Flat list for mobile bottom bar (most important 5)
const MOBILE_TABS = [
  { href: '/dashboard', label: 'Stats', icon: LayoutDashboard },
  { href: '/dashboard/create', label: 'Create', icon: PlusCircle },
  { href: '/dashboard/live', label: 'Live', icon: Radio },
  { href: '/dashboard/inbox', label: 'Inbox', icon: MessageSquare },
  { href: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
]

export function DashboardNav() {
  const pathname = usePathname()
  const isActive = (href: string) =>
    pathname === href || (href !== '/dashboard' && pathname.startsWith(href + '/'))

  return (
    <>
      {/* ── Top header (all screen sizes) ── */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-surface px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-brand font-bold">
          <Hexagon size={22} className="text-accent" /> Nectrr Hive
        </Link>
        <div className="flex items-center gap-2">
          <AccountMenu creator />
        </div>
      </header>

      {/* ── Desktop sidebar (md+) ── */}
      <nav
        aria-label="Creator navigation"
        className="hidden md:flex fixed top-14 left-0 bottom-0 z-30 w-[220px] flex-col overflow-y-auto border-r border-line bg-surface py-4 gap-5"
      >
        {NAV_GROUPS.map(group => (
          <div key={group.label} className="px-3">
            <p className="mb-1 px-2 text-[10px] font-extrabold uppercase tracking-wider text-muted">
              {group.label}
            </p>
            {group.items.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive(href)
                    ? 'bg-soft text-accent-deep'
                    : 'text-muted hover:bg-soft/50 hover:text-ink'
                )}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      {/* ── Mobile bottom bar (5 key tabs) ── */}
      <nav
        aria-label="Quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-line bg-surface"
      >
        {MOBILE_TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 text-[10px]',
                active ? 'font-bold text-accent' : 'text-muted'
              )}
            >
              <Icon size={19} aria-hidden="true" />
              {label}
            </Link>
          )
        })}
      </nav>
    </>
  )
}

