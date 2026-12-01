import { AdminNav } from '@/components/nav/admin-nav'
import { DemoSurface } from '@/components/hive/DemoSurface'
import { PrototypeRouteProvider } from '@/components/hive/PrototypeRouteProvider'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <PrototypeRouteProvider><>
      <AdminNav />
      <main className="min-h-screen bg-page pt-14 md:pl-[184px]">
        <div className="mx-auto w-full max-w-[632px] px-4 py-4 md:px-0"><DemoSurface>{children}</DemoSurface></div>
      </main>
    </></PrototypeRouteProvider>
  )
}
