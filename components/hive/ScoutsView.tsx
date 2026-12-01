'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Search, Share2, Users } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { usePrototype, COMMUNITIES } from '@/lib/prototype-state'
import { formatCurrency } from '@/lib/mock-data'

type ScoutCommunity = {
  id: string
  name: string
  creator: string
  share: number
  price: number
  clicks: number
  sales: number
  earned: number
  added: number
  slug: string
}

type NetworkCommunity = {
  id: string
  name: string
  creator: string
  category: string
  price: number
  share: number
  members: number
  rating: string
}

const firstNames = ['Ama', 'Tunde', 'Zara', 'Kemi', 'Obi', 'Lola', 'Seyi', 'Ife', 'Nneka', 'Bayo', 'Chi', 'Dayo', 'Eko', 'Femi', 'Gbenga', 'Hauwa', 'Ikenna', 'Jide', 'Kunle', 'Musa']
const lastNames = ['Keys', 'Vibes', 'Studio', 'Laughs', 'Fit', 'Beats', 'Reads', 'Cooks', 'Art', 'Pod', 'Sounds', 'Dance', 'Films', 'Lens', 'Style']
const shares = [30, 35, 40, 30, 50]
const fallbackPrices = [2000, 2500, 3000, 5000, 1500]

const networkCommunities: NetworkCommunity[] = [
  { id: 'n0', name: 'Tolu Digital Club', creator: 'Social media coach', category: 'Business', price: 5000, share: 40, members: 1240, rating: '4.3' },
  { id: 'n1', name: 'Creator Lab NG', creator: 'YouTube creators', category: 'Business', price: 3000, share: 50, members: 860, rating: '4.3' },
  { id: 'n2', name: 'Kilo Sounds Crew', creator: 'Beatmaker', category: 'Music', price: 2500, share: 35, members: 2310, rating: '4.3' },
  { id: 'n3', name: 'Ife Shoots', creator: 'Photographer', category: 'Lifestyle', price: 2000, share: 40, members: 640, rating: '4.3' },
  { id: 'n4', name: 'Dami Money Circle', creator: 'Personal finance', category: 'Business', price: 4000, share: 45, members: 1520, rating: '4.3' },
  { id: 'n5', name: 'Glow by Amara', creator: 'Skincare', category: 'Lifestyle', price: 2500, share: 50, members: 980, rating: '4.3' },
  { id: 'n6', name: 'Writers Hub', creator: 'Freelance writers', category: 'Business', price: 3000, share: 35, members: 410, rating: '4.3' },
  { id: 'n7', name: 'Chef Ronke’s Kitchen', creator: 'Food business', category: 'Lifestyle', price: 2000, share: 40, members: 720, rating: '4.3' },
  { id: 'n8', name: 'Design with Seyi', creator: 'UI designers', category: 'Business', price: 5000, share: 30, members: 330, rating: '4.3' },
  { id: 'n9', name: 'Voice Coach Bimbo', creator: 'Singers', category: 'Music', price: 3500, share: 40, members: 560, rating: '4.3' },
  { id: 'n10', name: 'Afro Dance Lab', creator: 'Dance', category: 'Fitness', price: 2000, share: 40, members: 1890, rating: '4.3' },
  { id: 'n11', name: 'Run Lagos', creator: 'Running club', category: 'Fitness', price: 1500, share: 50, members: 1110, rating: '4.3' },
  { id: 'n12', name: 'MC Lekan Laughs', creator: 'Comedian', category: 'Comedy', price: 1500, share: 45, members: 270, rating: '4.3' },
  { id: 'n13', name: 'Growth Naija', creator: 'Marketers', category: 'Business', price: 6000, share: 40, members: 690, rating: '4.3' },
  { id: 'n14', name: 'Braids by Kemi', creator: 'Hair business', category: 'Lifestyle', price: 2500, share: 35, members: 450, rating: '4.3' },
  { id: 'n15', name: 'The Lagos Pod', creator: 'Podcast', category: 'Comedy', price: 2000, share: 40, members: 380, rating: '4.3' },
  { id: 'n16', name: 'Faith Notes', creator: 'Bible study', category: 'Lifestyle', price: 1000, share: 50, members: 1430, rating: '4.3' },
  { id: 'n17', name: 'Code Lagos', creator: 'Developers', category: 'Business', price: 8000, share: 30, members: 220, rating: '4.3' },
  { id: 'n18', name: 'Kicks Plug', creator: 'Sneakers', category: 'Lifestyle', price: 3000, share: 45, members: 510, rating: '4.3' },
  { id: 'n19', name: 'Lift with Tobi', creator: 'Strength coach', category: 'Fitness', price: 4000, share: 40, members: 300, rating: '4.3' },
]

function createScoutCommunities(): ScoutCommunity[] {
  const communities = COMMUNITIES.map(community => ({
    id: community.id,
    name: community.name,
    creator: community.id === 'kilo' ? 'DJ' : community.role,
    slug: community.id,
  }))

  for (let i = 0; communities.length < 100; i += 1) {
    const lastName = lastNames[(i * 7) % lastNames.length]
    communities.push({
      id: `g${i}`,
      name: `${firstNames[i % firstNames.length]} ${lastName}`,
      creator: lastName === 'Laughs' ? 'Comedian' : lastName === 'Fit' ? 'Fitness' : 'Creator',
      slug: `${firstNames[i % firstNames.length]}-${lastName}`.toLowerCase(),
    })
  }

  return communities.map((community, index) => {
    const r = (index * 37 + 11) % 23
    const price = community.id === 'halo'
      ? 5000
      : community.id === 'funmi'
        ? 3000
        : community.id === 'remi'
          ? 4000
          : fallbackPrices[index % fallbackPrices.length]
    const sales = Math.max(0, Math.floor((r - 9 - (index % 5)) / 4))

    return {
      ...community,
      share: shares[index % shares.length],
      price,
      clicks: r * 9 + (index % 7),
      sales,
      earned: Math.round(sales * price * shares[index % shares.length] / 100 * 3),
      added: 100 - index,
    }
  })
}

const scoutCommunities = createScoutCommunities()
const networkCategories = ['All', 'Music', 'Fitness', 'Business', 'Comedy', 'Lifestyle']

export function ScoutsView() {
  const { state, showToast } = usePrototype()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'earning' | 'new'>('all')
  const [sort, setSort] = useState<'earned' | 'share' | 'new'>('earned')
  const [visibleCount, setVisibleCount] = useState(20)
  const [showNetwork, setShowNetwork] = useState(false)
  const [networkQuery, setNetworkQuery] = useState('')
  const [networkCategory, setNetworkCategory] = useState('All')
  const [networkSort, setNetworkSort] = useState<'popular' | 'earn' | 'share'>('popular')
  const [networkMember, setNetworkMember] = useState(false)
  const [networkPayment, setNetworkPayment] = useState<'card' | 'wallet'>('card')
  const [scoutedNetworkIds, setScoutedNetworkIds] = useState<string[]>([])
  const [selectedScout, setSelectedScout] = useState<ScoutCommunity | null>(null)
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkCommunity | null>(null)
  const [networkJoinOpen, setNetworkJoinOpen] = useState(false)

  const scoutingTotal = scoutCommunities.reduce((total, community) => total + community.earned, 0)
  const walletTotal = Math.round(scoutingTotal * 0.86)
  const scoutQuery = query.trim().toLowerCase()
  const filteredScouts = useMemo(() => scoutCommunities
    .filter(community => (
      (filter === 'all' || (filter === 'earning' ? community.sales > 0 : community.sales === 0)) &&
      (!scoutQuery || `${community.name} ${community.creator}`.toLowerCase().includes(scoutQuery))
    ))
    .sort((a, b) => sort === 'share' ? b.share - a.share : sort === 'new' ? b.added - a.added : b.earned - a.earned), [filter, scoutQuery, sort])

  const networkQueryText = networkQuery.trim().toLowerCase()
  const filteredNetwork = useMemo(() => networkCommunities
    .filter(community => (
      (networkCategory === 'All' || community.category === networkCategory) &&
      (!networkQueryText || `${community.name} ${community.creator}`.toLowerCase().includes(networkQueryText))
    ))
    .sort((a, b) => networkSort === 'earn'
      ? b.price * b.share - a.price * a.share
      : networkSort === 'share'
        ? b.share - a.share
        : b.members - a.members), [networkCategory, networkQueryText, networkSort])

  const copyLink = async (url: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(url)
      showToast(successMessage)
    } catch {
      showToast('Unable to copy the link. Please copy it manually.')
    }
  }

  const closeDetails = () => {
    setSelectedScout(null)
    setSelectedNetwork(null)
    setNetworkJoinOpen(false)
  }

  const featuredNetwork = networkQueryText ? null : filteredNetwork.slice().sort((a, b) => b.price * b.share * b.members - a.price * a.share * a.members)[0]
  const otherNetwork = featuredNetwork ? filteredNetwork.filter(community => community.id !== featuredNetwork.id) : filteredNetwork

  return (
    <>
      {showNetwork ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setShowNetwork(false)} aria-label="Back to Scouting" className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink">←</button>
            <div>
              <h2 className="text-base font-extrabold text-ink">Find more to promote</h2>
              <p className="text-xs text-muted">Communities open to Scouts</p>
            </div>
          </div>
          {!networkMember && (
            <div className="space-y-2 rounded-2xl border border-[#F2CD80] bg-[#FFF2CF] p-4 text-ink">
              <b>Join the Scout network</b>
              <p className="text-sm">₦3,000 a year. Scout for any community open to Scouts and earn on every new member. Communities you already Scout for stay free.</p>
              <button type="button" onClick={() => setNetworkJoinOpen(true)} className="min-h-10 rounded-full bg-honey px-4 text-sm font-bold text-ink">Join for ₦3,000/year</button>
            </div>
          )}
          <label className="flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3">
            <Search size={17} className="text-muted" />
            <span className="sr-only">Search the network</span>
            <input value={networkQuery} onChange={event => setNetworkQuery(event.target.value)} placeholder="Search communities" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
          <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Network categories">
            {networkCategories.map(category => <button key={category} type="button" aria-pressed={networkCategory === category} onClick={() => setNetworkCategory(category)} className={`min-h-9 shrink-0 rounded-full border px-3 text-xs font-semibold ${networkCategory === category ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-ink'}`}>{category}</button>)}
          </div>
          <label className="flex items-center justify-between gap-3 text-sm text-muted">
            Sort by
            <select aria-label="Sort network communities" value={networkSort} onChange={event => setNetworkSort(event.target.value as typeof networkSort)} className="h-9 rounded-lg border border-line bg-surface px-2 font-semibold text-ink">
              <option value="popular">Best selling</option>
              <option value="earn">Most per sale</option>
              <option value="share">Highest share</option>
            </select>
          </label>
          {featuredNetwork && (
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-muted">Featured</h3>
              <button type="button" onClick={() => setSelectedNetwork(featuredNetwork)} className="w-full rounded-2xl border border-line bg-surface p-4 text-left">
                <span className="text-xs font-bold text-honey-deep">★ Top earner this week</span>
                <b className="mt-2 block text-lg">{featuredNetwork.name}</b>
                <span className="mt-1 block text-sm text-muted">{featuredNetwork.creator} · {formatCurrency(featuredNetwork.price)}/mo · {featuredNetwork.members.toLocaleString()} members · ★ {featuredNetwork.rating}</span>
                <span className="mt-3 inline-flex rounded-full bg-soft px-3 py-1 text-xs font-bold text-accent-deep">{scoutedNetworkIds.includes(featuredNetwork.id) ? 'Scouting' : `Earn ${formatCurrency(Math.round(featuredNetwork.price * featuredNetwork.share / 100 * 3))}`}</span>
                <span className="ml-2 text-xs text-muted">{featuredNetwork.share}% for 3 months</span>
              </button>
            </section>
          )}
          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-muted">{networkQueryText ? `${otherNetwork.length} results` : 'More communities'}</h3>
            <div className="space-y-2">
              {otherNetwork.map(community => (
                <button key={community.id} type="button" onClick={() => setSelectedNetwork(community)} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-accent-deep"><Users size={20} /></span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm">{community.name}</b>
                    <span className="block text-xs text-muted">{community.creator}</span>
                    <span className="mt-1 inline-block rounded-full bg-soft px-2 py-0.5 text-[11px] font-semibold text-accent-deep">{scoutedNetworkIds.includes(community.id) ? 'Scouting' : `Earn ${formatCurrency(Math.round(community.price * community.share / 100 * 3))}`}</span>
                    <span className="ml-2 text-[11px] text-muted">{community.share}% · {community.members.toLocaleString()} members</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          <header>
            <h2 className="text-base font-extrabold leading-tight text-ink">Scouting</h2>
            <p className="text-xs text-muted">Earn when people join communities through your link</p>
          </header>
          <section className="space-y-3 rounded-3xl bg-ink p-5 text-white">
            <div>
              <span className="block text-xs text-neutral-300">Earned this month</span>
              <b className="text-3xl font-extrabold">{formatCurrency(scoutingTotal)}</b>
              <span className="mt-1 block text-xs text-neutral-300">from {scoutCommunities.length} communities you Scout for</span>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-white/10 pt-3 text-xs">
              <span><b>{formatCurrency(walletTotal)}</b> <span className="text-neutral-300">in your wallet</span></span>
              <span><b>{formatCurrency(scoutingTotal - walletTotal)}</b> <span className="text-neutral-300">lands tomorrow</span></span>
            </div>
            <Link href="/wallet" className="inline-flex min-h-10 items-center rounded-full bg-honey px-4 text-xs font-bold text-ink">Withdraw to bank</Link>
          </section>
          <section className="space-y-3 rounded-2xl border border-line bg-surface p-4">
            <div>
              <b>One link for everything</b>
              <p className="mt-1 text-xs leading-5 text-muted">Your Scout page lists every community you Scout for, so you only share one link.</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-line bg-page p-2">
              <span className="min-w-0 flex-1 break-all text-xs">nectrr.example/scout/tobi</span>
              <button type="button" onClick={() => void copyLink('https://nectrr.example/scout/tobi', 'Your Scout link copied!')} className="min-h-9 shrink-0 rounded-full bg-accent px-3 text-xs font-bold text-white">Copy</button>
            </div>
          </section>
          <label className="flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3">
            <Search size={17} className="text-muted" />
            <span className="sr-only">Search communities you Scout for</span>
            <input value={query} onChange={event => { setQuery(event.target.value); setVisibleCount(20) }} placeholder={`Search ${scoutCommunities.length} communities`} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
          <div className="flex gap-2" role="group" aria-label="Scout filters">
            {([
              ['all', 'All'],
              ['earning', 'Earning'],
              ['new', 'Not shared yet'],
            ] as const).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => { setFilter(value); setVisibleCount(20) }} className={`min-h-9 flex-1 rounded-full border px-2 text-xs font-semibold ${filter === value ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-ink'}`}>{label}</button>
            ))}
          </div>
          <label className="flex items-center justify-between gap-3 text-sm text-muted">
            Sort by
            <select aria-label="Sort by" value={sort} onChange={event => setSort(event.target.value as typeof sort)} className="h-9 rounded-lg border border-line bg-surface px-2 font-semibold text-ink">
              <option value="earned">Top earning</option>
              <option value="share">Highest share</option>
              <option value="new">Newest</option>
            </select>
          </label>
          <div>
            <p className="mb-2 text-xs text-muted">{filteredScouts.length} result{filteredScouts.length === 1 ? '' : 's'}</p>
            {filteredScouts.length ? (
              <div className="divide-y divide-line rounded-2xl border border-line bg-surface px-3">
                {filteredScouts.slice(0, visibleCount).map(community => (
                  <div key={community.id} className="flex items-center gap-2 py-3">
                    <button type="button" onClick={() => setSelectedScout(community)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-accent-deep"><Users size={19} /></span>
                      <span className="min-w-0 flex-1">
                        <b className="block truncate text-sm">{community.name}</b>
                        <span className="block truncate text-xs text-muted">{community.share}% · {community.sales ? `${community.sales} member${community.sales === 1 ? '' : 's'} · ${formatCurrency(community.earned)}` : 'No members yet'}</span>
                      </span>
                    </button>
                    <button type="button" aria-label={`Copy link for ${community.name}`} onClick={() => void copyLink(`https://nectrr.example/${community.slug}?s=tobi`, `Link for ${community.name} copied!`)} className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted"><Share2 size={17} /></button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-line bg-surface p-5 text-center">
                <b>Nothing matches</b>
                <p className="mt-1 text-sm text-muted">Try another name or filter.</p>
              </div>
            )}
            {filteredScouts.length > visibleCount && <button type="button" onClick={() => setVisibleCount(count => count + 20)} className="mt-3 min-h-11 w-full rounded-full border border-line bg-surface text-sm font-semibold">Show more ({filteredScouts.length - visibleCount} left)</button>}
          </div>
          <button type="button" onClick={() => setShowNetwork(true)} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line bg-surface text-sm font-semibold text-ink">Find more to promote</button>
          <p className="text-xs leading-5 text-muted">Commission goes into your Selar wallet a day after each sale. Withdraw to your bank any time.</p>
        </div>
      )}

      <Sheet open={!!selectedScout || !!selectedNetwork || networkJoinOpen} onOpenChange={open => { if (!open) closeDetails() }}>
        <SheetContent side="bottom" className="mx-auto max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[26px] border-line bg-page px-5 pb-8 pt-6 text-ink">
          {networkJoinOpen ? (
            <div className="space-y-4">
              <SheetTitle className="text-xl">Join the Scout network</SheetTitle>
              <SheetDescription>Scout for any community open to Scouts and earn on every new member.</SheetDescription>
              <div className="divide-y divide-line rounded-2xl border border-line bg-surface px-4">
                <div className="flex justify-between py-3 text-sm"><span>Yearly membership</span><b>₦3,000</b></div>
                <div className="flex justify-between py-3 text-sm"><span>Communities you can Scout for</span><b>2,400+</b></div>
                <div className="flex justify-between py-3 text-sm"><span>Commission</span><b>20% to 70%</b></div>
                <div className="flex justify-between py-3 text-sm"><span>Paid to your wallet</span><b>Next day</b></div>
              </div>
              <div className="flex gap-2">
                <button type="button" aria-pressed={networkPayment === 'card'} onClick={() => setNetworkPayment('card')} className={`flex-1 rounded-full border py-3 text-sm font-semibold ${networkPayment === 'card' ? 'border-accent bg-soft text-accent-deep' : 'border-line bg-surface text-ink'}`}>Card</button>
                <button type="button" aria-pressed={networkPayment === 'wallet'} onClick={() => setNetworkPayment('wallet')} className={`flex-1 rounded-full border py-3 text-sm font-semibold ${networkPayment === 'wallet' ? 'border-accent bg-soft text-accent-deep' : 'border-line bg-surface text-ink'}`}>Wallet ({formatCurrency(state.coins)})</button>
              </div>
              <button type="button" onClick={() => { setNetworkMember(true); setNetworkJoinOpen(false); showToast('You’re in the Scout network') }} className="min-h-12 w-full rounded-full bg-accent text-sm font-bold text-white">Pay ₦3,000 and join</button>
              <p className="text-center text-xs text-muted">Renews yearly. Cancel any time.</p>
            </div>
          ) : selectedScout ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-soft text-accent-deep"><Users size={21} /></span>
                <div className="min-w-0 flex-1"><SheetTitle className="text-lg">{selectedScout.name}</SheetTitle><SheetDescription>{selectedScout.creator} · Inner Circle {formatCurrency(selectedScout.price)}/mo</SheetDescription></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-line bg-surface p-4"><span className="text-xs text-muted">Your share</span><b className="mt-1 block text-2xl">{selectedScout.share}%</b><span className="text-xs text-muted">{formatCurrency(Math.round(selectedScout.price * selectedScout.share / 100 * 3))} per member</span></div>
                <div className="rounded-2xl border border-line bg-surface p-4"><span className="text-xs text-muted">Earned</span><b className="mt-1 block text-2xl">{formatCurrency(selectedScout.earned)}</b><span className="text-xs text-muted">{selectedScout.sales} joined · {selectedScout.clicks} clicks</span></div>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-4"><span className="text-xs text-muted">Your link</span><div className="mt-2 flex items-center gap-2"><b className="min-w-0 flex-1 break-all text-xs">nectrr.example/{selectedScout.slug}?s=tobi</b><button type="button" onClick={() => void copyLink(`https://nectrr.example/${selectedScout.slug}?s=tobi`, 'Your Scout link copied!')} className="rounded-full bg-accent px-3 py-2 text-xs font-bold text-white">Copy</button></div></div>
              <div className="grid grid-cols-4 gap-2" role="group" aria-label="Share">
                {['WhatsApp', 'Instagram', 'TikTok', 'More'].map(label => <button key={label} type="button" onClick={() => showToast(label === 'Instagram' ? 'Story card ready for Instagram' : label === 'TikTok' ? 'Video card ready for TikTok' : label === 'More' ? 'Share sheet opens here' : 'Share card ready for WhatsApp')} className="min-h-12 rounded-xl border border-line bg-surface text-xs font-semibold">{label}</button>)}
              </div>
              <button type="button" onClick={() => showToast(`Flyers, videos and sales copy from ${selectedScout.creator}`)} className="min-h-11 w-full rounded-full border border-line bg-surface text-sm font-semibold">Resources from {selectedScout.creator}</button>
            </div>
          ) : selectedNetwork ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-soft text-accent-deep"><Users size={21} /></span><div className="min-w-0 flex-1"><SheetTitle className="text-lg">{selectedNetwork.name}</SheetTitle><SheetDescription>{selectedNetwork.creator} · {formatCurrency(selectedNetwork.price)}/mo · ★ {selectedNetwork.rating}</SheetDescription></div></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-line bg-surface p-4"><span className="text-xs text-muted">You earn</span><b className="mt-1 block text-2xl">{formatCurrency(Math.round(selectedNetwork.price * selectedNetwork.share / 100 * 3))}</b><span className="text-xs text-muted">per member · {selectedNetwork.share}% for 3 months</span></div>
                <div className="rounded-2xl border border-line bg-surface p-4"><span className="text-xs text-muted">Members from Scouts</span><b className="mt-1 block text-2xl">{selectedNetwork.members.toLocaleString()}</b><span className="text-xs text-muted">joined through Scouts</span></div>
              </div>
              <p className="text-sm leading-6 text-muted">You earn on each new member’s first 3 months of Inner Circle. Comes with share cards from the creator. Commission lands in your wallet a day after each payment.</p>
              {scoutedNetworkIds.includes(selectedNetwork.id) ? <p className="rounded-2xl bg-good/10 p-4 font-semibold text-good">You’re scouting for {selectedNetwork.name}. It’s on your Scout page and in your list.</p> : <button type="button" onClick={() => networkMember ? (setScoutedNetworkIds(current => [...current, selectedNetwork.id]), showToast('Added to your list · link ready')) : setNetworkJoinOpen(true)} className="min-h-12 w-full rounded-full bg-accent text-sm font-bold text-white">{networkMember ? 'Scout for this community' : 'Join the Scout network · ₦3,000/yr'}</button>}
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  )
}
