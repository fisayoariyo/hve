'use client'

import { useMemo, useState, type ReactElement } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Image from 'next/image'
import Link from 'next/link'
import { Check, ExternalLink, Loader2 } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import {
  billingApi,
  getApiErrorMessage,
  isApiError,
  membershipApi,
  type Checkout,
  type Order,
  type Price,
  type PublicCommunity,
  type Tier,
} from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
import { MEMBERSHIP_TIERS, type ARTISTES } from '@/lib/mock-data'
import { HiveButton } from './HiveButton'
import { HiveChip } from './HiveChip'
import { HivePill } from './HivePill'

const monthly = MEMBERSHIP_TIERS[1]
const lifetime = MEMBERSHIP_TIERS[2]
const fallbackPlans = [
  { label: 'Monthly', price: monthly.price, period: '/month' },
  { label: 'Yearly', price: monthly.price * 12, period: '/year' },
  { label: 'Lifetime', price: lifetime.price, period: 'one-time' },
]
const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })

function intervalLabel(interval: Price['interval']): string {
  if (interval === 'month') return 'Monthly'
  if (interval === 'year') return 'Yearly'
  return 'Lifetime'
}

function intervalSuffix(interval: Price['interval']): string {
  if (interval === 'month') return '/month'
  if (interval === 'year') return '/year'
  return 'one-time'
}

export function MembershipSheet({
  artiste,
  community,
  tiers,
  viewer,
  rules = [],
  joinQuestions = [],
  onSubscribed,
  initialTierId,
  trigger,
  open,
  onOpenChange,
}: {
  artiste?: (typeof ARTISTES)[number]
  community?: PublicCommunity['community']
  tiers?: Tier[]
  viewer?: PublicCommunity['viewer']
  rules?: string[]
  joinQuestions?: string[]
  onSubscribed?: () => void | Promise<void>
  initialTierId?: string
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const queryClient = useQueryClient()
  const { isAuthenticated } = useHiveAuth()

  const paidTiers = useMemo(
    () => (tiers ?? []).filter(t => !t.is_free && t.prices.length > 0).sort((a, b) => a.rank - b.rank),
    [tiers]
  )
  const hasLiveData = Boolean(community && paidTiers.length > 0)

  const [selectedTierId, setSelectedTierId] = useState('')
  const selectedTier = useMemo(
    () => paidTiers.find(t => t.id === selectedTierId) ?? paidTiers.find(t => t.id === initialTierId) ?? paidTiers[0] ?? null,
    [paidTiers, selectedTierId, initialTierId]
  )

  const [selectedPriceId, setSelectedPriceId] = useState('')
  const selectedPrice = useMemo(
    () => selectedTier?.prices.find(p => p.id === selectedPriceId) ?? selectedTier?.prices[0] ?? null,
    [selectedTier, selectedPriceId]
  )

  const [pwywDrafts, setPwywDrafts] = useState<Record<string, string>>({})
  const pwywNaira = selectedPrice
    ? (pwywDrafts[selectedPrice.id] ?? (selectedPrice.pwyw_min ? String(Math.round(selectedPrice.price.amount / 100)) : ''))
    : ''
  const [agreedRules, setAgreedRules] = useState(true)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [checkout, setCheckout] = useState<Checkout | null>(null)
  const [orderStatus, setOrderStatus] = useState<Order | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  // Fallback prototype state
  const [fallbackPlan, setFallbackPlan] = useState(fallbackPlans[0])
  const [showAvailability, setShowAvailability] = useState(false)

  const refreshAfterSuccess = async () => {
    if (!community) return
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['public-community', community.slug] }),
      queryClient.invalidateQueries({ queryKey: ['membership', community.id] }),
      queryClient.invalidateQueries({ queryKey: ['my-communities'] }),
      queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] }),
    ])
    await onSubscribed?.()
  }

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      if (!community || !selectedPrice) throw new Error('Select a pricing option first.')
      if (!viewer?.is_member) {
        await membershipApi.joinCommunity(community.id, {
          ...(rules.length > 0 ? { agreed_rules: agreedRules } : {}),
          ...(joinQuestions.length > 0 ? { answers } : {}),
        })
      }
      const payload: { tier_price_id: string; pwyw_amount?: number } = {
        tier_price_id: selectedPrice.id,
      }
      if (selectedPrice.pwyw_min) {
        const entered = Number(pwywNaira)
        const minNaira = selectedPrice.pwyw_min.amount / 100
        if (!Number.isFinite(entered) || entered < minNaira) {
          throw new Error(`Enter at least ${selectedPrice.pwyw_min.display}.`)
        }
        payload.pwyw_amount = Math.round(entered * 100)
      }
      return billingApi.subscribe(community.id, payload)
    },
    onSuccess: result => {
      setCheckout(result)
      setOrderStatus(null)
      setErrorMessage('')
      if (result.paystack.authorization_url && typeof window !== 'undefined') {
        window.open(result.paystack.authorization_url, '_blank', 'noopener,noreferrer')
      }
    },
    onError: error => {
      setErrorMessage(
        isApiError(error) && error.code === 'rules_required'
          ? 'Please agree to the community rules above before continuing.'
          : isApiError(error) && error.code === 'answers_required'
            ? 'Please answer all community join questions above.'
            : getApiErrorMessage(error)
      )
    },
  })

  const verifyMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const verified = await billingApi.verifyOrder(orderId)
      if (verified.status === 'pending') {
        return billingApi.getOrder(orderId)
      }
      return verified
    },
    onSuccess: async order => {
      setOrderStatus(order)
      setErrorMessage('')
      if (order.status === 'paid') {
        await refreshAfterSuccess()
      }
    },
    onError: error => setErrorMessage(getApiErrorMessage(error)),
  })

  // Clear temporary checkout state on close so it does not carry into the next visit.
  function changeOpen(nextOpen: boolean) {
    if (!nextOpen) {
      setShowAvailability(false)
      setErrorMessage('')
      if (orderStatus?.status === 'paid') {
        setCheckout(null)
        setOrderStatus(null)
      }
    }
    onOpenChange?.(nextOpen)
  }

  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent side="bottom" className="mx-auto max-h-[90dvh] w-full max-w-[560px] space-y-4 overflow-y-auto rounded-t-sheet border-line bg-surface p-5 text-ink">
        <div className="mx-auto h-1 w-8 rounded-full bg-line" aria-hidden="true" />

        {hasLiveData && community && selectedTier && selectedPrice ? (
          <>
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-full bg-honey-soft font-display text-lg font-extrabold text-honey">
                {community.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <SheetTitle className="truncate text-ink">{community.name}</SheetTitle>
                <HivePill variant="honey">{selectedTier.name}</HivePill>
              </div>
            </div>
            <SheetDescription className="sr-only">Choose a membership tier and billing period.</SheetDescription>

            {paidTiers.length > 1 && (
              <div role="group" aria-label="Paid tiers" className="flex flex-wrap gap-2">
                {paidTiers.map(tier => (
                  <HiveChip
                    key={tier.id}
                    active={selectedTier.id === tier.id}
                    onClick={() => {
                      setSelectedTierId(tier.id)
                      setSelectedPriceId(tier.prices[0]?.id ?? '')
                      setCheckout(null)
                      setErrorMessage('')
                    }}
                  >
                    {tier.name}
                  </HiveChip>
                ))}
              </div>
            )}

            {selectedTier.perks.length > 0 && (
              <ul className="space-y-2">
                {selectedTier.perks.map(perk => (
                  <li key={perk} className="flex items-center gap-2 text-sm">
                    <Check size={16} className="shrink-0 text-accent" aria-hidden="true" />
                    {perk}
                  </li>
                ))}
              </ul>
            )}

            {checkout ? (
              <div className="space-y-3 rounded-2xl border border-line bg-page p-4">
                <div className="flex items-center justify-between gap-2">
                  <b>Order {checkout.order_number}</b>
                  <span className="font-bold">{checkout.amount.display}</span>
                </div>
                {orderStatus?.status === 'paid' ? (
                  <div className="space-y-2 rounded-xl bg-good/10 p-3 text-sm text-good">
                    <p className="font-bold">Payment confirmed! Your {selectedTier.name} access is active.</p>
                    <HiveButton type="button" className="w-full" onClick={() => changeOpen(false)}>
                      Continue to community
                    </HiveButton>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-muted">
                      Complete checkout in Paystack, then tap Verify payment below to unlock your tier immediately.
                    </p>
                    {checkout.paystack.authorization_url && (
                      <a
                        href={checkout.paystack.authorization_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-ink bg-surface px-4 py-2 text-sm font-bold text-ink"
                      >
                        Open Paystack checkout <ExternalLink size={15} />
                      </a>
                    )}
                    <HiveButton
                      type="button"
                      variant="honey"
                      className="w-full"
                      disabled={verifyMutation.isPending}
                      onClick={() => verifyMutation.mutate(checkout.order_id)}
                    >
                      {verifyMutation.isPending ? (
                        <><Loader2 size={15} className="mr-2 animate-spin" /> Checking payment…</>
                      ) : (
                        "I've completed payment · Verify"
                      )}
                    </HiveButton>
                    {orderStatus && (
                      <p className="text-center text-xs text-muted">
                        Current status: <b className="capitalize">{orderStatus.status}</b>. Complete payment on Paystack and try verifying again.
                      </p>
                    )}
                  </>
                )}
              </div>
            ) : (
              <>
                <p>
                  <strong className="text-2xl">{selectedPrice.price.display}</strong>{' '}
                  <span className="text-sm text-muted">{intervalSuffix(selectedPrice.interval)}</span>
                </p>

                <div role="group" aria-label="Billing period" className="flex flex-wrap gap-2">
                  {selectedTier.prices.map(option => (
                    <HiveChip
                      key={option.id}
                      active={selectedPrice.id === option.id}
                      onClick={() => {
                        setSelectedPriceId(option.id)
                        setErrorMessage('')
                      }}
                    >
                      {intervalLabel(option.interval)}
                    </HiveChip>
                  ))}
                </div>

                {selectedPrice.pwyw_min && (
                  <label className="block text-sm font-semibold">
                    Pay what you want (₦, minimum {selectedPrice.pwyw_min.display})
                    <input
                      type="number"
                      min={Math.round(selectedPrice.pwyw_min.amount / 100)}
                      step="100"
                      value={pwywNaira}
                      onChange={e => setPwywDrafts(prev => ({ ...prev, [selectedPrice.id]: e.target.value }))}
                      className="mt-1 h-11 w-full rounded-xl border border-line bg-page px-3 font-normal"
                    />
                  </label>
                )}

                {!viewer?.is_member && isAuthenticated && joinQuestions.length > 0 && (
                  <div className="space-y-2 rounded-2xl border border-line bg-page p-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted">Join questions</p>
                    {joinQuestions.map(question => (
                      <label key={question} className="block text-xs font-semibold">
                        {question}
                        <input
                          required
                          value={answers[question] ?? ''}
                          onChange={e => setAnswers(prev => ({ ...prev, [question]: e.target.value }))}
                          className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm font-normal"
                        />
                      </label>
                    ))}
                  </div>
                )}

                {!viewer?.is_member && isAuthenticated && rules.length > 0 && (
                  <label className="flex items-start gap-2 rounded-xl border border-line bg-page p-3 text-xs">
                    <input
                      type="checkbox"
                      checked={agreedRules}
                      onChange={e => setAgreedRules(e.target.checked)}
                      className="mt-0.5 size-4 accent-[var(--accent)]"
                    />
                    <span>I agree to the {rules.length} community rules.</span>
                  </label>
                )}

                {errorMessage && (
                  <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                    {errorMessage}
                  </p>
                )}

                {isAuthenticated ? (
                  <HiveButton
                    type="button"
                    variant="honey"
                    className="w-full"
                    disabled={subscribeMutation.isPending}
                    onClick={() => subscribeMutation.mutate()}
                  >
                    {subscribeMutation.isPending
                      ? 'Preparing checkout…'
                      : selectedTier.trial_days > 0
                        ? `Start ${selectedTier.trial_days}-day trial · ${selectedTier.name}`
                        : `Join ${selectedTier.name}`}
                  </HiveButton>
                ) : (
                  <Link
                    href={`/login?next=${encodeURIComponent(`/${community.slug}/community`)}`}
                    className="flex min-h-11 w-full items-center justify-center rounded-full bg-honey px-5 py-3 text-sm font-bold text-ink shadow-[0_3px_0_#B87A10]"
                  >
                    Sign in to join {selectedTier.name}
                  </Link>
                )}

                {selectedPrice.interval !== 'lifetime' && (
                  <p className="text-center text-xs text-muted">
                    {selectedTier.trial_days > 0 ? `${selectedTier.trial_days} days free, then ` : ''}
                    Card, transfer or USSD via Paystack · Cancel anytime
                  </p>
                )}
              </>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              {artiste?.image && (
                <span className="relative block size-12 overflow-hidden rounded-full bg-line">
                  <Image src={artiste.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
              )}
              <div>
                <SheetTitle className="text-ink">{artiste?.name ?? 'Community'}</SheetTitle>
                <HivePill variant="honey">Inner Circle</HivePill>
              </div>
            </div>
            <SheetDescription className="sr-only">Choose a membership plan.</SheetDescription>
            <ul className="space-y-2">
              {monthly.benefits.map(benefit => (
                <li key={benefit} className="flex items-center gap-2 text-sm">
                  <Check size={16} className="shrink-0 text-accent" aria-hidden="true" />
                  {benefit}
                </li>
              ))}
            </ul>
            <p>
              <strong className="text-2xl">{currency.format(fallbackPlan.price)}</strong>{' '}
              <span className="text-sm text-muted">{fallbackPlan.period}</span>
            </p>
            <div role="group" aria-label="Billing period" className="flex flex-wrap gap-2">
              {fallbackPlans.map(option => (
                <HiveChip
                  key={option.label}
                  active={fallbackPlan === option}
                  onClick={() => { setFallbackPlan(option); setShowAvailability(false) }}
                >
                  {option.label}
                </HiveChip>
              ))}
            </div>
            <HiveButton type="button" variant="honey" className="w-full" onClick={() => setShowAvailability(true)}>
              Join Inner Circle
            </HiveButton>
            {showAvailability && <p role="status" className="text-center text-sm text-muted">Checkout is unavailable for this preview.</p>}
            {fallbackPlan.label !== 'Lifetime' && <p className="text-center text-xs text-muted">Cancel anytime</p>}
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
