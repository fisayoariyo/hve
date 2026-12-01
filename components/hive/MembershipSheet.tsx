'use client'

import { useState, type ReactElement } from 'react'
import Image from 'next/image'
import { Check } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { MEMBERSHIP_TIERS, type ARTISTES } from '@/lib/mock-data'
import { HiveButton } from './HiveButton'
import { HiveChip } from './HiveChip'
import { HivePill } from './HivePill'

const monthly = MEMBERSHIP_TIERS[1]
const lifetime = MEMBERSHIP_TIERS[2]
const plans = [
  { label: 'Monthly', price: monthly.price, period: '/month' },
  { label: 'Yearly', price: monthly.price * 12, period: '/year' },
  { label: 'Lifetime', price: lifetime.price, period: 'one-time' },
]
const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })

export function MembershipSheet({ artiste, trigger, open, onOpenChange }: {
  artiste: (typeof ARTISTES)[number]
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [plan, setPlan] = useState(plans[0])
  const [showAvailability, setShowAvailability] = useState(false)

  // Clear the checkout notice on close so it does not carry into the next visit.
  function changeOpen(nextOpen: boolean) {
    if (!nextOpen) setShowAvailability(false)
    onOpenChange?.(nextOpen)
  }

  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent side="bottom" className="mx-auto max-h-[90dvh] w-full max-w-[560px] space-y-4 overflow-y-auto rounded-t-sheet border-line bg-surface p-5 text-ink">
        <div className="mx-auto h-1 w-8 rounded-full bg-line" aria-hidden="true" />
        <div className="flex items-center gap-3">
          <span className="relative block size-12 overflow-hidden rounded-full bg-line"><Image src={artiste.image} alt="" fill sizes="48px" className="object-cover" /></span>
          <div><SheetTitle className="text-ink">{artiste.name}</SheetTitle><HivePill variant="honey">Inner Circle</HivePill></div>
        </div>
        <SheetDescription className="sr-only">Choose a membership plan.</SheetDescription>
        <ul className="space-y-2">{monthly.benefits.map(benefit => <li key={benefit} className="flex items-center gap-2 text-sm"><Check size={16} className="shrink-0 text-accent" aria-hidden="true" />{benefit}</li>)}</ul>
        <p><strong className="text-2xl">{currency.format(plan.price)}</strong> <span className="text-sm text-muted">{plan.period}</span></p>
        <div role="group" aria-label="Billing period" className="flex flex-wrap gap-2">{plans.map(option => <HiveChip key={option.label} active={plan === option} onClick={() => { setPlan(option); setShowAvailability(false) }}>{option.label}</HiveChip>)}</div>
        <HiveButton type="button" variant="honey" className="w-full" onClick={() => setShowAvailability(true)}>Join Inner Circle</HiveButton>
        {showAvailability && <p role="status" className="text-center text-sm text-muted">Checkout is unavailable for this preview.</p>}
        {plan.label !== 'Lifetime' && <p className="text-center text-xs text-muted">Cancel anytime</p>}
      </SheetContent>
    </Sheet>
  )
}
