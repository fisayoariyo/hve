'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Plus } from 'lucide-react'
import { HiveCard } from '@/components/hive/HiveCard'
import { HexAvatar } from '@/components/hive/PrototypeSVGs'
import { useHiveAuth } from '@/lib/hive-auth'

const AVATAR_COLORS = ['#FDE7B8', '#D6E4FD', '#F9D3E4', '#CDEFE0', '#E3D7F7']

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
  const {
    creator,
    creatorCommunities,
    activeCreatorCommunityId,
    setActiveCreatorCommunityId,
    isLoading,
    isAuthenticated,
  } = useHiveAuth()

  const [viewScope, setViewScope] = useState<'active' | 'all'>('active')

  const selectedId = viewScope === 'all' ? 'all' : activeCreatorCommunityId || creatorCommunities[0]?.id || ''
  const current = creatorCommunities.find(community => community.id === selectedId) ?? creatorCommunities[0]
  const totalMembers =
    viewScope === 'all'
      ? creatorCommunities.reduce((sum, item) => sum + item.member_count, 0)
      : current?.member_count ?? 0

  const planLabel = creator
    ? `${creator.plan.charAt(0).toUpperCase()}${creator.plan.slice(1)} plan`
    : 'Creator studio'

  return (
    <div className="space-y-4 text-ink">
      <header className="flex items-center gap-3">
        <HexAvatar size={44} skin="#5A3A22" bg={AVATAR_COLORS[0]} />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">
            {isLoading
              ? 'Loading studio…'
              : `${planLabel} · ${creatorCommunities.length} ${creatorCommunities.length === 1 ? 'community' : 'communities'}`}
          </p>
          <label className="sr-only" htmlFor="community-switcher">Switch your community</label>
          <select
            id="community-switcher"
            value={selectedId || 'all'}
            onChange={event => {
              const val = event.target.value
              if (val === 'all') {
                setViewScope('all')
              } else {
                setViewScope('active')
                setActiveCreatorCommunityId(val)
              }
            }}
            className="mt-1 max-w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm font-bold"
          >
            <option value="all">All my communities</option>
            {creatorCommunities.map(community => (
              <option key={community.id} value={community.id}>
                {community.name} ({community.role})
              </option>
            ))}
          </select>
        </div>
        <Link href="/dashboard/create" aria-label="Create" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-white shadow-[0_3px_0_var(--accent-deep)]"><Plus size={24} /></Link>
      </header>

      {!isLoading && isAuthenticated && creatorCommunities.length === 0 && (
        <HiveCard className="flex items-center justify-between gap-3 p-4">
          <div>
            <b className="block text-sm">Launch your first community</b>
            <p className="text-xs text-muted">Set up your Hive to manage spaces, tiers, posts, and payouts.</p>
          </div>
          <Link href="/onboarding/artiste" className="shrink-0 rounded-full bg-accent px-4 py-2 text-xs font-bold text-white">
            Create community
          </Link>
        </HiveCard>
      )}

      {!isLoading && !isAuthenticated && (
        <HiveCard className="flex items-center justify-between gap-3 p-4">
          <div>
            <b className="block text-sm">Sign in to load your live studio</b>
            <p className="text-xs text-muted">Connect your creator account to view your communities and settings.</p>
          </div>
          <Link href="/login?next=/dashboard" className="shrink-0 rounded-full bg-accent px-4 py-2 text-xs font-bold text-white">
            Log in
          </Link>
        </HiveCard>
      )}

      <nav aria-label="Creator shortcuts" className="flex gap-2 overflow-x-auto pb-1">
        {[
          ['Products', '/dashboard/store'],
          ['Masterclass builder', '/dashboard/store?new=masterclass'],
          ['Tiers', '/dashboard/memberships'],
          ['Polls', '/dashboard/community?tab=polls'],
          ['Biggest fans', '/dashboard/members?filter=top-fans'],
          ['Scouts', '/dashboard/scouts'],
          ['Jenny AI', '/dashboard/jenny'],
          ['Plan', '/dashboard/tools?screen=plans'],
          ['Analytics', '/dashboard/analytics'],
          ['Members', '/dashboard/members'],
          ['Settings', '/dashboard/settings'],
        ].map(([label, href]) => <Link key={label} href={href} className="shrink-0 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold">{label}</Link>)}
      </nav>

      <HiveCard className="space-y-3">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1"><p className="text-xs text-muted">Earnings this month{selectedId === 'all' ? ' · all communities' : ''}</p><p className="mt-1 text-2xl font-extrabold tabular-nums">{money(842500)}</p></div>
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

      {selectedId === 'all' && creatorCommunities.length > 0 && <HiveCard className="space-y-3">
        <div className="flex items-center"><h2 className="flex-1 font-bold">By community</h2><Link href="/dashboard/community" className="text-sm font-bold text-accent-deep">See all {creatorCommunities.length}</Link></div>
        <div className="divide-y divide-line">
          {creatorCommunities.map((community, index) => {
            const share = totalMembers > 0 ? Math.max(8, Math.round(community.member_count / totalMembers * 100)) : 20
            return <button key={community.id} type="button" onClick={() => { setViewScope('active'); setActiveCreatorCommunityId(community.id) }} className="flex min-h-[68px] w-full items-center gap-3 py-2 text-left">
              <HexAvatar size={34} skin="#5A3A22" bg={AVATAR_COLORS[index % AVATAR_COLORS.length]} />
              <span className="min-w-0 flex-1"><b className="block truncate text-sm">{community.name}</b><span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-accent" style={{ width: `${share}%` }} /></span></span>
              <span className="text-right"><b className="block text-xs tabular-nums">{community.member_count.toLocaleString()} {community.member_word}</b><span className="text-xs font-semibold text-muted capitalize">{community.role}</span></span>
            </button>
          })}
        </div>
      </HiveCard>}

      {selectedId === 'all' && <HiveCard>
        <h2 className="font-bold">Needs your attention</h2>
        <div className="mt-2 divide-y divide-line">
          <Link href="/dashboard/tools?screen=moderation" className="flex min-h-[62px] items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-destructive/10 text-destructive"><ArrowDownRight size={18} /></span>
            <span className="flex-1"><b className="block text-sm">Moderation queue</b><span className="text-xs text-muted">Review held posts and member reports</span></span>
          </Link>
          <Link href="/dashboard/wallet" className="flex min-h-[62px] items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-honey-soft text-honey"><ArrowUpRight size={18} /></span>
            <span className="flex-1"><b className="block text-sm">Payout verification</b><span className="text-xs text-muted">KYC status: {creator?.kyc_status ?? 'none'}</span></span>
          </Link>
        </div>
      </HiveCard>}

      <div className="grid grid-cols-2 gap-3">
        {[
          ['Total members', totalMembers.toLocaleString('en-NG'), current ? `in ${current.name}` : 'all communities'],
          ['Your role', viewScope === 'all' ? (creator?.plan ?? 'creator') : (current?.role ?? 'owner'), current?.visibility ?? 'public'],
          ['KYC status', creator?.kyc_status ?? 'none', creator?.payout_schedule ?? 'weekly'],
          ['Community limit', creator ? (creator.community_limit === 0 ? 'Unlimited' : String(creator.community_limit)) : '1', `${creatorCommunities.length} active`],
        ].map(([label, value, note]) => <div key={label} className="rounded-[20px] border border-line bg-surface p-4">
          <span className="text-xs text-muted">{label}</span><b className="mt-1 block text-xl capitalize">{value}</b><span className="text-xs font-semibold text-good">{note}</span>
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
