'use client'

import { useEffect, useState } from 'react'
import { Check, CreditCard } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HivePill } from '@/components/hive/HivePill'
import { usePrototype } from '@/lib/prototype-state'

type Payout = { id: string; date: string; amount: number; status: string }
const INITIAL_BALANCE = 612300
const INITIAL_HISTORY: Payout[] = [
  { id: 'payout-1', date: 'Fri 31 Oct', amount: 198400, status: 'Paid' },
  { id: 'payout-2', date: 'Fri 24 Oct', amount: 176250, status: 'Paid' },
  { id: 'payout-3', date: 'Fri 17 Oct', amount: 203900, status: 'Paid' },
  { id: 'payout-4', date: 'Fri 10 Oct', amount: 151100, status: 'Paid' },
]
const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })

export default function WalletDashboardPage() {
  const { state, showToast, openModal } = usePrototype()
  const [balance, setBalance] = useState(INITIAL_BALANCE)
  const [history, setHistory] = useState(INITIAL_HISTORY)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.creator-wallet.v1') || 'null')
      if (saved && typeof saved === 'object') {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (typeof saved.balance === 'number' && Number.isFinite(saved.balance) && saved.balance >= 0) setBalance(saved.balance)
        if (Array.isArray(saved.history)) setHistory(saved.history)
      }
    } catch {
      setLoadError(true)
    }
  }, [])

  const withdraw = () => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Withdrawal was not requested.')
    if (balance <= 0) return showToast('There is no available balance to withdraw.')
    const nextHistory = [{ id: `payout-${Date.now()}`, date: 'Today', amount: balance, status: 'On its way' }, ...history]
    try {
      localStorage.setItem('nectrr-hive.creator-wallet.v1', JSON.stringify({ balance: 0, history: nextHistory }))
    } catch {
      return showToast('Withdrawal request could not be saved.')
    }
    setBalance(0)
    setHistory(nextHistory)
    showToast(`${currency.format(balance)} on its way to GTBank •••• 4821`)
  }

  return (
    <div className="space-y-4 py-6">
      <h1 className="font-display text-2xl font-bold">Payouts and wallet</h1>
      {loadError && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">Saved wallet data could not be loaded.</p>}
      <HiveCard className="space-y-3 border-0 bg-media-dark text-on-color">
        <p className="text-sm opacity-75">Available to withdraw</p>
        <p className="text-[30px] font-bold tabular-nums">{currency.format(balance)}</p>
        <p className="text-sm opacity-75">Pending {currency.format(230200)} · clears in 14 days</p>
        <div className="flex flex-wrap gap-2">
          <HiveButton variant="honey" className="h-btn-sm flex-1" onClick={withdraw} disabled={balance <= 0}>{balance > 0 ? `Withdraw ${currency.format(balance)}` : 'All withdrawn'}</HiveButton>
          <HiveButton variant="ghost" className="h-btn-sm flex-1 border-white bg-transparent text-white shadow-[0_3px_0_#fff]" onClick={() => showToast('Automatic payouts every Friday.')}>Auto: Fridays</HiveButton>
        </div>
      </HiveCard>
      <HiveCard className="divide-y divide-line">
        <div className="flex items-center gap-3 pb-3"><span className="grid size-10 place-items-center rounded-xl bg-good/10"><Check className="text-good" /></span><div className="flex-1"><p className="font-semibold">Identity verified</p><p className="text-xs text-muted">NIN checked · bank name matches</p></div><HivePill variant="good">Verified</HivePill></div>
        <div className="flex items-center gap-3 pt-3"><span className="grid size-10 place-items-center rounded-xl bg-soft"><CreditCard className="text-accent-deep" /></span><div className="min-w-0 flex-1"><p className="font-semibold">GTBank •••• 4821</p><p className="text-xs text-muted">Ayo Halo Adeyemi</p></div><HiveButton variant="ghost" className="h-btn-sm" onClick={() => showToast('Changing your bank account requires a fresh ID check.')}>Change</HiveButton></div>
      </HiveCard>
      <HiveCard>
        <h2 className="font-semibold">This month</h2>
        <div className="divide-y divide-line">
          {[
            ['Gross sales', '₦936,100'],
            ['Nectrr Hive fee (10%)', '−₦93,610'],
            ['Refunds', '−₦25,000'],
            ['Your earnings', '₦817,490'],
          ].map(([label, amount]) => <div key={label} className="flex justify-between gap-2 py-2 text-sm"><span className={label === 'Your earnings' ? 'font-semibold' : 'text-muted'}>{label}</span><strong className={label === 'Your earnings' ? 'text-good' : undefined}>{amount}</strong></div>)}
        </div>
      </HiveCard>
      <HiveCard>
        <h2 className="font-semibold">Payout history</h2>
        <div className="divide-y divide-line">
          {history.map(payout => <div key={payout.id} className="flex items-center gap-3 py-2 last:pb-0">
            <div className="flex-1"><p className="text-sm font-semibold">{payout.date}</p><p className="text-xs text-muted">GTBank •••• 4821</p></div>
            <strong className="text-sm tabular-nums">{currency.format(payout.amount)}</strong>
            <HivePill variant={payout.status === 'Paid' ? 'good' : 'honey'}>{payout.status}</HivePill>
          </div>)}
        </div>
      </HiveCard>
    </div>
  )
}
