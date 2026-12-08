'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import { Globe, Home, Radio, UserRound } from 'lucide-react'

export function PublicNav({ onLogin, showBottomNav = true }: { onLogin?: () => void; showBottomNav?: boolean }) {
  const { data: session } = useSession()
  const pathname = usePathname()

  const getHomeLink = () => {
    if (!session?.user) return '/'
    const role = (session.user as any)?.role
    if (role === 'ARTISTE') return '/dashboard'
    if (role === 'ADMIN') return '/admin'
    return '/home'
  }

  if (session?.user) getHomeLink()
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 h-14 border-b border-line bg-surface md:hidden">
        <div className="mx-auto flex h-full max-w-[480px] items-center justify-between px-4">
          <Link href="/welcome" className="text-[19px] font-extrabold tracking-tight"><span className="text-[#367BF5]">Nectrr</span>{' '}<span className="text-[#9448CA]">Hive</span><span className="text-[#F5A524]">.</span></Link>
          <div className="flex gap-2">
            {onLogin ? <button type="button" onClick={onLogin} className="rounded-full border border-ink px-4 py-2 text-[13px] font-semibold">Log in</button> : <Link href="/login" className="rounded-full border border-ink px-4 py-2 text-[13px] font-semibold">Log in</Link>}
            <Link href="/register" className="rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-white">Sign up</Link>
          </div>
        </div>
      </header>
      {showBottomNav && (
        <nav aria-label="Visitor navigation" className="fixed inset-x-0 bottom-0 z-40 mx-auto flex h-16 w-full max-w-[480px] items-center justify-around border-t border-line bg-surface md:hidden">
          {([
            ['/welcome', 'Explore', Home],
            ['/discover', 'Browse', Globe],
            ['/live', 'Live', Radio],
            ['/login', 'Log in', UserRound],
          ] as const).map(([href, label, Icon]) => {
            const active = pathname === href
            return label === 'Log in' && onLogin ? <button key={href} type="button" onClick={onLogin} className="flex min-h-11 min-w-14 flex-col items-center justify-center gap-1 text-xs text-muted"><Icon size={21}/>{label}</button> : <Link key={href} href={href} className={`flex min-h-11 min-w-14 flex-col items-center justify-center gap-1 text-xs ${active ? 'font-bold text-accent' : 'text-muted'}`}><Icon size={21}/>{label}</Link>
          })}
        </nav>
      )}
    </>
  )
}
