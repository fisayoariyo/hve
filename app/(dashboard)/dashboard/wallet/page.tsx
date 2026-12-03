'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, CreditCard, Plus, Trash2 } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HivePill } from '@/components/hive/HivePill'
import { creatorApi, getApiErrorMessage, isApiError, payoutsApi } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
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
  const queryClient = useQueryClient()
  const { creator, isAuthenticated, refreshCreator } = useHiveAuth()
  const [balance, setBalance] = useState(INITIAL_BALANCE)
  const [history, setHistory] = useState(INITIAL_HISTORY)
  const [loadError, setLoadError] = useState(false)

  const [editingLegalName, setEditingLegalName] = useState(false)
  const [legalNameDraft, setLegalNameDraft] = useState('')
  const [addingBank, setAddingBank] = useState(false)
  const [bankCode, setBankCode] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [bankFormError, setBankFormError] = useState('')

  const banksQuery = useQuery({
    queryKey: ['banks'],
    queryFn: payoutsApi.listBanks,
    enabled: isAuthenticated && addingBank,
  })

  const bankAccountsQuery = useQuery({
    queryKey: ['bank-accounts'],
    queryFn: payoutsApi.listBankAccounts,
    enabled: isAuthenticated,
  })

  const accounts = bankAccountsQuery.data?.data ?? []
  const defaultBank = accounts.find(account => account.is_default) ?? accounts[0] ?? null

  const updateLegalNameMutation = useMutation({
    mutationFn: (legalName: string) => creatorApi.updateCreator({ legal_name: legalName }),
    onSuccess: async () => {
      await refreshCreator()
      setEditingLegalName(false)
      showToast('Legal payout name updated.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const addBankMutation = useMutation({
    mutationFn: (payload: { bank_code: string; account_number: string }) => payoutsApi.addBankAccount(payload),
    onSuccess: async account => {
      await queryClient.invalidateQueries({ queryKey: ['bank-accounts'] })
      setAddingBank(false)
      setBankCode('')
      setAccountNumber('')
      setBankFormError('')
      showToast(`Verified and added ${account.bank_name} •••• ${account.account_last4}`)
    },
    onError: error => {
      setBankFormError(getApiErrorMessage(error))
    },
  })

  const setDefaultMutation = useMutation({
    mutationFn: (id: string) => payoutsApi.setDefaultBankAccount(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['bank-accounts'] })
      showToast('Default payout bank account updated.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const removeBankMutation = useMutation({
    mutationFn: (id: string) => payoutsApi.removeBankAccount(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['bank-accounts'] })
      showToast('Payout bank account removed.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const handleAddBankSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBankFormError('')
    const trimmedAccount = accountNumber.trim()
    if (!bankCode) {
      setBankFormError('Select a bank.')
      return
    }
    if (!/^\d{10}$/.test(trimmedAccount)) {
      setBankFormError('Enter your 10-digit NUBAN account number.')
      return
    }
    addBankMutation.mutate({ bank_code: bankCode, account_number: trimmedAccount })
  }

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
    showToast(defaultBank ? `${currency.format(balance)} on its way to ${defaultBank.bank_name} •••• ${defaultBank.account_last4}` : `${currency.format(balance)} payout queued`)
  }

  const kycStatus = creator?.kyc_status ?? 'none'
  const kycVariant = kycStatus === 'verified' ? 'good' : kycStatus === 'rejected' || kycStatus === 'needs_info' ? 'honey' : undefined
  const kycLabel =
    kycStatus === 'verified'
      ? 'Verified'
      : kycStatus === 'pending'
        ? 'Pending'
        : kycStatus === 'needs_info'
          ? 'Needs info'
          : kycStatus === 'rejected'
            ? 'Rejected'
            : 'Unverified'
  const kycTitle = kycStatus === 'verified' ? 'Identity verified' : 'Identity verification'
  const scheduleLabel = creator?.payout_schedule ? `${creator.payout_schedule.charAt(0).toUpperCase()}${creator.payout_schedule.slice(1)}` : 'Weekly'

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
          <HiveButton variant="ghost" className="h-btn-sm flex-1 border-white bg-transparent text-white shadow-[0_3px_0_#fff]" onClick={() => showToast(`Automatic payouts run ${scheduleLabel.toLowerCase()}.`)}>Auto: {scheduleLabel}</HiveButton>
        </div>
      </HiveCard>
      <HiveCard className="divide-y divide-line">
        <div className="space-y-3 pb-3">
          <div className="flex items-center gap-3">
            <span className={`grid size-10 place-items-center rounded-xl ${kycStatus === 'verified' ? 'bg-good/10' : 'bg-soft'}`}>
              <Check className={kycStatus === 'verified' ? 'text-good' : 'text-accent-deep'} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{kycTitle}</p>
              <p className="text-xs text-muted">
                {creator?.legal_name ? `Legal name: ${creator.legal_name}` : 'Add your legal name to match your bank account'}
              </p>
            </div>
            <HivePill variant={kycVariant}>{kycLabel}</HivePill>
          </div>
          {isAuthenticated && creator && (
            editingLegalName ? (
              <form
                onSubmit={e => {
                  e.preventDefault()
                  if (!legalNameDraft.trim()) return showToast('Enter your legal name.')
                  updateLegalNameMutation.mutate(legalNameDraft.trim())
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  value={legalNameDraft}
                  onChange={e => setLegalNameDraft(e.target.value)}
                  maxLength={120}
                  placeholder="Legal name as on ID"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-page px-3 text-sm"
                />
                <HiveButton type="submit" className="h-btn-sm" disabled={updateLegalNameMutation.isPending}>
                  {updateLegalNameMutation.isPending ? 'Saving…' : 'Save'}
                </HiveButton>
                <HiveButton type="button" variant="ghost" className="h-btn-sm" onClick={() => setEditingLegalName(false)}>
                  Cancel
                </HiveButton>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setLegalNameDraft(creator.legal_name || '')
                  setEditingLegalName(true)
                }}
                className="text-xs font-semibold text-accent-deep hover:underline"
              >
                Edit legal payout name
              </button>
            )
          )}
        </div>

        <div className="space-y-3 pt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Payout bank accounts</p>
            {isAuthenticated && (
              <HiveButton
                type="button"
                variant="ghost"
                className="h-btn-sm"
                onClick={() => {
                  setBankFormError('')
                  setAddingBank(prev => !prev)
                }}
              >
                <Plus size={14} className="mr-1" />
                {addingBank ? 'Close' : 'Add bank'}
              </HiveButton>
            )}
          </div>

          {!isAuthenticated ? (
            <p className="text-xs text-muted">Sign in as a creator to manage your verified payout bank accounts.</p>
          ) : bankAccountsQuery.isLoading ? (
            <p className="text-xs text-muted">Loading payout bank accounts…</p>
          ) : bankAccountsQuery.isError ? (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-destructive/10 p-3 text-xs text-destructive">
              <span>{getApiErrorMessage(bankAccountsQuery.error)}</span>
              <button type="button" onClick={() => bankAccountsQuery.refetch()} className="font-bold underline">Retry</button>
            </div>
          ) : accounts.length === 0 ? (
            <p className="text-xs text-muted">No payout bank accounts linked yet.</p>
          ) : (
            <div className="space-y-2">
              {accounts.map(account => (
                <div key={account.id} className="flex items-center gap-3 rounded-xl border border-line bg-page p-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft">
                    <CreditCard className="text-accent-deep" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{account.bank_name} •••• {account.account_last4}</p>
                    <p className="truncate text-xs text-muted">{account.account_name}</p>
                  </div>
                  {account.is_default ? (
                    <HivePill variant="good">Default</HivePill>
                  ) : (
                    <HiveButton
                      type="button"
                      variant="ghost"
                      className="h-btn-sm"
                      disabled={setDefaultMutation.isPending}
                      onClick={() => setDefaultMutation.mutate(account.id)}
                    >
                      Make default
                    </HiveButton>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${account.bank_name} ending in ${account.account_last4}`}
                    disabled={removeBankMutation.isPending}
                    onClick={() => removeBankMutation.mutate(account.id)}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-destructive"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {addingBank && isAuthenticated && (
            <form onSubmit={handleAddBankSubmit} className="space-y-2 rounded-xl border border-line bg-page p-3">
              {bankFormError && <p role="alert" className="text-xs text-destructive">{bankFormError}</p>}
              {banksQuery.isError ? (
                <div className="flex items-center justify-between text-xs text-destructive">
                  <span>{getApiErrorMessage(banksQuery.error)}</span>
                  <button type="button" onClick={() => banksQuery.refetch()} className="font-bold underline">Retry banks</button>
                </div>
              ) : (
                <label className="block text-xs font-semibold text-muted">
                  Bank
                  <select
                    required
                    value={bankCode}
                    onChange={e => setBankCode(e.target.value)}
                    disabled={banksQuery.isLoading}
                    className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink"
                  >
                    <option value="">{banksQuery.isLoading ? 'Loading Nigerian banks…' : 'Select a bank'}</option>
                    {(banksQuery.data?.data ?? []).map(bank => (
                      <option key={bank.code} value={bank.code}>{bank.name}</option>
                    ))}
                  </select>
                </label>
              )}
              <label className="block text-xs font-semibold text-muted">
                Account number (10-digit NUBAN)
                <input
                  required
                  inputMode="numeric"
                  maxLength={10}
                  value={accountNumber}
                  onChange={e => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="0123456789"
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink"
                />
              </label>
              {isApiError(addBankMutation.error) && addBankMutation.error.fieldErrors.account_number && (
                <p className="text-xs text-destructive">{addBankMutation.error.fieldErrors.account_number}</p>
              )}
              <HiveButton type="submit" className="h-btn-sm w-full" disabled={addBankMutation.isPending || banksQuery.isLoading}>
                {addBankMutation.isPending ? 'Verifying account…' : 'Verify & add account'}
              </HiveButton>
            </form>
          )}
        </div>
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
