'use client'

import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { CircleDollarSign, CreditCard, Landmark } from 'lucide-react'
import { HexAvatar } from '@/components/hive/PrototypeSVGs'
import { HiveButton } from '@/components/hive/HiveButton'
import { FanPaymentAlert } from '@/components/hive/FanPaymentAlert'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { billingApi, getApiErrorMessage, membershipApi, type Subscription } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
import { usePrototype } from '@/lib/prototype-state'

const AVATAR_SWATCHES = [
  { skin: '#5A3A22', bg: '#FDE7B8' },
  { skin: '#C68642', bg: '#CDEFE0' },
  { skin: '#E0AC69', bg: '#F9D3E4' },
  { skin: '#8D5524', bg: '#E3D7F7' },
]

const ACTIVITY = [
  { title: 'Drum Mixing Masterclass', detail: 'Halo House', amount: '−₦25,000' },
  { title: '5,000 coins', detail: 'Top up', amount: '−₦4,900' },
  { title: 'Rose gift', detail: 'Funmi Laughs live', amount: '−500 coins' },
  { title: 'Inner Circle', detail: 'Coach Remi', amount: '−₦4,000' },
]

function formatSubDate(iso: string | null) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export default function FanWalletPage() {
  const { state, openModal, showToast } = usePrototype()
  const queryClient = useQueryClient()
  const { isAuthenticated, isLoading: authLoading } = useHiveAuth()
  const [managingSub, setManagingSub] = useState<Subscription | null>(null)

  const subscriptionsQuery = useQuery({
    queryKey: ['my-subscriptions'],
    queryFn: billingApi.listMySubscriptions,
    enabled: isAuthenticated,
  })

  const communitiesQuery = useQuery({
    queryKey: ['my-communities'],
    queryFn: membershipApi.listMyCommunities,
    enabled: isAuthenticated,
  })

  const communityById = useMemo(() => {
    const map = new Map<string, { name: string; slug: string; tierName: string }>()
    for (const item of communitiesQuery.data?.data ?? []) {
      map.set(item.community.id, {
        name: item.community.name,
        slug: item.community.slug,
        tierName: item.membership.tier.name,
      })
    }
    return map
  }, [communitiesQuery.data])

  const subscriptions = useMemo(
    () => subscriptionsQuery.data?.data ?? [],
    [subscriptionsQuery.data]
  )
  const freeMemberships = useMemo(() => {
    const subscribedIds = new Set(subscriptions.map(s => s.community_id))
    return (communitiesQuery.data?.data ?? []).filter(item => !subscribedIds.has(item.community.id))
  }, [subscriptions, communitiesQuery.data])

  const savedCards = useMemo(() => {
    const seen = new Set<string>()
    const list: NonNullable<Subscription['card']>[] = []
    for (const sub of subscriptions) {
      if (!sub.card) continue
      const key = `${sub.card.brand}-${sub.card.last4}-${sub.card.exp}`
      if (!seen.has(key)) {
        seen.add(key)
        list.push(sub.card)
      }
    }
    return list
  }, [subscriptions])

  const cancelMutation = useMutation({
    mutationFn: (communityId: string) => billingApi.cancelSubscription(communityId),
    onSuccess: async updated => {
      await queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] })
      setManagingSub(updated)
      showToast('Auto-renewal turned off. You keep access until period end.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const resumeMutation = useMutation({
    mutationFn: (communityId: string) => billingApi.resumeSubscription(communityId),
    onSuccess: async updated => {
      await queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] })
      setManagingSub(updated)
      showToast('Subscription auto-renewal resumed.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  return (
    <>
      <div className="mx-auto flex w-full max-w-[480px] flex-col gap-[14px] px-[18px] py-[18px]">
        <FanPaymentAlert />

        <h1 className="text-xl font-bold tracking-tight">Wallet</h1>

        <section className="flex flex-col gap-[10px] rounded-[20px] border border-ink bg-ink p-[14px] text-white">
          <p className="text-[13px] text-[#C9C9C4]">Coin balance</p>
          <div className="flex items-center gap-[10px]">
            <p className="min-w-0 flex-1 text-[30px] font-bold tabular-nums">{state.coins}</p>
            <CircleDollarSign size={32} className="shrink-0 text-honey" aria-hidden="true" />
          </div>
          <p className="text-[13px] leading-[1.4] text-[#C9C9C4]">1 coin = ₦1 · use coins to gift in any community. They don’t expire.</p>
          <HiveButton type="button" variant="honey" className="!h-10 self-start !px-[14px] !text-sm !shadow-[0_3px_0_#B87A10]" onClick={() => openModal('topup')}>
            Top up coins
          </HiveButton>
        </section>

        <section className="flex flex-col gap-[10px] rounded-[20px] border border-line bg-surface p-[14px]">
          <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-muted">Memberships</h2>
          {authLoading || (isAuthenticated && (subscriptionsQuery.isLoading || communitiesQuery.isLoading)) ? (
            <p className="text-sm text-muted">Loading subscriptions…</p>
          ) : !isAuthenticated ? (
            <div className="space-y-2 text-sm text-muted">
              <p>Sign in to view and manage your memberships.</p>
              <Link href="/login?next=/wallet" className="inline-flex h-9 items-center rounded-full border border-line px-4 font-bold text-ink">
                Sign in
              </Link>
            </div>
          ) : subscriptionsQuery.isError ? (
            <div className="flex items-center justify-between text-xs text-destructive">
              <span>{getApiErrorMessage(subscriptionsQuery.error)}</span>
              <button type="button" onClick={() => subscriptionsQuery.refetch()} className="font-bold underline">Retry</button>
            </div>
          ) : subscriptions.length === 0 && freeMemberships.length === 0 ? (
            <p className="text-sm text-muted">No active memberships yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {subscriptions.map((sub, idx) => {
                const info = communityById.get(sub.community_id)
                const swatch = AVATAR_SWATCHES[idx % AVATAR_SWATCHES.length]
                const dateText = sub.current_period_end
                  ? `${sub.cancel_at_period_end ? 'Ends' : 'Renews'} ${formatSubDate(sub.current_period_end)}`
                  : sub.interval === 'lifetime'
                    ? 'Lifetime'
                    : ''
                return (
                  <div key={sub.id} className="flex min-h-10 items-center gap-[10px]">
                    <HexAvatar size={36} skin={swatch.skin} bg={swatch.bg} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{info?.name ?? 'Community membership'}</p>
                      <p className="text-[13px] text-muted">
                        {info?.tierName ? `${info.tierName} · ` : ''}
                        {sub.price.display}/{sub.interval}
                        {dateText ? ` · ${dateText}` : ''}
                        {sub.status === 'past_due' ? ' · Payment failed' : sub.status === 'trialing' ? ' · Trial' : ''}
                      </p>
                    </div>
                    <HiveButton
                      type="button"
                      variant="ghost"
                      className="!h-10 !shrink-0 !px-[14px] !text-sm !shadow-[0_3px_0_var(--ink)]"
                      onClick={() => setManagingSub(sub)}
                    >
                      Manage
                    </HiveButton>
                  </div>
                )
              })}
              {freeMemberships.map((item, idx) => {
                const swatch = AVATAR_SWATCHES[(subscriptions.length + idx) % AVATAR_SWATCHES.length]
                return (
                  <Link key={item.community.id} href={`/${item.community.slug}/hive`} className="flex min-h-10 items-center gap-[10px]">
                    <HexAvatar size={36} skin={swatch.skin} bg={swatch.bg} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{item.community.name}</p>
                      <p className="text-[13px] text-muted">{item.membership.tier.name} · Free</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-[10px] rounded-[20px] border border-line bg-surface p-[14px]">
          <div className="flex items-center gap-[10px]">
            <h2 className="flex-1 text-xs font-bold uppercase tracking-[0.06em] text-muted">Payment methods</h2>
            <button type="button" className="h-9 rounded-full border border-line bg-surface px-3 text-sm font-semibold" onClick={() => showToast('Cards are saved automatically during Paystack checkout.')}>
              + Add
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {savedCards.length > 0 ? (
              savedCards.map(card => (
                <div key={`${card.brand}-${card.last4}`} className="flex items-center gap-[10px]">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-accent-deep"><CreditCard size={20} aria-hidden="true" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold capitalize">{card.brand} •••• {card.last4}</p>
                    <p className="text-[13px] text-muted">Auto-renewal card · expires {card.exp}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex items-center gap-[10px]">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-accent-deep"><CreditCard size={20} aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">Paystack card</p>
                  <p className="text-[13px] text-muted">Saved when you join a paid tier with card</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-[10px]">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-accent-deep"><Landmark size={20} aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">Bank transfer &amp; USSD</p>
                <p className="text-[13px] text-muted">Supported via Paystack at checkout</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-[10px] rounded-[20px] border border-line bg-surface p-[14px]">
          <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-muted">Recent activity</h2>
          <div className="flex flex-col gap-3">
            {ACTIVITY.map(activity => (
              <div key={activity.title} className="flex items-center gap-[10px]">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{activity.title}</p>
                  <p className="text-[13px] text-muted">{activity.detail}</p>
                </div>
                <span className="shrink-0 text-sm tabular-nums">{activity.amount}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <Sheet open={Boolean(managingSub)} onOpenChange={open => { if (!open) setManagingSub(null) }}>
        <SheetContent side="bottom" className="mx-auto max-h-[85dvh] w-full max-w-[480px] space-y-4 overflow-y-auto rounded-t-[26px] bg-page px-[18px] pb-6 pt-5 text-ink">
          {managingSub && (() => {
            const info = communityById.get(managingSub.community_id)
            const canToggleAutoRenew =
              managingSub.interval !== 'lifetime' &&
              managingSub.status !== 'canceled' &&
              managingSub.status !== 'expired'
            return (
              <>
                <SheetTitle className="text-xl font-bold">{info?.name ?? 'Manage subscription'}</SheetTitle>
                <SheetDescription>
                  {managingSub.price.display}/{managingSub.interval} · Status: {managingSub.status}
                  {managingSub.current_period_end ? ` · ${managingSub.cancel_at_period_end ? 'Ends' : 'Renews'} ${formatSubDate(managingSub.current_period_end)}` : ''}
                </SheetDescription>
                {canToggleAutoRenew && (
                  managingSub.cancel_at_period_end ? (
                    <HiveButton
                      type="button"
                      className="w-full"
                      disabled={resumeMutation.isPending}
                      onClick={() => resumeMutation.mutate(managingSub.community_id)}
                    >
                      {resumeMutation.isPending ? 'Resuming…' : 'Resume auto-renewal'}
                    </HiveButton>
                  ) : (
                    <HiveButton
                      type="button"
                      variant="ghost"
                      className="w-full text-destructive"
                      disabled={cancelMutation.isPending}
                      onClick={() => cancelMutation.mutate(managingSub.community_id)}
                    >
                      {cancelMutation.isPending ? 'Canceling…' : 'Cancel auto-renewal'}
                    </HiveButton>
                  )
                )}
                {info?.slug && (
                  <Link
                    href={`/${info.slug}/hive`}
                    className="flex min-h-11 w-full items-center justify-center rounded-full border border-line bg-surface text-sm font-bold"
                  >
                    Open {info.name}
                  </Link>
                )}
              </>
            )
          })()}
        </SheetContent>
      </Sheet>
    </>
  )
}
