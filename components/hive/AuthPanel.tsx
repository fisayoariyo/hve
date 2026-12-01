'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { signIn } from 'next-auth/react'
import { HiveWordmark } from './AppBar'
import { HiveButton } from './HiveButton'
import { ThemeToggle } from '@/components/theme-toggle'

export function AuthPanel({ title, googleEnabled, googleRedirectTo = '/account/continue', previewScreen, children }: { title: string; googleEnabled: boolean; googleRedirectTo?: string; previewScreen: 'auth' | 'vlogin'; children: ReactNode }) {
  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between"><Link href="/welcome" className="text-sm font-semibold text-accent-deep">Back to Explore</Link><ThemeToggle /></div>
      <div className="space-y-4 text-center">
        <HiveWordmark />
        <h1 className="font-display text-3xl font-semibold italic">{title}</h1>
      </div>
      {children}
      <HiveButton variant="ghost" type="button" disabled={!googleEnabled} className="w-full" onClick={() => void signIn('google', { redirectTo: googleRedirectTo })}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.8 12.2c0-.7-.1-1.4-.2-2.1h-9.4v4h5.4a4.6 4.6 0 0 1-2 3v2.6h3.2c1.9-1.8 3-4.3 3-7.5ZM12.2 22c2.6 0 4.8-.9 6.5-2.3l-3.2-2.6a6 6 0 0 1-9-3.2H3.2v2.6a10 10 0 0 0 9 5.5ZM6.5 13.9a6 6 0 0 1 0-3.8V7.5H3.2a10 10 0 0 0 0 9l3.3-2.6ZM12.2 6a5.4 5.4 0 0 1 3.8 1.5L18.9 4a9.7 9.7 0 0 0-6.7-2 10 10 0 0 0-9 5.5l3.3 2.6A6 6 0 0 1 12.2 6Z" /></svg>
        Continue with Google
      </HiveButton>
      {!googleEnabled && <p className="text-center text-xs text-muted">Google sign-in is unavailable.</p>}
    </div>
  )
}
