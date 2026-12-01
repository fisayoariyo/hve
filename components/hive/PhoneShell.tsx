import type { ReactNode } from 'react'

// App surface: use the available viewport, never a simulated device frame.
export function PhoneShell({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh w-full min-w-0 bg-page text-ink">{children}</div>
}
