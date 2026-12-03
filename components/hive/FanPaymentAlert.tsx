'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { CreditCard } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { billingApi, membershipApi } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
import { usePrototype } from '@/lib/prototype-state'

export function FanPaymentAlert({ className = '' }: { className?: string }) {
  const { showToast } = usePrototype()
  const { isAuthenticated } = useHiveAuth()
  const [dismissedIds, setDismissedIds] = useState<Record<string, boolean>>({})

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

  const pastDueSub = (subscriptionsQuery.data?.data ?? []).find(
    sub => sub.status === 'past_due' && !dismissedIds[sub.id]
  )

  if (!isAuthenticated || !pastDueSub) return null

  const match = communitiesQuery.data?.data.find(
    item => item.community.id === pastDueSub.community_id
  )?.community
  const communityName = match?.name ?? 'your community'
  const manageHref = match?.slug ? `/${match.slug}/community` : '/wallet'
  const graceDate = pastDueSub.grace_until
    ? new Date(pastDueSub.grace_until).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    : null

  return (
    <section role="alert" className={`flex flex-col gap-[10px] rounded-[18px] border border-[#F3B9BC] bg-[#FBE3E4] p-3 text-[#5C1A1D] ${className}`}>
      <div className="flex items-start gap-[10px]">
        <CreditCard size={20} className="mt-0.5 shrink-0 text-[#9E2328]" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-bold">Payment didn’t go through</p>
          <p className="text-[13px] leading-[1.4]">
            Your {communityName} renewal ({pastDueSub.price.display}) failed.
            {graceDate ? ` Renew by ${graceDate} to keep access.` : ' Complete payment to keep your membership active.'}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Link
          href={manageHref}
          className="inline-flex h-10 flex-1 items-center justify-center rounded-full bg-accent px-[14px] text-sm font-bold text-white shadow-[0_3px_0_var(--accent-deep)]"
        >
          Renew membership
        </Link>
        <HiveButton
          type="button"
          variant="ghost"
          className="!h-10 !px-[14px] !text-sm !shadow-[0_3px_0_var(--ink)]"
          onClick={() => {
            setDismissedIds(prev => ({ ...prev, [pastDueSub.id]: true }))
            showToast('Dismissed for now. Manage anytime in Wallet.')
          }}
        >
          Remind me later
        </HiveButton>
      </div>
    </section>
  )
}
