import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Nectrr Hive',
    short_name: 'Nectrr',
    description: 'Where music meets community — build your fan community, share exclusive music, and earn.',
    start_url: '/',
    display: 'standalone',
    background_color: '#111111',
    theme_color: '#F5A623',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  }
}
