import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { ChunkLoadErrorHandler } from '@/components/chunk-load-error-handler'
import { Providers } from '@/components/providers'
import { isMockAuthEnabled } from '@/lib/mock-auth-config'

export const metadata = {
  title: 'Nectrr Hive — Where Music Meets Community',
  description: 'Build your fan community, share exclusive music, and earn as an artiste on Nectrr Hive.',
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/icon-192.png',
  },
  openGraph: {
    title: 'Nectrr Hive — Where Music Meets Community',
    description: 'Build your fan community, share exclusive music, and earn.',
    images: ['/og-image.png'],
  },
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Nectrr Hive' },
}

export const viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#F4F4F4' }, { media: '(prefers-color-scheme: dark)', color: '#0E0F11' }] }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-page font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <Providers mockAuthEnabled={isMockAuthEnabled()}>
            {children}
            <Toaster />
            <ChunkLoadErrorHandler />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}
