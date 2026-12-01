'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Globe, Radio, UserRound } from 'lucide-react'

const tabs = [
  ['/welcome', 'Explore', Home],
  ['/discover', 'Browse', Globe],
  ['/live', 'Live', Radio],
  ['/login', 'Log in', UserRound],
] as const

export function VisitorNav() {
  const pathname = usePathname()
  if (pathname === '/') return null

  return (
    <nav
      aria-label="Visitor navigation"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 flex h-16 w-full justify-around border-t border-line bg-surface"
    >
      {tabs.map(([href, label, Icon]) => {
        const active = pathname === href
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-w-14 flex-col items-center justify-center gap-1 text-xs transition-colors ${
              active ? 'font-bold text-accent' : 'text-muted'
            }`}
          >
            <Icon size={20} />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
