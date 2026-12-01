'use client'

import { CircleDollarSign, CreditCard, Landmark } from 'lucide-react'
import { HexAvatar } from '@/components/hive/PrototypeSVGs'
import { HiveButton } from '@/components/hive/HiveButton'
import { FanPaymentAlert } from '@/components/hive/FanPaymentAlert'
import { usePrototype } from '@/lib/prototype-state'

const MEMBERSHIPS = [
  { name: 'Halo House', detail: 'Fan Club · free', skin: '#5A3A22', bg: '#FDE7B8' },
  { name: 'Coach Remi', detail: 'Inner Circle · ₦4,000/mo', renewal: 'Renews 3 Dec', skin: '#C68642', bg: '#CDEFE0' },
  { name: 'Funmi Laughs', detail: 'Fan Club · free', skin: '#E0AC69', bg: '#F9D3E4' },
]

const ACTIVITY = [
  { title: 'Drum Mixing Masterclass', detail: 'Halo House', amount: '−₦25,000' },
  { title: '5,000 coins', detail: 'Top up', amount: '−₦4,900' },
  { title: 'Rose gift', detail: 'Funmi Laughs live', amount: '−500 coins' },
  { title: 'Inner Circle', detail: 'Coach Remi', amount: '−₦4,000' },
]

export default function FanWalletPage() {
  const { state, openModal, showToast } = usePrototype()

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
          <div className="flex flex-col gap-3">
            {MEMBERSHIPS.map(membership => (
              <div key={membership.name} className="flex min-h-10 items-center gap-[10px]">
                <HexAvatar size={36} skin={membership.skin} bg={membership.bg} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{membership.name}</p>
                  <p className="text-[13px] text-muted">
                    {membership.detail}{membership.renewal ? ` · ${membership.renewal}` : ''}
                  </p>
                </div>
                {membership.renewal && (
                  <HiveButton type="button" variant="ghost" className="!h-10 !shrink-0 !px-[14px] !text-sm !shadow-[0_3px_0_var(--ink)]" onClick={() => openModal('cancel')}>
                    Manage
                  </HiveButton>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-[10px] rounded-[20px] border border-line bg-surface p-[14px]">
          <div className="flex items-center gap-[10px]">
            <h2 className="flex-1 text-xs font-bold uppercase tracking-[0.06em] text-muted">Payment methods</h2>
            <button type="button" className="h-9 rounded-full border border-line bg-surface px-3 text-sm font-semibold" onClick={() => showToast('Add a card, bank transfer or USSD')}>
              + Add
            </button>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-[10px]">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-accent-deep"><CreditCard size={20} aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">Card •••• 1234</p>
                <p className="text-[13px] text-muted">Default · expires 08/28</p>
              </div>
            </div>
            <div className="flex items-center gap-[10px]">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-accent-deep"><Landmark size={20} aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">Bank transfer</p>
                <p className="text-[13px] text-muted">Pay from any Nigerian bank</p>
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

    </>
  )
}
