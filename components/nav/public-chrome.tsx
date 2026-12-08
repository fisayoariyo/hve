'use client'

import Link from 'next/link'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Globe, Home, Radio, Search, Settings, ShieldAlert, ScrollText, UserRound } from 'lucide-react'
import { PublicNav } from '@/components/nav/public-nav'
import { LoginDialog, LoginDialogContext } from '@/components/nav/account-prompt'
import { FanAppShell } from '@/components/hive/FanAppShell'
import { PrototypeRouteProvider } from '@/components/hive/PrototypeRouteProvider'
import { useHiveAuth } from '@/lib/hive-auth'

const primaryLinks = [
  ['/welcome', 'Explore', Home],
  ['/discover', 'Browse', Globe],
  ['/live', 'Live', Radio],
  ['/login', 'Log in', UserRound],
] as const

const utilityLinks = [
  ['/discover?search=1', 'Search', Search],
  ['/login', 'Fraud flags', ShieldAlert],
  ['/login', 'Audit log', ScrollText],
  ['/login', 'Settings', Settings],
] as const

function Logo() {
  return <span className="text-[17px] font-extrabold tracking-tight"><span className="text-[#367BF5]">Nectrr</span>{' '}<span className="text-[#9448CA]">Hive</span><span className="text-[#F5A524]">.</span></span>
}

export function PublicChrome({ children, googleEnabled = false }: { children: React.ReactNode; googleEnabled?: boolean }) {
  const [loginOpen, setLoginOpen] = useState(false)
  const openLogin = () => setLoginOpen(true)
  const pathname = usePathname()
  const { isLoading, isAuthenticated } = useHiveAuth()
  const isArtistePage = /^\/[^/]+$/.test(pathname) &&
    !['/welcome', '/discover', '/live', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email'].includes(pathname)
  const isLanding = pathname === '/' ||
    isArtistePage ||
    /^\/[^/]+\/community$/.test(pathname)

  if (pathname === '/discover' && isAuthenticated) {
    if (isLoading) {
      return <div className="min-h-dvh bg-page" role="status" aria-busy="true"><span className="sr-only">Loading your experience</span></div>
    }

    return <PrototypeRouteProvider><FanAppShell>{children}</FanAppShell></PrototypeRouteProvider>
  }

  if (isLanding) {
    return (
      <>
        <header className="fixed left-0 right-0 top-0 z-40 hidden h-14 items-center justify-between border-b border-line bg-surface px-6 md:flex">
          <Link href="/welcome" aria-label="Nectrr Hive home"><Logo /></Link>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link href="/home" className="rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-white">Open app</Link>
            ) : (
              <>
                <button type="button" onClick={openLogin} className="rounded-full border border-ink px-4 py-2 text-[13px] font-semibold">Log in</button>
                <Link href="/register" className="rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-white">Sign up</Link>
              </>
            )}
          </div>
        </header>
        <PublicNav onLogin={openLogin} showBottomNav={false} />
        <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} googleEnabled={googleEnabled} />
        <LoginDialogContext.Provider value={openLogin}><main className="min-h-screen bg-page pb-0 pt-14 md:pb-0 md:pt-14">{children}</main></LoginDialogContext.Provider>
      </>
    )
  }

  return (
    <>
      <aside className="fixed bottom-0 left-0 top-14 z-40 hidden w-[214px] border-r border-line bg-surface md:flex md:flex-col">
        <nav aria-label="Visitor navigation" className="px-2 pt-2">
          {primaryLinks.map(([href, label, Icon]) => {
            const active = pathname === href
            return label === 'Log in' ? <button key={href} type="button" onClick={openLogin} className="mb-1 flex h-11 w-full items-center gap-3 rounded-r-full px-3 text-left text-[14px] font-semibold text-ink hover:bg-page"><Icon size={19}/>{label}</button> : <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`mb-1 flex h-11 items-center gap-3 rounded-r-full px-3 text-[14px] font-semibold ${active ? 'bg-soft text-accent-deep' : 'text-ink hover:bg-page'}`}><Icon size={19}/>{label}</Link>
          })}
        </nav>
        <nav aria-label="Visitor tools" className="mt-4 border-t border-line px-2 pt-3">
          {utilityLinks.map(([href, label, Icon]) => <Link key={label} href={href} aria-label={label === 'Search' ? label : `${label} - log in required`} className="mb-1 flex h-11 items-center gap-3 rounded-r-full px-3 text-[14px] font-semibold text-ink hover:bg-page"><Icon size={19}/>{label}</Link>)}
        </nav>
      </aside>
      <header className="fixed inset-x-0 top-0 z-50 hidden h-14 items-center justify-between gap-2 border-b border-line bg-surface px-5 md:flex">
        <Link href="/welcome" aria-label="Nectrr Hive home"><Logo /></Link>
        <div className="flex items-center gap-2">
        {isAuthenticated ? (
          <Link href="/home" className="rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-white">Open app</Link>
        ) : (
          <>
            <button type="button" onClick={openLogin} className="rounded-full border border-ink px-4 py-2 text-[13px] font-semibold">Log in</button>
            <Link href="/register" className="rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-white">Sign up</Link>
          </>
        )}
        </div>
      </header>
      <PublicNav onLogin={openLogin} />
      <LoginDialog open={loginOpen} onOpenChange={setLoginOpen} googleEnabled={googleEnabled} />
      <LoginDialogContext.Provider value={openLogin}><main className="min-h-screen bg-page pb-16 pt-14 md:ml-[214px] md:pb-0 md:pt-14">{children}</main></LoginDialogContext.Provider>
    </>
  )
}
