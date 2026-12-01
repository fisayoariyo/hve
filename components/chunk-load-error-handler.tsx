'use client'

import { useEffect } from 'react'

export function ChunkLoadErrorHandler() {
  useEffect(() => {
    const handler = (event: ErrorEvent) => {
      if (
        event.error?.name === 'ChunkLoadError' ||
        event.error?.message?.includes('Loading chunk')
      ) {
        const key = 'hive:chunk-reload'
        try {
          // A stale chunk can survive a reload. Retry once per minute to avoid a reload loop.
          const previous = Number(sessionStorage.getItem(key) ?? 0)
          if (Date.now() - previous < 60_000) return
          sessionStorage.setItem(key, String(Date.now()))
        } catch {
          return
        }
        event.preventDefault()
        window.location.reload()
      }
    }
    window.addEventListener('error', handler)
    return () => window.removeEventListener('error', handler)
  }, [])

  return null
}
