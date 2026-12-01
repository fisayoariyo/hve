'use client'

import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import { usePrototype } from '@/lib/prototype-state'
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { VisitorAccountGate } from './VisitorAccountGate'

const CheckoutModal = dynamic(() => import('./CheckoutModal').then(module => module.CheckoutModal))
const TopUpModal = dynamic(() => import('./TopUpModal').then(module => module.TopUpModal))

export function PrototypeOverlays() {
  const { state, closeModal, setFanTier, showToast } = usePrototype()
  useEffect(() => {
    if (!state.activeModal) return
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') closeModal() }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [state.activeModal, closeModal])
  const sheet = state.activeModal && !['checkout', 'topup', 'account'].includes(state.activeModal)
  const titles = { upgrade: 'Join the Inner Circle', cancel: 'Cancel membership', live: 'Live session', notif: 'Notifications', avatar: 'Your avatar' }
  return <>
    {state.activeModal === 'checkout' && state.checkoutItem && <CheckoutModal key={state.checkoutItem.id} />}
    {state.activeModal === 'topup' && <TopUpModal />}
    <VisitorAccountGate open={state.activeModal === 'account'} reason={state.accountGateReason} onClose={closeModal} />
    <Sheet open={!!sheet} onOpenChange={open => { if (!open) closeModal() }}>
      <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-3xl bg-page text-ink">
        <SheetTitle>{titles[state.activeModal as keyof typeof titles] || 'Your Hive'}</SheetTitle>
        <SheetDescription>Manage your community experience.</SheetDescription>
        {state.activeModal === 'upgrade' && <button className="mt-5 rounded-full bg-accent px-5 py-3 text-white" onClick={() => { setFanTier('inner'); closeModal(); showToast('Welcome to Inner Circle') }}>Join Inner Circle</button>}
        {state.activeModal === 'cancel' && <button className="mt-5 rounded-full border border-line px-5 py-3" onClick={() => { setFanTier('free'); closeModal(); showToast('Membership cancelled. You stay in Fan Club.') }}>Cancel membership</button>}
        {state.activeModal === 'notif' && <p className="py-5">You have no new notifications.</p>}
      </SheetContent>
    </Sheet>
    {state.toastMessage && <div role="status" className="pointer-events-none fixed bottom-24 left-1/2 z-[70] w-max max-w-[90vw] -translate-x-1/2 rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-surface shadow-lg">{state.toastMessage}</div>}
  </>
}
