import type { ReactNode } from 'react'
import Link from 'next/link'
import { BottomNav } from './BottomNav'
import { DemoSurface } from './DemoSurface'
import { PhoneShell } from './PhoneShell'
import { FanNav } from '@/components/nav/fan-nav'
import { MusicPlayer } from '@/components/music-player'

export function FanAppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-page">
      <div className="hidden min-h-dvh items-center justify-center px-6 md:flex">
        <section className="w-full max-w-md rounded-[28px] border border-line bg-surface p-8 text-center text-ink shadow-sm" aria-labelledby="fan-mobile-heading">
          <div className="mb-5 text-2xl font-extrabold tracking-tight"><span className="text-[#367bf5]">Nectrr</span> <span className="text-[#9448ca]">Hive</span><span className="text-[#f5a524]">.</span></div>
          <h1 id="fan-mobile-heading" className="text-2xl font-bold">Continue on your phone</h1>
          <p className="mt-3 text-muted">The fan experience is available on mobile. Open this page on your phone to continue.</p>
          <Link href="/" className="mt-6 inline-flex rounded-full border border-line px-5 py-2.5 font-semibold text-ink hover:bg-page">Back to landing page</Link>
        </section>
      </div>
      <div className="md:hidden">
        <PhoneShell>
          <div className="mx-auto w-full max-w-[480px] border-x border-line bg-page">
            <FanNav />
            <main className="min-h-[calc(100dvh-56px)] w-full pb-36"><DemoSurface>{children}</DemoSurface></main>
          </div>
          <BottomNav />
          <MusicPlayer className="bottom-16" />
        </PhoneShell>
      </div>
    </div>
  )
}
