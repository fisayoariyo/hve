'use client'

import { useEffect } from 'react'
import { SessionProvider } from 'next-auth/react'
import { MusicPlayerProvider } from '@/lib/music-player-context'
import { DemoSessionProvider } from '@/lib/demo-session'
import { HiveAuthProvider } from '@/lib/hive-auth'

export function Providers({ children, mockAuthEnabled }: { children: React.ReactNode; mockAuthEnabled: boolean }) {
  useEffect(() => {
    const fonts = document.createElement('link')
    fonts.rel = 'stylesheet'
    fonts.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400..900&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Urbanist:wght@400..900&display=swap'
    document.head.append(fonts)
    return () => fonts.remove()
  }, [])

  return (
    <SessionProvider>
      <HiveAuthProvider>
        <MusicPlayerProvider>
          <DemoSessionProvider enabled={mockAuthEnabled}>{children}</DemoSessionProvider>
        </MusicPlayerProvider>
      </HiveAuthProvider>
    </SessionProvider>
  )
}
