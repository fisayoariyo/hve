import { Suspense } from 'react'
import { PublicChrome } from '@/components/nav/public-chrome'
import { googleSignInEnabled } from '@/lib/auth-config'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-page pb-16 pt-14 md:pb-0 md:pt-14">{children}</main>}>
      <PublicChrome googleEnabled={googleSignInEnabled}>{children}</PublicChrome>
    </Suspense>
  )
}
