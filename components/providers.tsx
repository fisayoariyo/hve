'use client'

import { useEffect } from 'react'
import { SessionProvider } from 'next-auth/react'
import { MusicPlayerProvider } from '@/lib/music-player-context'
import { DemoSessionProvider } from '@/lib/demo-session'

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const fonts = document.createElement('link')
    fonts.rel = 'stylesheet'
    fonts.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Urbanist:wght@400..900&display=swap'
    document.head.append(fonts)
    return () => fonts.remove()
  }, [])

  return (
    <SessionProvider>
      <MusicPlayerProvider>
        <DemoSessionProvider>{children}</DemoSessionProvider>
      </MusicPlayerProvider>
    </SessionProvider>
  )
}
