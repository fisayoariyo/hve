import type { ReactNode } from 'react'
import { Lock } from 'lucide-react'
import { HiveButton } from './HiveButton'

export function LockGate({ locked, tierName, onUpgrade, children }: { locked: boolean; tierName: string; onUpgrade: () => void; children: ReactNode }) {
  if (!locked) return children
  return (
    <div className="relative overflow-hidden rounded-card">
      {/* Bro, pass preview content only. Blurring leaves the markup in the page. */}
      <div inert aria-hidden="true" className="pointer-events-none select-none blur-sm">{children}</div>
      <div className="absolute inset-0 grid min-h-fit place-content-center justify-items-center gap-2 bg-[color-mix(in_srgb,var(--surface)_70%,transparent)] p-3 text-center">
        <Lock size={18} aria-hidden="true" />
        <p className="text-sm font-bold">{tierName}</p>
        <HiveButton type="button" variant="sm" onClick={onUpgrade}>Upgrade</HiveButton>
      </div>
    </div>
  )
}
