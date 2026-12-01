'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Plus } from 'lucide-react'
import { HiveCard } from '@/components/hive/HiveCard'
import { HexAvatar } from '@/components/hive/PrototypeSVGs'

const communities = [
  { id: 'halo', name: 'Halo House', description: 'Producer community', members: 1284, earnings: 842500, color: '#FDE7B8' },
  { id: 'academy', name: 'Halo Beats Academy', description: 'Masterclasses for producers', members: 2210, earnings: 1310000, color: '#D6E4FD' },
  { id: 'vocal', name: 'Halo Vocal Lab', description: 'Singers and toplines', members: 640, earnings: 214000, color: '#F9D3E4' },
  { id: 'afro', name: 'Afro House Society', description: 'DJs and dance music', members: 980, earnings: 302500, color: '#CDEFE0' },
  { id: 'lagos', name: 'Lagos Producers Club', description: 'Local meetups', members: 455, earnings: 98000, color: '#E3D7F7' },
  { id: 'kids', name: 'Halo Juniors', description: 'Teens learning music', members: 310, earnings: 61000, color: '#FDE7B8' },
  { id: 'gear', name: 'Studio Gear Talk', description: 'Gear reviews and deals', members: 1120, earnings: 45000, color: '#D6E4FD' },
  { id: 'sync', name: 'Sync and Licensing', description: 'Get your music placed', members: 270, earnings: 188000, color: '#CDEFE0' },
  { id: 'bts', name: 'Album BTS', description: 'Making of the album', members: 3900, earnings: 520000, color: '#F9D3E4' },
  { id: 'mentor', name: '1:1 Mentorship', description: 'Small paid group', members: 24, earnings: 240000, color: '#E3D7F7' },
]

const revenueSources = [
  ['Memberships', 520000],
  ['Masterclasses', 150000],
  ['Digital products', 76000],
  ['Gifts', 96000],
] as const
const weeklyEarnings = [180, 210, 205, 260, 310, 295, 360, 420]
const weeklyEarningsPoints = weeklyEarnings
  .map((amount, index) => `${10 + index * 300 / (weeklyEarnings.length - 1)},${100 - amount / 450 * 85}`)
  .join(' ')
const money = (amount: number) => `₦${amount.toLocaleString('en-NG')}`

export default function DashboardOverview() {
  const [selectedId, setSelectedId] = useState('halo')
  const current = communities.find(community => community.id === selectedId)
  const total = current?.earnings ?? communities.reduce((sum, community) => sum + community.earnings, 0)
  const featuredCommunities = [...communities].sort((a, b) => b.earnings - a.earnings).slice(0, 5)

  return (
    <div className="space-y-4 text-ink">
      <header className="flex items-center gap-3">
        <HexAvatar size={44} skin="#5A3A22" bg={current?.color ?? '#FDE7B8'} />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Label plan · {communities.length} communities</p>
          <label className="sr-only" htmlFor="community-switcher">Switch your community</label>
          <select
            id="community-switcher"
            value={selectedId}
            onChange={event => setSelectedId(event.target.value)}
            className="mt-1 max-w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm font-bold"
          >
            <option value="all">All my communities</option>
            {communities.map(community => <option key={community.id} value={community.id}>{community.name}</option>)}
          </select>
        </div>
        <Link href="/dashboard/create" aria-label="Create" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-white shadow-[0_3px_0_var(--accent-deep)]"><Plus size={24} /></Link>
      </header>

      <nav aria-label="Creator shortcuts" className="flex gap-2 overflow-x-auto pb-1">
        {[
          ['Products', '/dashboard/store'],
          ['Masterclass builder', '/dashboard/store?new=masterclass'],
          ['Tiers', '/dashboard/memberships'],
          ['Polls', '/dashboard/community?tab=polls'],
          ['Biggest fans', '/dashboard/members?filter=top-fans'],
          ['Scouts', '/dashboard/scouts'],
          ['Jenny AI', '/dashboard/jenny'],
          ['Plan', '/dashboard/settings#money'],
          ['Analytics', '/dashboard/analytics'],
          ['Members', '/dashboard/members'],
          ['Settings', '/dashboard/settings'],
        ].map(([label, href]) => <Link key={label} href={href} className="shrink-0 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold">{label}</Link>)}
      </nav>

      <HiveCard className="space-y-3">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1"><p className="text-xs text-muted">Earnings this month{selectedId === 'all' ? ' · all communities' : ''}</p><p className="mt-1 text-2xl font-extrabold tabular-nums">{money(total)}</p></div>
          <span className="rounded-full bg-good/10 px-2.5 py-1 text-xs font-bold text-good">+18%</span>
        </div>
        <svg className="h-28 w-full" viewBox="0 0 320 110" preserveAspectRatio="none" role="img" aria-label="Weekly earnings rising from 180 to 420 thousand naira">
          <line x1="10" y1="100" x2="310" y2="100" stroke="var(--line)" />
          <line x1="10" y1="55" x2="310" y2="55" stroke="var(--line)" strokeDasharray="3 4" />
          <polygon points={`10,100 ${weeklyEarningsPoints} 310,100`} fill="var(--soft)" />
          <polyline points={weeklyEarningsPoints} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="310" cy="20.67" r="5" fill="var(--accent)" />
        </svg>
        <p className="text-xs text-muted">Weekly earnings, last 8 weeks (₦ thousands)</p>
      </HiveCard>

      {selectedId === 'all' && <HiveCard className="space-y-3">
        <div className="flex items-center"><h2 className="flex-1 font-bold">By community</h2><Link href="/dashboard/community" className="text-sm font-bold text-accent-deep">See all {communities.length}</Link></div>
        <div className="divide-y divide-line">
          {featuredCommunities.map((community, index) => {
            const share = Math.max(8, Math.round(community.earnings / total * 100))
            const change = [12, 8, -4, 15, 3][index]
            return <button key={community.id} type="button" onClick={() => setSelectedId(community.id)} className="flex min-h-[68px] w-full items-center gap-3 py-2 text-left">
              <HexAvatar size={34} skin="#5A3A22" bg={community.color} />
              <span className="min-w-0 flex-1"><b className="block truncate text-sm">{community.name}</b><span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-accent" style={{ width: `${share}%` }} /></span></span>
              <span className="text-right"><b className="block text-xs tabular-nums">{money(community.earnings)}</b><span className={`text-xs font-bold ${change < 0 ? 'text-destructive' : 'text-good'}`}>{change > 0 ? '+' : ''}{change}%</span></span>
            </button>
          })}
        </div>
      </HiveCard>}

      {selectedId === 'all' && <HiveCard>
        <h2 className="font-bold">Needs your attention</h2>
        <div className="mt-2 divide-y divide-line">
          <Link href="/dashboard/analytics" className="flex min-h-[62px] items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-destructive/10 text-destructive"><ArrowDownRight size={18} /></span>
            <span className="flex-1"><b className="block text-sm">Studio Gear Talk</b><span className="text-xs text-muted">Earnings down 20% this month</span></span>
          </Link>
          <Link href="/dashboard/inbox" className="flex min-h-[62px] items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-honey-soft text-honey"><ArrowUpRight size={18} /></span>
            <span className="flex-1"><b className="block text-sm">3 paid DMs</b><span className="text-xs text-muted">Reply within 6h or fans are refunded</span></span>
          </Link>
        </div>
      </HiveCard>}

      <div className="grid grid-cols-2 gap-3">
        {[
          ['Paid members', selectedId === 'all' ? '4,180' : Math.round((current?.members ?? 0) * 0.32).toLocaleString('en-NG'), '+37 this month'],
          ['New members', '86', 'this month'],
          ['Weekly active fans', '58%', '+4 pts'],
          ['Gifts this month', '₦96k', '+42%'],
        ].map(([label, value, note]) => <div key={label} className="rounded-[20px] border border-line bg-surface p-4">
          <span className="text-xs text-muted">{label}</span><b className="mt-1 block text-xl">{value}</b><span className="text-xs font-semibold text-good">{note}</span>
        </div>)}
      </div>

      <HiveCard>
        <h2 className="font-bold">Earnings by source</h2>
        <div className="mt-3 space-y-3">
          {revenueSources.map(([label, amount]) => <div key={label}>
            <div className="flex justify-between gap-2 text-sm"><span>{label}</span><b className="tabular-nums">{money(amount)}</b></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-accent" style={{ width: `${amount / revenueSources[0][1] * 100}%` }} /></div>
          </div>)}
        </div>
      </HiveCard>

      <Link href="/dashboard/analytics" className="flex items-center gap-3 rounded-[22px] bg-ink p-4 text-white">
        <HexAvatar size={48} skin="#8D5524" bg="#E3D7F7" />
        <span className="min-w-0 flex-1"><span className="block text-xs text-white/70">Your biggest fan</span><b className="block text-lg">Kay</b><span className="block truncate text-xs text-white/70">Fan score 982 · ₦142k spent · 96-day streak</span></span>
        <span className="rounded-full bg-honey-soft px-3 py-1 text-xs font-bold text-[#6B4708]">#1</span>
      </Link>

      <HiveCard>
        <h2 className="font-bold">Top fans</h2>
        <div className="mt-2 divide-y divide-line">
          {[
            ['Kay', 'Level 9 · 1,450 coins gifted'],
            ['Tobi', 'Level 3 · 6-day streak'],
            ['Bisi', 'Level 7 · Masterclass grad'],
          ].map(([name, detail]) => <div key={name} className="flex min-h-[56px] items-center gap-3">
            <HexAvatar size={32} skin="#8D5524" bg="#E3D7F7" /><span><b className="block text-sm">{name}</b><span className="text-xs text-muted">{detail}</span></span>
          </div>)}
        </div>
      </HiveCard>
    </div>
  )
}
