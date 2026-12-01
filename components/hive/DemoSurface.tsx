'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { usePrototype } from '@/lib/prototype-state'

const emptyScreens: Record<string, [string, string, string]> = {
  '/library': ['Your library is empty', 'Find your first drop', '/store'],
  '/tickets': ['No tickets yet', 'Explore events', '/events'],
  '/events': ['No upcoming events', 'Discover communities', '/discover'],
  '/dashboard/releases': ['No products yet', 'Add your first product', '/dashboard/create/release'],
  '/dashboard/inbox': ['No messages yet', 'View your members', '/dashboard/members'],
  '/dashboard/members': ['No members yet', 'Share your community', '/dashboard/community'],
  '/dashboard/scouts': ['No scouts yet', 'Set up your scout programme', '/dashboard/scouts'],
}

export function DemoSurface({ children }: { children: ReactNode }) {
  const { state, setPreview } = usePrototype()
  const path = usePathname()
  const empty = state.x.empty && emptyScreens[path]
  return <>
    {state.x.offline && <div role="status" className="mb-4 rounded-xl bg-ink p-3 text-sm text-surface">You&apos;re offline. Changes stay in this demo.</div>}
    {empty ? <section className="grid min-h-64 place-content-center gap-4 p-5 text-center">
      <h1 className="text-xl font-bold">{empty[0]}</h1>
      <Link className="rounded-full bg-accent px-5 py-3 font-semibold text-white" href={empty[2]} onClick={() => setPreview('empty', false)}>{empty[1]}</Link>
      <button className="text-sm font-semibold text-accent-deep" onClick={() => setPreview('empty', false)}>Show example data</button>
    </section> : children}
  </>
}
