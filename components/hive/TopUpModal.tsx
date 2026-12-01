'use client'

import { usePrototype } from '@/lib/prototype-state'
import { ProtoIcon } from './PrototypeSVGs'
import { HiveButton } from './HiveButton'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

const BUNDLES = [
  { coins: 500, price: '₦500', bonus: null },
  { coins: 1000, price: '₦1,000', bonus: null },
  { coins: 5000, price: '₦4,900', bonus: '+200 bonus coins' },
  { coins: 10000, price: '₦9,700', bonus: '+500 bonus coins' },
]

export function TopUpModal() {
  const { state, closeModal, topUpCoins } = usePrototype()
  if (state.activeModal !== 'topup') return null

  return (
    <Sheet open onOpenChange={open => { if (!open) closeModal() }}>
      <SheetContent side="bottom" className="mx-auto max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[26px] bg-page px-[18px] pb-6 pt-5 text-ink">
        <SheetTitle className="pr-8 text-xl font-bold">Top up coins</SheetTitle>
        <div className="grid grid-cols-2 gap-3">
          {BUNDLES.map(b => (
            <button
              key={b.coins}
              type="button"
              onClick={() => topUpCoins(b.coins)}
              className="flex min-h-28 flex-col items-start justify-center gap-2 rounded-[20px] border border-line bg-surface p-[14px] text-left transition-colors hover:border-accent hover:bg-soft"
            >
              <span className="flex items-center gap-1 rounded-full bg-honey-soft px-2.5 py-1 text-xs font-bold text-[#6B4708]">
                <ProtoIcon name="coin" size={12} color="#F5A524" />
                {b.coins}
              </span>
              <span className="text-base font-bold text-ink">{b.price}</span>
              {b.bonus && <span className="text-xs font-bold text-good">{b.bonus}</span>}
            </button>
          ))}
        </div>
        <SheetDescription>1 coin = ₦1. Card, transfer or USSD. Coins don&apos;t expire. Bigger bundles get bonus coins.</SheetDescription>
        <HiveButton type="button" variant="ghost" className="!h-[50px] w-full !shadow-[0_4px_0_var(--ink)]" onClick={closeModal}>Close</HiveButton>
      </SheetContent>
    </Sheet>
  )
}
