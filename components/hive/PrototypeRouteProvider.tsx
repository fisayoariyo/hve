'use client'

import type { ReactNode } from 'react'
import { PrototypeProvider } from '@/lib/prototype-state'
import { PrototypeOverlays } from './PrototypeOverlays'

export function PrototypeRouteProvider({ children }: { children: ReactNode }) {
  return <PrototypeProvider>{children}<PrototypeOverlays /></PrototypeProvider>
}
