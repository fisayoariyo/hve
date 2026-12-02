'use client'

import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { subscribeSlowRequests } from '@/lib/api'

export function ApiColdStartBanner() {
  const [slowCount, setSlowCount] = useState(0)

  useEffect(() => {
    return subscribeSlowRequests(setSlowCount)
  }, [])

  if (slowCount <= 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[80] flex max-w-[340px] items-center gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3 text-xs font-semibold text-ink shadow-lg"
    >
      <Loader2 size={16} className="shrink-0 animate-spin text-accent" aria-hidden="true" />
      <span>Waking up the Hive API server — first request can take up to 30 seconds…</span>
    </div>
  )
}
