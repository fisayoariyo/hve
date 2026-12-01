'use client'

import { useState, type FormEvent } from 'react'
import { CreditCard } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { usePrototype } from '@/lib/prototype-state'

export function FanPaymentAlert({ className = '' }: { className?: string }) {
  const { state, setPreview, showToast } = usePrototype()
  const [cardSheetOpen, setCardSheetOpen] = useState(false)
  const [cardNumber, setCardNumber] = useState('')
  const [cardError, setCardError] = useState('')

  function submitCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const digits = cardNumber.replace(/\D/g, '')
    if (digits.length < 15) {
      setCardError('Enter the full card number.')
      return
    }
    if (digits.endsWith('0002')) {
      setCardError('Your bank declined this card too. Try another card.')
      return
    }

    setPreview('payFail', false)
    setCardSheetOpen(false)
    setCardError('')
    showToast('Payment went through · Inner Circle in Coach Remi is safe')
  }

  if (!state.x.payFail || state.x.empty) return null

  return (
    <>
      <section role="alert" className={`flex flex-col gap-[10px] rounded-[18px] border border-[#F3B9BC] bg-[#FBE3E4] p-3 text-[#5C1A1D] ${className}`}>
        <div className="flex items-start gap-[10px]">
          <CreditCard size={20} className="mt-0.5 shrink-0 text-[#9E2328]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-bold">Payment didn’t go through</p>
            <p className="text-[13px] leading-[1.4]">Your Inner Circle payment to Coach Remi was declined. Update your card by 5 Nov to keep access.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <HiveButton type="button" className="!h-10 flex-1 !px-[14px] !text-sm !shadow-[0_3px_0_var(--accent-deep)]" onClick={() => setCardSheetOpen(true)}>
            Update card
          </HiveButton>
          <HiveButton
            type="button"
            variant="ghost"
            className="!h-10 !px-[14px] !text-sm !shadow-[0_3px_0_var(--ink)]"
            onClick={() => {
              setPreview('payFail', false)
              showToast('We’ll remind you tomorrow')
            }}
          >
            Remind me later
          </HiveButton>
        </div>
      </section>

      <Sheet open={cardSheetOpen} onOpenChange={setCardSheetOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[26px] bg-page px-[18px] pb-6 pt-5 text-ink">
          <SheetTitle className="pr-8 text-xl font-bold">Update your card</SheetTitle>
          <SheetDescription className="leading-relaxed">
            Coach Remi · Inner Circle · ₦4,000 due now. Your card ending 1234 was declined.
          </SheetDescription>
          <form className="mt-3 flex flex-col gap-3" onSubmit={submitCard}>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              New card number
              <input
                autoComplete="cc-number"
                inputMode="numeric"
                required
                value={cardNumber}
                onChange={event => { setCardNumber(event.target.value); setCardError('') }}
                placeholder="0000 0000 0000 0000"
                className="h-11 rounded-[14px] border border-line bg-surface px-3 font-normal"
              />
            </label>
            <div className="flex gap-3">
              <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm font-semibold">
                Expiry
                <input autoComplete="cc-exp" required placeholder="MM / YY" className="h-11 rounded-[14px] border border-line bg-surface px-3 font-normal" />
              </label>
              <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm font-semibold">
                CVV
                <input autoComplete="cc-csc" inputMode="numeric" required placeholder="123" className="h-11 rounded-[14px] border border-line bg-surface px-3 font-normal" />
              </label>
            </div>
            <p className="text-[13px] text-muted">Demo: a card ending 0002 is declined.</p>
            {cardError && <p role="alert" className="rounded-[14px] bg-[#FBE3E4] px-3 py-2 text-sm font-semibold text-[#9E2328]">{cardError}</p>}
            <HiveButton type="submit" className="w-full">Pay ₦4,000 and keep access</HiveButton>
            <HiveButton type="button" variant="ghost" className="w-full" onClick={() => showToast('Bank transfer details sent to your email')}>
              Pay by bank transfer instead
            </HiveButton>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}
