import type { ReactNode } from 'react'
import Link from 'next/link'
import { Hexagon } from 'lucide-react'

export function HiveWordmark({ href = '/' }: { href?: string }) {
  return <Link href={href} className="inline-flex items-center gap-2 whitespace-nowrap font-brand font-extrabold"><Hexagon size={22} className="text-accent" aria-hidden="true" /> Nectrr Hive</Link>
}

export function AppBar({ left, right, title }: { left?: ReactNode; right?: ReactNode; title?: string }) {
  return (
    <header className="sticky top-0 z-40 grid min-h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-line bg-surface px-4">
      <div className="justify-self-start">{left}</div>
      {title ? <h1 className="truncate text-center text-base font-bold">{title}</h1> : <span />}
      <div className="flex items-center gap-1 justify-self-end">{right}</div>
    </header>
  )
}
