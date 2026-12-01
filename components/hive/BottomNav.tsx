'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BookOpen, ShoppingBag, Radio, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/library', label: 'Library', icon: BookOpen },
  { href: '/store', label: 'Store', icon: ShoppingBag },
  { href: '/live', label: 'Live', icon: Radio },
  { href: '/profile', label: 'Me', icon: User },
]

export function BottomNav() {
  const pathname = usePathname()
  return (
    <>
    <nav aria-label="Fan navigation" className="fixed inset-x-0 bottom-0 z-40 mx-auto flex h-16 w-full max-w-[480px] items-center justify-around border-t border-line bg-surface">
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + '/')
        return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={cn('flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 text-xs', active ? 'font-medium text-accent' : 'text-muted')}><Icon size={23} aria-hidden="true" />{label}</Link>
      })}
    </nav>
    </>
  )
}
