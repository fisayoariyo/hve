'use client'

import { useState, type FormEvent, type ChangeEvent } from 'react'
import Link from 'next/link'
import { Plus, Upload, Users } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveField } from '@/components/hive/HiveField'
import { HiveChip } from '@/components/hive/HiveChip'
import { HivePill } from '@/components/hive/HivePill'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { usePrototype } from '@/lib/prototype-state'
import { formatCurrency } from '@/lib/mock-data'

type Scout = {
  id: string
  name: string
  email: string
  handle: string
  source: string
  clicks: number
  joins: number
  paid: number
  revenue: number
  earned: number
  pending: number
  share: number
  since: string
  status: 'Active' | 'Paused' | 'New'
}

const scoutNames = ['Tobi Adeyemi', 'Kemi Bello', 'Dayo Ojo', 'Ada Nwosu', 'Femi Lawal', 'Bisi Ade', 'Tolu Akin', 'Zara Musa', 'Obi Eze', 'Lola Fash', 'Kay Martins', 'Seyi Balogun', 'Ngozi Obi', 'Tunde Bakare']
const scoutJoins = [41, 33, 28, 22, 19, 17, 14, 12, 9, 7, 5, 3, 1, 0]
const scoutPaidRates = [.55, .5, .6, .4, .45, .5, .35, .5, .3, .4, .6, .3, 1, 0]
const scoutSources = ['Instagram story', 'WhatsApp status', 'X (Twitter)', 'TikTok bio', 'WhatsApp groups', 'YouTube description']
const INITIAL_SCOUTS: Scout[] = scoutNames.map((name, index) => {
  const joins = scoutJoins[index]
  const paid = Math.round(joins * scoutPaidRates[index])
  const share = index === 0 ? 35 : 30
  const revenue = paid * 15000
  const earned = Math.round(revenue * share / 100)
  const email = `${name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/\.$/, '')}@mail.com`
  return {
    id: `scout-${index}`,
    name,
    email,
    handle: `@${name.split(' ')[0].toLowerCase()}`,
    source: scoutSources[index % scoutSources.length],
    clicks: joins * 14 + index * 9 + 11,
    joins,
    paid,
    revenue,
    earned,
    pending: Math.round(earned * (index % 3 === 0 ? .3 : .15)),
    share,
    since: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'][index % 8],
    status: index === 9 ? 'Paused' : index >= 12 ? 'New' : 'Active',
  }
})

const INITIAL_RESOURCES = ['Lagos Light flyer', '30-second promo video', 'WhatsApp sales copy']
const PRODUCTS = [
  { id: 'membership', name: 'Inner Circle membership', detail: 'First 3 months · ₦5,000/mo', price: 15000, minimum: 30 },
  { id: 'early-release', name: 'Lagos Light (early release)', detail: 'Exclusive music · ₦2,500', price: 2500, minimum: 30 },
  { id: 'drum-kit', name: 'Halo Drum Kit Vol. 1', detail: 'Drum kit · ₦12,000', price: 12000, minimum: 30 },
  { id: 'masterclass', name: 'Drum Mixing Masterclass', detail: '6 lessons · ₦25,000', price: 25000, minimum: 30 },
  { id: 'album', name: 'Lagos Light (Album)', detail: 'Album · 10 tracks · ₦6,000', price: 6000, minimum: 30 },
]

const formatNaira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`

export default function ScoutsPage() {
  const { state, showToast, openModal } = usePrototype()
  const [enabled, setEnabled] = useState(true)
  const [scouts, setScouts] = useState(INITIAL_SCOUTS)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [share, setShare] = useState('30')
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'Active' | 'New' | 'Deactivated'>('All')
  const [sort, setSort] = useState<'paid' | 'revenue' | 'newest'>('paid')
  const [selectedScoutId, setSelectedScoutId] = useState('')
  const [shareDraft, setShareDraft] = useState('')
  const [resources, setResources] = useState(INITIAL_RESOURCES)
  const [applications, setApplications] = useState([
    { name: 'Rita Uche', handle: '@rita', reason: 'I run a 2k-member producers WhatsApp group', detail: 'Fan Club member since Sep' },
    { name: 'Ebuka Nnadi', handle: '@ebuka', reason: 'Beat review TikTok, 18k followers', detail: 'Inner Circle since Oct' },
  ])
  const [challengeEnded, setChallengeEnded] = useState(false)
  const [challengeOpen, setChallengeOpen] = useState(false)
  const [challengeTitle, setChallengeTitle] = useState('November sprint')
  const [challengeGoal, setChallengeGoal] = useState('10')
  const [challengeReward, setChallengeReward] = useState('₦20,000 bonus')
  const [productShares, setProductShares] = useState<Record<string, string>>({
    membership: '30', 'early-release': '30', 'drum-kit': '30', masterclass: '30', album: '30',
  })
  const [enabledProducts, setEnabledProducts] = useState<Record<string, boolean>>({
    membership: true, 'early-release': true, 'drum-kit': true, masterclass: true, album: false,
  })

  const selectedScout = scouts.find(scout => scout.id === selectedScoutId)
  const totalEarned = scouts.reduce((sum, scout) => sum + scout.earned, 0)
  const totalPending = scouts.reduce((sum, scout) => sum + scout.pending, 0)
  const totalRevenue = scouts.reduce((sum, scout) => sum + scout.revenue, 0)
  const filteredScouts = scouts
    .filter(scout => filter === 'All' || (filter === 'Deactivated' ? scout.status === 'Paused' : scout.status === filter))
    .filter(scout => `${scout.name} ${scout.handle}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => sort === 'revenue' ? b.revenue - a.revenue : sort === 'newest' ? b.since.localeCompare(a.since) : b.paid - a.paid)

  const addScout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Scout was not added.')
    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalizedEmail)) {
      setError('Enter a valid email address.')
      return
    }
    if (scouts.some(scout => scout.email.toLowerCase() === normalizedEmail)) {
      setError('This person is already a Scout.')
      return
    }
    const amount = Number(share)
    if (!Number.isInteger(amount) || amount < 1 || amount > 70) {
      setError('Set a share from 1% to 70%.')
      return
    }
    const name = normalizedEmail.split('@')[0].replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, letter => letter.toUpperCase())
    setScouts(current => [...current, {
      id: `${Date.now()}`,
      name,
      email: normalizedEmail,
      handle: `@${normalizedEmail.split('@')[0]}`,
      source: 'not shared yet',
      clicks: 0,
      joins: 0,
      paid: 0,
      revenue: 0,
      earned: 0,
      pending: 0,
      share: amount,
      since: 'Nov',
      status: 'New',
    }])
    setEmail('')
    setShare('30')
    setError('')
    setInviteOpen(false)
    setFilter('New')
    showToast(`${name} is now a Scout. Their invite link is ready.`)
  }

  const uploadScouts = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Scout list was not uploaded.')
    showToast(`${file.name} is ready to import.`)
    event.target.value = ''
  }

  const toggleScout = (id: string) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Scout status was not changed.')
    setScouts(current => current.map(scout => scout.id === id
      ? { ...scout, status: scout.status === 'Paused' ? 'Active' : 'Paused' }
      : scout))
  }

  const actOnApplication = (index: number, approve: boolean) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Scout application was not changed.')
    const application = applications[index]
    if (approve && application) {
      setScouts(current => [...current, {
        id: `approved-${Date.now()}`,
        name: application.name,
        email: `${application.handle.slice(1)}@mail.com`,
        handle: application.handle,
        source: 'not shared yet',
        clicks: 0,
        joins: 0,
        paid: 0,
        revenue: 0,
        earned: 0,
        pending: 0,
        share: 30,
        since: 'Nov',
        status: 'New',
      }])
    }
    setApplications(current => current.filter((_, itemIndex) => itemIndex !== index))
    showToast(approve ? 'Scout application approved.' : 'Scout application declined.')
  }

  const saveShare = () => {
    if (!selectedScout) return
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Scout share was not changed.')
    const amount = Number(shareDraft)
    if (!Number.isInteger(amount) || amount < 30 || amount > 70 || amount % 5 !== 0) {
      return showToast('Set a Scout share from 30% to 70% in 5% steps.')
    }
    setScouts(current => current.map(scout => scout.id === selectedScout.id ? { ...scout, share: amount } : scout))
    showToast('Scout share saved.')
  }

  const uploadResource = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Resource was not uploaded.')
    setResources(current => [file.name, ...current])
    event.target.value = ''
    showToast('Resource added. Scouts will be notified.')
  }

  return (
    <div className="space-y-4 py-4">
      <header className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold">Community Scouts</h1>
          <p className="text-sm text-muted">Fans who grow your community</p>
        </div>
        <Switch
          checked={enabled}
          onCheckedChange={checked => {
            if (state.x.guest) return openModal('account')
            if (state.x.offline) return showToast('No internet connection. Scouts setting was not changed.')
            setEnabled(checked)
          }}
          aria-label="Scouts programme on"
        />
      </header>

      <div className="grid grid-cols-2 gap-3">
        <HiveCard><p className="text-xs text-muted">Active Scouts</p><p className="text-xl font-bold">148</p></HiveCard>
        <HiveCard><p className="text-xs text-muted">Members from Scouts</p><p className="text-xl font-bold">327</p><p className="text-xs font-semibold text-good">+41 this month</p></HiveCard>
        <HiveCard><p className="text-xs text-muted">Revenue from Scouts</p><p className="text-xl font-bold">₦1.2m</p></HiveCard>
        <HiveCard><p className="text-xs text-muted">Paid to Scouts</p><p className="text-xl font-bold">₦214k</p></HiveCard>
      </div>

      <div className="flex flex-wrap gap-2">
        <HiveButton onClick={() => state.x.guest ? openModal('account') : setInviteOpen(true)}>
          <Plus size={16} className="mr-1" /> Add a Scout
        </HiveButton>
        <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-bold">
          <Upload size={16} aria-hidden="true" /> Bulk upload
          <input type="file" accept=".csv,.txt" aria-label="Bulk upload Scouts" onChange={uploadScouts} className="sr-only" />
        </label>
      </div>

      <HiveCard className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <div><h2 className="font-bold">Scout earnings</h2><p className="text-xs text-muted">This month</p></div>
          <HivePill variant="honey">{formatCurrency(totalEarned - totalPending)} paid</HivePill>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><p className="text-xs text-muted">Scouts earned</p><p className="font-bold">{formatCurrency(totalEarned)}</p><p className="text-xs text-muted">from {formatCurrency(totalRevenue)} in sales</p></div>
          <div><p className="text-xs text-muted">In Scouts&apos; wallets</p><p className="font-bold">{formatCurrency(totalEarned - totalPending)}</p><p className="text-xs text-muted">{formatCurrency(totalPending)} lands tomorrow</p></div>
        </div>
        <div className="h-20 rounded-xl bg-soft p-3" aria-label="Weekly Scout earnings trend">
          <div className="flex h-full items-end gap-2">{[18, 22, 27, 33].map((height, index) => <span key={index} className="flex-1 rounded-t bg-accent" style={{ height: `${height}%` }} />)}</div>
        </div>
        <p className="text-xs font-semibold text-muted">Top earners</p>
        <div className="divide-y divide-line">
          {scouts.slice().sort((a, b) => b.earned - a.earned).slice(0, 3).map(scout => <button key={scout.id} type="button" onClick={() => { setSelectedScoutId(scout.id); setShareDraft(String(scout.share)) }} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-soft text-sm font-bold text-accent-deep">{scout.name.slice(0, 1)}</span>
            <span className="min-w-0 flex-1"><b className="block truncate text-sm">{scout.name}</b><span className="text-xs text-muted">{scout.paid} paying members · {scout.share}% share</span></span>
            <b className="text-sm">{formatCurrency(scout.earned)}</b>
          </button>)}
        </div>
      </HiveCard>

      <HiveCard className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2"><h2 className="font-bold">Challenges</h2><HiveButton className="h-btn-sm" onClick={() => setChallengeOpen(true)}><Plus size={14} className="mr-1" /> New</HiveButton></div>
        <p className="text-sm text-muted">Give Scouts a goal and a prize. Everyone sees the leaderboard.</p>
        <div className="space-y-2 rounded-xl bg-page p-3">
          <div className="flex items-center justify-between gap-2"><span><b className="text-sm">{challengeTitle}</b><span className="block text-xs text-muted">First to {challengeGoal} paying members · {challengeReward}</span></span><HivePill variant={challengeEnded ? 'default' : 'honey'}>{challengeEnded ? 'Ended' : 'Ends 30 Nov'}</HivePill></div>
          {[['Tobi Adeyemi', 8], ['Kemi Bello', 6], ['Dayo Ojo', 5]].map(([name, count], index) => <div key={name} className="space-y-1">
            <div className="flex items-center gap-2 text-xs"><b>{index + 1}</b><span className="flex-1">{name}</span><b>{count} / {challengeGoal}</b></div>
            <div className="ml-5 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, Number(count) / Number(challengeGoal) * 100)}%` }} /></div>
          </div>)}
          {!challengeEnded && <div className="flex gap-2"><HiveButton variant="ghost" className="h-btn-sm flex-1" onClick={() => showToast('Reminder sent to 148 Scouts.')}>Nudge Scouts</HiveButton><HiveButton variant="ghost" className="h-btn-sm flex-1" onClick={() => { setChallengeEnded(true); showToast('Challenge ended.') }}>End now</HiveButton></div>}
        </div>
      </HiveCard>

      <HiveCard className="space-y-3 p-4">
        <h2 className="font-bold">Share by product</h2>
        <p className="text-xs text-muted">Set what Scouts earn on each product. Selar&apos;s minimum is 30%, or 20% on products from ₦50,000.</p>
        {PRODUCTS.map(product => <div key={product.id} className="space-y-2 rounded-xl border border-line p-3">
          <div className="flex items-center gap-3"><span className="min-w-0 flex-1"><b className="block truncate text-sm">{product.name}</b><span className="text-xs text-muted">{product.detail}</span></span><input
            type="checkbox"
            aria-label={`Scouts earn on ${product.name}`}
            checked={enabledProducts[product.id] ?? false}
            onChange={event => {
              if (state.x.guest) return openModal('account')
              if (state.x.offline) return showToast('No internet connection. Product share was not changed.')
              setEnabledProducts(current => ({ ...current, [product.id]: event.target.checked }))
            }}
          /></div>
          {enabledProducts[product.id] && <div className="flex items-center gap-3">
            <label className="flex h-10 w-24 items-center rounded-lg border border-line bg-page px-2">
              <input aria-label={`Scout share for ${product.name}`} type="number" min={product.minimum} max="70" step="5" value={productShares[product.id] ?? String(product.minimum)} onChange={event => setProductShares(current => ({ ...current, [product.id]: event.target.value }))} className="min-w-0 flex-1 bg-transparent text-sm" />
              <span className="text-xs text-muted">%</span>
            </label>
            <p className="text-xs text-muted">Scout earns <b className="text-ink">{formatNaira(Math.round(product.price * (Number(productShares[product.id]) || product.minimum) / 100))}</b> per sale · Minimum {product.minimum}%</p>
          </div>}
        </div>)}
      </HiveCard>

      <HiveCard className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2"><h2 className="font-bold">Scout resources</h2><label className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-line px-3 text-xs font-bold"><Upload size={14} />Upload<input type="file" multiple accept=".png,.jpg,.jpeg,.mp4,.txt,.pdf" aria-label="Upload Scout resource" onChange={uploadResource} className="sr-only" /></label></div>
        <p className="text-sm text-muted">Flyers, videos and sales copy your Scouts can share. They get a notification when you add something.</p>
        <div className="divide-y divide-line">{resources.map((resource, index) => <div key={`${resource}-${index}`} className="flex min-h-12 items-center gap-2 py-2">
          <span className="min-w-0 flex-1"><b className="block truncate text-sm">{resource}</b><span className="text-xs text-muted">Added {index === 0 ? '2 Nov' : index === 1 ? '30 Oct' : '28 Oct'}</span></span>
          <HiveButton variant="ghost" className="h-btn-sm shrink-0" aria-label={`Remove ${resource}`} onClick={() => { if (state.x.guest) return openModal('account'); setResources(current => current.filter((_, itemIndex) => itemIndex !== index)); showToast('Resource removed.') }}>Remove</HiveButton>
        </div>)}</div>
      </HiveCard>

      {applications.length > 0 && <section className="space-y-2">
        <h2 className="px-1 text-xs font-extrabold uppercase tracking-wide text-muted">Want to be a Scout</h2>
        {applications.map((application, index) => <HiveCard key={application.handle} className="space-y-3 p-4">
          <div><b>{application.name}</b><span className="ml-2 text-xs text-muted">{application.handle} · {application.detail}</span></div>
          <p className="text-sm">“{application.reason}”</p>
          <div className="flex gap-2"><HiveButton className="flex-1" onClick={() => actOnApplication(index, true)}>Approve</HiveButton><HiveButton variant="ghost" className="flex-1" onClick={() => actOnApplication(index, false)}>Decline</HiveButton></div>
        </HiveCard>)}
      </section>}

      <HiveCard className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-3"><div><h2 className="font-bold">Your Scouts</h2><p className="text-xs text-muted">148 in total · {scouts.length} most active</p></div></div>
        <HiveField label="Search Scouts" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search Scouts" />
        <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Scout filters">{(['All', 'Active', 'New', 'Deactivated'] as const).map(option => <HiveChip key={option} active={filter === option} onClick={() => setFilter(option)}>{option}</HiveChip>)}</div>
        <label className="block text-xs font-semibold text-muted">Sort by<select aria-label="Sort Scouts" value={sort} onChange={event => setSort(event.target.value as typeof sort)} className="mt-1 h-10 w-full rounded-lg border border-line bg-page px-3 text-sm text-ink"><option value="paid">Paying members</option><option value="revenue">Revenue</option><option value="newest">Newest</option></select></label>
        <div className="divide-y divide-line">
          {filteredScouts.length === 0 && <p className="py-3 text-sm text-muted">No Scouts match. Try another filter.</p>}
          {filteredScouts.map(scout => <div key={scout.id} className="flex min-h-16 items-center gap-2 py-2">
            <button type="button" onClick={() => { setSelectedScoutId(scout.id); setShareDraft(String(scout.share)) }} className="flex min-w-0 flex-1 items-center gap-3 text-left">
              <Users size={18} className="shrink-0 text-accent" aria-hidden="true" />
              <span className="min-w-0 flex-1"><b className="block truncate text-sm">{scout.name}</b><span className="block text-xs text-muted">{scout.clicks} clicks · {scout.joins} joined · {scout.paid} paying · mostly {scout.source}</span></span>
            </button>
            <span className="hidden shrink-0 text-right sm:block"><b className="block text-sm">{formatNaira(scout.revenue)}</b><span className="text-xs text-muted">earned {formatNaira(scout.earned)}</span></span>
            <HivePill variant={scout.status === 'Active' ? 'good' : 'default'}>{scout.status === 'Paused' ? 'Deactivated' : scout.status}</HivePill>
          </div>)}
        </div>
      </HiveCard>

      <HiveCard className="space-y-3 p-4">
        <div><h2 className="font-bold">Creator partners</h2><p className="text-sm text-muted">Other creators can promote your masterclasses and community for a share.</p></div>
        <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-soft text-sm font-bold">F</span><span className="min-w-0 flex-1"><b className="block text-sm">Funmi Laughs</b><span className="text-xs text-muted">Promoting Make Your First Beat · 15%</span></span><HivePill variant="good">Active</HivePill></div>
        <HiveButton variant="ghost" onClick={() => showToast('Creator partner invite sent.')}>Invite a creator partner</HiveButton>
      </HiveCard>

      <p className="text-xs text-muted">Commission goes into each Scout&apos;s Selar wallet a day after the sale. Scouts withdraw to their own bank.</p>

      <Sheet open={inviteOpen} onOpenChange={setInviteOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[85dvh] max-w-[540px] space-y-4 overflow-y-auto rounded-t-sheet bg-surface">
          <div><SheetTitle>Add a Scout</SheetTitle><SheetDescription>Send an invite link to someone who can grow your community.</SheetDescription></div>
          <form onSubmit={addScout} className="space-y-3">
            <HiveField label="Email address" type="email" required value={email} onChange={event => { setEmail(event.target.value); setError('') }} placeholder="name@example.com" />
            <label className="block text-sm">Share (%)<input type="number" min="1" max="70" required value={share} onChange={event => setShare(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
            {error && <p role="alert" className="text-sm text-red">{error}</p>}
            <HiveButton type="submit" className="w-full">Add and send their link</HiveButton>
          </form>
        </SheetContent>
      </Sheet>

      <Sheet open={Boolean(selectedScout)} onOpenChange={open => { if (!open) setSelectedScoutId('') }}>
        {selectedScout && <SheetContent side="bottom" className="mx-auto max-h-[90dvh] max-w-[540px] space-y-4 overflow-y-auto rounded-t-sheet bg-surface">
          <div><SheetTitle>{selectedScout.name}</SheetTitle><SheetDescription>{selectedScout.handle} · Scout since {selectedScout.since}</SheetDescription></div>
          <div className="grid grid-cols-2 gap-2">
            {[['Link clicks', selectedScout.clicks], ['Joined', `${selectedScout.joins} · ${selectedScout.paid} paying`], ['Revenue brought in', formatNaira(selectedScout.revenue)], ['Earned', `${formatNaira(selectedScout.earned)} · ${formatNaira(selectedScout.pending)} settling`]].map(([label, value]) => <HiveCard key={label} className="min-w-0 p-3"><p className="text-xs text-muted">{label}</p><p className="mt-1 truncate text-sm font-bold">{value}</p></HiveCard>)}
          </div>
          <HiveCard className="space-y-2 p-4">
            <p className="text-xs text-muted">Their link</p>
            <div className="flex items-center gap-2"><span className="min-w-0 flex-1 break-all text-sm font-semibold">nectrr.example/halo-house?s={selectedScout.handle.slice(1)}</span><HiveButton variant="ghost" className="h-btn-sm shrink-0" onClick={async () => {
              try {
                await navigator.clipboard.writeText(`https://nectrr.example/halo-house?s=${selectedScout.handle.slice(1)}`)
                showToast('Scout link copied.')
              } catch {
                showToast('Could not copy the Scout link.')
              }
            }}>Copy</HiveButton></div>
            <p className="text-xs text-muted">Most clicks from {selectedScout.source}</p>
          </HiveCard>
          <div>
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">Earned by product</h3>
            <HiveCard className="divide-y divide-line p-0">
              {[[0.62, 'Inner Circle membership'], [0.26, 'Drum Mixing Masterclass'], [0.12, 'Halo Drum Kit Vol. 1']].map(([ratio, product]) => <div key={product} className="flex min-h-11 items-center gap-2 px-3 text-sm"><span className="flex-1">{product}</span><b>{formatNaira(Math.round(selectedScout.earned * Number(ratio)))}</b></div>)}
            </HiveCard>
          </div>
          <div>
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">People they brought in</h3>
            {selectedScout.joins > 0
              ? <HiveCard className="divide-y divide-line p-0">{['Tobi Adeyemi', 'Kemi Bello'].map((name, index) => <div key={name} className="flex min-h-11 items-center gap-2 px-3 text-sm"><span className="flex-1"><b>{name}</b><span className="block text-xs text-muted">{index ? '30 Oct' : '2 Nov'} · {index ? 'Fan Club' : 'Inner Circle'}</span></span><span className="text-xs">{index ? 'Free member' : `+${formatNaira(Math.round(5000 * selectedScout.share / 100))}`}</span></div>)}</HiveCard>
              : <HiveCard className="p-3 text-sm text-muted">Nobody has joined from {selectedScout.name.split(' ')[0]}&apos;s link yet.</HiveCard>}
          </div>
          <label className="block text-sm font-semibold">{selectedScout.name.split(' ')[0]}&apos;s share (%)
            <input type="number" min="30" max="70" step="5" value={shareDraft} onChange={event => setShareDraft(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" />
          </label>
          <div className="flex flex-wrap gap-2">
            <HiveButton className="flex-1" onClick={saveShare}>Save share</HiveButton>
            <HiveButton asChild variant="ghost" className="flex-1"><Link href="/dashboard/inbox">Message</Link></HiveButton>
          </div>
          <p className="text-xs text-muted">{formatNaira(selectedScout.earned - selectedScout.pending)} in their wallet · {formatNaira(selectedScout.pending)} lands tomorrow</p>
          <div className="flex gap-2"><HiveButton variant="ghost" className="flex-1" onClick={() => toggleScout(selectedScout.id)}>{selectedScout.status === 'Paused' ? 'Reactivate' : 'Deactivate'}</HiveButton><HiveButton variant="ghost" className="flex-1 text-red" onClick={() => {
            if (state.x.guest) return openModal('account')
            if (state.x.offline) return showToast('No internet connection. Scout was not removed.')
            if (!window.confirm('Remove this demo Scout?')) return
            setScouts(current => current.filter(scout => scout.id !== selectedScout.id))
            setSelectedScoutId('')
            showToast('Scout removed.')
          }}>Remove as a Scout</HiveButton></div>
        </SheetContent>}
      </Sheet>

      <Sheet open={challengeOpen} onOpenChange={setChallengeOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[85dvh] max-w-[540px] space-y-4 overflow-y-auto rounded-t-sheet bg-surface">
          <div><SheetTitle>New Scout challenge</SheetTitle><SheetDescription>Set a goal and reward for your community Scouts.</SheetDescription></div>
          <label className="block text-sm font-semibold">Challenge name<input value={challengeTitle} onChange={event => setChallengeTitle(event.target.value)} required className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
          <label className="block text-sm font-semibold">Paying members goal<input type="number" min="1" value={challengeGoal} onChange={event => setChallengeGoal(event.target.value)} required className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
          <label className="block text-sm font-semibold">Reward<input value={challengeReward} onChange={event => setChallengeReward(event.target.value)} required className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
          <HiveButton className="w-full" onClick={() => {
            if (state.x.guest) return openModal('account')
            if (state.x.offline) return showToast('No internet connection. Challenge was not created.')
            if (!challengeTitle.trim() || Number(challengeGoal) < 1 || !challengeReward.trim()) return showToast('Add a name, goal and reward.')
            setChallengeEnded(false)
            setChallengeOpen(false)
            showToast('Scout challenge created.')
          }}>Create challenge</HiveButton>
        </SheetContent>
      </Sheet>
    </div>
  )
}
