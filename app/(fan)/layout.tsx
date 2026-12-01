'use client'

import { Suspense } from 'react'
import { FanAppShell } from '@/components/hive/FanAppShell'
import { PrototypeRouteProvider } from '@/components/hive/PrototypeRouteProvider'
import { usePrototype } from '@/lib/prototype-state'
import { useSession } from 'next-auth/react'
import { PublicChrome } from '@/components/nav/public-chrome'
import { useDemoSession } from '@/lib/demo-session'

function FanLayoutContent({ children }: { children: React.ReactNode }) {
  const { state } = usePrototype()
  const { status } = useSession()
  const demo = useDemoSession()
  if (!demo.ready || (status === 'loading' && !state.x.guest && !demo.active)) return <div className="min-h-dvh bg-page" role="status" aria-busy="true"><span className="sr-only">Loading your experience</span></div>
  if (state.x.guest || (status === 'unauthenticated' && !demo.active)) return <Suspense fallback={<div className="min-h-dvh">{children}</div>}><PublicChrome>{children}</PublicChrome></Suspense>

  return <FanAppShell>{children}</FanAppShell>
}

export default function FanLayout({ children }: { children: React.ReactNode }) {
  return <PrototypeRouteProvider><FanLayoutContent>{children}</FanLayoutContent></PrototypeRouteProvider>
}
