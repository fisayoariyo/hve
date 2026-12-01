'use client'
import { useEffect, useState } from 'react'
import { usePrototype } from '@/lib/prototype-state'
import { HiveButton } from '@/components/hive/HiveButton'

import { Crown, Check, Edit } from 'lucide-react'
import { MEMBERSHIP_TIERS } from '@/lib/mock-data'
import { Switch } from '@/components/ui/switch'

export default function MembershipsPage() {
  const { state, showToast, openModal } = usePrototype()
  const [prices, setPrices] = useState<Record<string, number>>({})
  const [editing, setEditing] = useState<string | null>(null)
  const [price, setPrice] = useState('')
  const [tierMessaging, setTierMessaging] = useState({
    free: { memberDMs: false, creatorDMs: false, groupChat: false },
    inner: { memberDMs: true, creatorDMs: true, groupChat: true },
  })
  const [paidDMs, setPaidDMs] = useState(true)
  const [paidDMPrice, setPaidDMPrice] = useState('300')
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.creator-prices.v1') || '{}')
      if (saved && typeof saved === 'object') {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPrices(saved)
      }
    } catch { /* Keep initial prices. */ }
  }, [])
  const save = (id: string) => {
    if (state.x.offline) return showToast('No internet connection. Price was not saved.')
    const amount = Number(price)
    if (!Number.isFinite(amount) || amount < 0 || price === '') return showToast('Enter a valid price.')
    const next = { ...prices, [id]: amount }
    setPrices(next); localStorage.setItem('nectrr-hive.creator-prices.v1', JSON.stringify(next)); setEditing(null); showToast('Membership price saved.')
  }
  const toggleTierMessage = (tier: 'free' | 'inner', key: 'memberDMs' | 'creatorDMs' | 'groupChat', checked: boolean) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Setting was not changed.')
    setTierMessaging(current => ({ ...current, [tier]: { ...current[tier], [key]: checked } }))
  }
  return (
    <div className="py-6">
      <h1 className="font-display text-2xl font-bold mb-1">Membership Tiers</h1>
      <p className="text-sm text-muted mb-6">Configure your Fan Club and Inner Circle</p>
      <div className="grid md:grid-cols-2 gap-6">
        {(state.x.empty ? [] : MEMBERSHIP_TIERS.slice(0, 2)).map((tier: any) => (
          <div key={tier.id} className={`bg-card rounded-xl border p-6 ${tier.id === 'inner' ? 'border-primary/50' : 'border-line'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2"><Crown className={`w-6 h-6 ${tier.color}`} /><h3 className="font-semibold text-lg">{tier.name}</h3></div>
              <HiveButton variant="ghost" onClick={() => { if (state.x.guest) return openModal('account'); setEditing(tier.id); setPrice(String(prices[tier.id] ?? tier.price)) }}><Edit size={14} className="mr-1" /> Edit</HiveButton>
            </div>
            <p className="text-2xl font-bold">{(prices[tier.id] ?? tier.price) === 0 ? 'Free' : `\u20A6${(prices[tier.id] ?? tier.price).toLocaleString('en-NG')}/mo`}</p>
            {editing === tier.id && <form onSubmit={event => { event.preventDefault(); save(tier.id) }} className="mt-3 flex gap-2"><input aria-label={`${tier.name} monthly price`} type="number" min="0" value={price} onChange={event => setPrice(event.target.value)} className="w-32 rounded-lg border border-line bg-page p-2 text-sm" /><HiveButton type="submit">Save</HiveButton><HiveButton type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</HiveButton></form>}
            <div className="mt-4 space-y-2">{(tier.benefits ?? []).map((b: string, i: number) => <div key={i} className="flex items-center gap-2 text-sm"><Check size={14} className="text-primary" />{b}</div>)}</div>
            {tier.id === 'inner' && (
              <div className="mt-4 pt-4 border-t border-line space-y-2">
                <p className="text-xs text-muted">Pricing Options</p>
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs bg-accent px-2 py-1 rounded">\u20A62,500/mo</span>
                  <span className="text-xs bg-accent px-2 py-1 rounded">\u20A625,000/yr</span>
                  <span className="text-xs bg-accent px-2 py-1 rounded">\u20A650,000 lifetime</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      <section className="mt-6 space-y-3">
        <div><h2 className="text-lg font-bold">Tiers and messaging</h2><p className="text-sm text-muted">Choose who can message each other and join tier chats.</p></div>
        {([
          ['free', 'Fan Club', 'Free'],
          ['inner', 'Inner Circle', '₦5,000/mo'],
        ] as const).map(([tier, label, priceLabel]) => <div key={tier} className="rounded-2xl border border-line bg-surface p-4">
          <div className="mb-2 flex items-center justify-between"><b>{label}</b><span className="text-sm font-bold">{priceLabel}</span></div>
          <div className="divide-y divide-line">
            {([
              ['memberDMs', 'Fans can DM each other'],
              ['creatorDMs', 'Fans can DM me'],
              ['groupChat', 'Tier group chat'],
            ] as const).map(([key, text]) => <div key={key} className="flex min-h-[50px] items-center gap-3">
              <span className="flex-1 text-sm">{text}</span>
              <Switch checked={tierMessaging[tier][key]} onCheckedChange={checked => toggleTierMessage(tier, key, checked)} aria-label={`${label}: ${text}`} />
            </div>)}
          </div>
        </div>)}
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center gap-3"><span className="flex-1 font-bold">Paid DMs</span><Switch checked={paidDMs} onCheckedChange={checked => setPaidDMs(checked)} aria-label="Paid DMs" /></div>
          <label className="mt-3 block text-sm text-muted" htmlFor="paid-dm-price">Price per message (coins)</label>
          <input id="paid-dm-price" type="number" min="1" value={paidDMPrice} onChange={event => setPaidDMPrice(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3 text-sm text-ink" />
          <p className="mt-2 text-xs text-muted">Reply within 3 days or the fan is refunded automatically.</p>
        </div>
      </section>
    </div>
  )
}
