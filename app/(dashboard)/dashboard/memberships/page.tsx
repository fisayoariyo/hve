'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Crown, Check, Edit, Plus, Trash2 } from 'lucide-react'
import { usePrototype } from '@/lib/prototype-state'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { Switch } from '@/components/ui/switch'
import { useHiveAuth } from '@/lib/hive-auth'
import { getApiErrorMessage, studioApi, type PriceInterval, type Tier } from '@/lib/api'

export default function MembershipsPage() {
  const { showToast } = usePrototype()
  const { activeCreatorCommunity, isAuthenticated } = useHiveAuth()
  const cid = activeCreatorCommunity?.id ?? ''
  const queryClient = useQueryClient()

  const [editingTier, setEditingTier] = useState<Tier | null>(null)
  const [creatingTier, setCreatingTier] = useState(false)
  const [tierName, setTierName] = useState('')
  const [tierRank, setTierRank] = useState('1')
  const [tierPerks, setTierPerks] = useState('')
  const [tierTrial, setTierTrial] = useState('0')
  const [monthlyNaira, setMonthlyNaira] = useState('')
  const [yearlyNaira, setYearlyNaira] = useState('')
  const [lifetimeNaira, setLifetimeNaira] = useState('')
  const [saving, setSaving] = useState(false)

  // Local messaging toggles (not in openapi.yaml)
  const [tierMessaging, setTierMessaging] = useState({
    free: { memberDMs: false, creatorDMs: false, groupChat: false },
    inner: { memberDMs: true, creatorDMs: true, groupChat: true },
  })
  const [paidDMs, setPaidDMs] = useState(true)
  const [paidDMPrice, setPaidDMPrice] = useState('300')

  const tiersQuery = useQuery({
    queryKey: ['studio-tiers', cid],
    queryFn: () => studioApi.listTiers(cid),
    enabled: Boolean(cid && isAuthenticated),
  })

  const tiers = [...(tiersQuery.data?.data ?? [])].sort((a, b) => a.rank - b.rank)

  const openEditor = (tier: Tier) => {
    setEditingTier(tier)
    setCreatingTier(false)
    setTierName(tier.name)
    setTierRank(String(tier.rank))
    setTierPerks(tier.perks.join('\n'))
    setTierTrial(String(tier.trial_days))
    const m = tier.prices.find(p => p.interval === 'month')
    const y = tier.prices.find(p => p.interval === 'year')
    const l = tier.prices.find(p => p.interval === 'lifetime')
    setMonthlyNaira(m ? String(Math.round(m.price.amount / 100)) : '')
    setYearlyNaira(y ? String(Math.round(y.price.amount / 100)) : '')
    setLifetimeNaira(l ? String(Math.round(l.price.amount / 100)) : '')
  }

  const openCreate = () => {
    setEditingTier(null)
    setCreatingTier(true)
    const maxRank = tiers.reduce((best, t) => Math.max(best, t.rank), 0)
    setTierName('')
    setTierRank(String(Math.min(20, maxRank + 1)))
    setTierPerks('')
    setTierTrial('7')
    setMonthlyNaira('2500')
    setYearlyNaira('')
    setLifetimeNaira('')
  }

  const syncPriceInterval = async (tierId: string, interval: PriceInterval, value: string, existing?: boolean) => {
    const trimmed = value.trim()
    if (!trimmed) {
      if (existing) await studioApi.removeTierPrice(cid, tierId, interval)
      return
    }
    const naira = Number(trimmed)
    if (!Number.isFinite(naira) || naira < 100) {
      throw new Error(`Minimum ${interval} price is ₦100.`)
    }
    await studioApi.setTierPrice(cid, tierId, interval, {
      amount: Math.round(naira * 100),
    })
  }

  const handleSaveTier = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!cid) return
    const perks = tierPerks.split('\n').map(v => v.trim()).filter(Boolean).slice(0, 12)
    setSaving(true)
    try {
      let saved: Tier
      if (editingTier) {
        saved = await studioApi.updateTier(cid, editingTier.id, {
          name: tierName.trim(),
          perks,
          ...(editingTier.is_free ? {} : { trial_days: Number(tierTrial) || 0 }),
        })
      } else {
        saved = await studioApi.createTier(cid, {
          name: tierName.trim(),
          rank: Number(tierRank) || 1,
          perks,
          trial_days: Number(tierTrial) || 0,
        })
      }

      if (!saved.is_free) {
        const hasMonth = editingTier?.prices.some(p => p.interval === 'month')
        const hasYear = editingTier?.prices.some(p => p.interval === 'year')
        const hasLife = editingTier?.prices.some(p => p.interval === 'lifetime')
        await syncPriceInterval(saved.id, 'month', monthlyNaira, hasMonth)
        await syncPriceInterval(saved.id, 'year', yearlyNaira, hasYear)
        await syncPriceInterval(saved.id, 'lifetime', lifetimeNaira, hasLife)
      }

      setEditingTier(null)
      setCreatingTier(false)
      showToast('Membership tier saved.')
      await queryClient.invalidateQueries({ queryKey: ['studio-tiers', cid] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save tier.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteTier = async (tier: Tier) => {
    if (!cid || tier.is_free) return
    try {
      await studioApi.archiveTier(cid, tier.id)
      showToast(`${tier.name} removed.`)
      await queryClient.invalidateQueries({ queryKey: ['studio-tiers', cid] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not remove tier.'))
    }
  }

  return (
    <div className="py-6">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold mb-1">Membership Tiers</h1>
          <p className="text-sm text-muted">
            {activeCreatorCommunity ? `Configure tiers for ${activeCreatorCommunity.name}` : 'Configure your Fan Club and paid tiers'}
          </p>
        </div>
        {cid && (
          <HiveButton onClick={openCreate}>
            <Plus size={15} className="mr-1" /> Add Tier
          </HiveButton>
        )}
      </div>

      {!cid && (
        <HiveCard className="p-6 text-center text-sm text-muted mb-6">
          Select or create a community in your Dashboard overview first.
        </HiveCard>
      )}

      {(creatingTier || editingTier) && (
        <HiveCard className="mb-6 p-5 space-y-3">
          <h2 className="font-bold">{editingTier ? `Edit ${editingTier.name}` : 'New paid tier'}</h2>
          <form onSubmit={e => void handleSaveTier(e)} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block text-sm">
                Tier name
                <input
                  required
                  maxLength={40}
                  value={tierName}
                  onChange={e => setTierName(e.target.value)}
                  placeholder="Inner Circle"
                  className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                />
              </label>
              {!editingTier && (
                <label className="block text-sm">
                  Rank (1–20)
                  <input
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={tierRank}
                    onChange={e => setTierRank(e.target.value)}
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
              )}
              {!editingTier?.is_free && (
                <label className="block text-sm">
                  Free trial (days, 0–30)
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={tierTrial}
                    onChange={e => setTierTrial(e.target.value)}
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
              )}
            </div>

            {!editingTier?.is_free && (
              <div className="grid sm:grid-cols-3 gap-3">
                <label className="block text-sm">
                  Monthly (₦)
                  <input
                    type="number"
                    min={100}
                    value={monthlyNaira}
                    onChange={e => setMonthlyNaira(e.target.value)}
                    placeholder="2500"
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
                <label className="block text-sm">
                  Yearly (₦)
                  <input
                    type="number"
                    min={100}
                    value={yearlyNaira}
                    onChange={e => setYearlyNaira(e.target.value)}
                    placeholder="25000"
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
                <label className="block text-sm">
                  Lifetime (₦)
                  <input
                    type="number"
                    min={100}
                    value={lifetimeNaira}
                    onChange={e => setLifetimeNaira(e.target.value)}
                    placeholder="50000"
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
              </div>
            )}

            <label className="block text-sm">
              Perks (one per line, max 12)
              <textarea
                rows={4}
                value={tierPerks}
                onChange={e => setTierPerks(e.target.value)}
                placeholder={'Exclusive drops\nMembers-only spaces'}
                className="mt-1 w-full rounded-lg border border-line bg-page p-3 text-sm"
              />
            </label>

            <div className="flex gap-2">
              <HiveButton type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Tier'}</HiveButton>
              <HiveButton type="button" variant="ghost" onClick={() => { setEditingTier(null); setCreatingTier(false) }}>Cancel</HiveButton>
            </div>
          </form>
        </HiveCard>
      )}

      {tiersQuery.isLoading ? (
        <p className="text-sm text-muted">Loading tiers…</p>
      ) : tiersQuery.isError ? (
        <p role="alert" className="text-sm text-red">{getApiErrorMessage(tiersQuery.error)}</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {tiers.map(tier => {
            const monthPrice = tier.prices.find(p => p.interval === 'month')
            return (
              <div key={tier.id} className={`bg-card rounded-xl border p-6 ${!tier.is_free ? 'border-primary/50' : 'border-line'}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Crown className={`w-6 h-6 ${tier.is_free ? 'text-muted-foreground' : 'text-primary'}`} />
                    <h3 className="font-semibold text-lg">{tier.name}</h3>
                  </div>
                  <div className="flex gap-1">
                    <HiveButton variant="ghost" onClick={() => openEditor(tier)}>
                      <Edit size={14} className="mr-1" /> Edit
                    </HiveButton>
                    {!tier.is_free && (
                      <HiveButton variant="icon" aria-label={`Delete ${tier.name}`} className="text-red" onClick={() => void handleDeleteTier(tier)}>
                        <Trash2 size={14} />
                      </HiveButton>
                    )}
                  </div>
                </div>
                <p className="text-2xl font-bold">
                  {tier.is_free ? 'Free' : monthPrice ? `${monthPrice.price.display}/mo` : tier.prices[0]?.price.display || 'No price set'}
                </p>
                {tier.trial_days > 0 && <p className="text-xs text-muted mt-1">{tier.trial_days}-day free trial</p>}
                <div className="mt-4 space-y-2">
                  {tier.perks.map((b, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <Check size={14} className="text-primary" />{b}
                    </div>
                  ))}
                </div>
                {tier.prices.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-line space-y-2">
                    <p className="text-xs text-muted">Pricing Options</p>
                    <div className="flex flex-wrap gap-2">
                      {tier.prices.map(p => (
                        <span key={p.id} className="text-xs bg-accent text-white px-2 py-1 rounded">
                          {p.price.display}/{p.interval}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <section className="mt-6 space-y-3">
        <div><h2 className="text-lg font-bold">Tiers and messaging</h2><p className="text-sm text-muted">Choose who can message each other and join tier chats.</p></div>
        {([
          ['free', 'Fan Club', 'Free'],
          ['inner', 'Inner Circle', 'Paid'],
        ] as const).map(([tier, label, priceLabel]) => (
          <div key={tier} className="rounded-2xl border border-line bg-surface p-4">
            <div className="mb-2 flex items-center justify-between"><b>{label}</b><span className="text-sm font-bold">{priceLabel}</span></div>
            <div className="divide-y divide-line">
              {([
                ['memberDMs', 'Fans can DM each other'],
                ['creatorDMs', 'Fans can DM me'],
                ['groupChat', 'Tier group chat'],
              ] as const).map(([key, text]) => (
                <div key={key} className="flex min-h-[50px] items-center gap-3">
                  <span className="flex-1 text-sm">{text}</span>
                  <Switch
                    checked={tierMessaging[tier][key]}
                    onCheckedChange={checked => setTierMessaging(current => ({ ...current, [tier]: { ...current[tier], [key]: checked } }))}
                    aria-label={`${label}: ${text}`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center gap-3"><span className="flex-1 font-bold">Paid DMs</span><Switch checked={paidDMs} onCheckedChange={setPaidDMs} aria-label="Paid DMs" /></div>
          <label className="mt-3 block text-sm text-muted" htmlFor="paid-dm-price">Price per message (coins)</label>
          <input id="paid-dm-price" type="number" min="1" value={paidDMPrice} onChange={event => setPaidDMPrice(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3 text-sm text-ink" />
          <p className="mt-2 text-xs text-muted">Reply within 3 days or the fan is refunded automatically.</p>
        </div>
      </section>
    </div>
  )
}
