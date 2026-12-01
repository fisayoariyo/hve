import { DashboardNav } from '@/components/nav/dashboard-nav'
import { MusicPlayer } from '@/components/music-player'
import { DemoSurface } from '@/components/hive/DemoSurface'
import { PrototypeRouteProvider } from '@/components/hive/PrototypeRouteProvider'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <PrototypeRouteProvider><div className="min-h-dvh bg-page text-ink">
      <DashboardNav />
      <main className="px-4 pb-36 pt-6 md:ml-[220px] md:px-8 md:pb-20">
        <div className="mx-auto max-w-[900px]"><DemoSurface>{children}</DemoSurface></div>
      </main>
      <MusicPlayer className="bottom-16 md:bottom-0 md:left-[220px]" />
    </div></PrototypeRouteProvider>
  )
}
