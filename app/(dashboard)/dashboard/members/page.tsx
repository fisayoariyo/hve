'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { usePrototype } from '@/lib/prototype-state'
import Image from 'next/image'
import Link from 'next/link'
import { getEngagementLevel, formatNumber } from '@/lib/mock-data'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveChip } from '@/components/hive/HiveChip'
import { HiveField } from '@/components/hive/HiveField'
import { HivePill } from '@/components/hive/HivePill'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

const MEMBERS = [
  { id: '1', name: 'Chidi Amara', email: 'chidi@mail.com', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50', tier: 'Inner Circle', engagementPts: 8500, joinedDate: '2026-03-15', status: 'Muted' as const },
  { id: '2', name: 'Ada Music', email: 'ada@mail.com', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50', tier: 'Fan Club', engagementPts: 3200, joinedDate: '2026-05-20' },
  { id: '3', name: 'OG Listener', email: 'og@mail.com', image: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=50', tier: 'Inner Circle', engagementPts: 15200, joinedDate: '2026-01-10' },
  { id: '4', name: 'Folake Joy', email: 'folake@mail.com', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50', tier: 'Fan Club', engagementPts: 1800, joinedDate: '2026-08-01', status: 'Banned' as const },
  { id: '5', name: 'Kwesi Bass', email: 'kwesi@mail.com', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=50', tier: 'Inner Circle', engagementPts: 12000, joinedDate: '2026-02-28' },
]

const filters = ['All', 'Top Fans', 'Inner Circle', 'Fan Club', 'Muted', 'Banned'] as const
type Member = (typeof MEMBERS)[number] & { status?: 'Muted' | 'Banned'; moderator?: boolean }

function MembersPageContent() {
  const { state, showToast, openModal } = usePrototype()
  const searchParams = useSearchParams()
  const [members, setMembers] = useState<Member[]>(MEMBERS)
  const [filter, setFilter] = useState<(typeof filters)[number]>(() => searchParams.get('filter') === 'top-fans' ? 'Top Fans' : 'All')
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.creator-members.v1') || 'null')
      if (Array.isArray(saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMembers(saved)
      }
    } catch { /* Keep initial members. */ }
  }, [])
  const [selected, setSelected] = useState('')
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const member = members.find(item => item.id === selected)
  const visible = (state.x.empty ? [] : members).filter(item => (filter === 'All' || filter === 'Top Fans' || (filter === 'Muted' || filter === 'Banned' ? item.status === filter : item.tier === filter)) && item.name.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => filter === 'Top Fans' ? b.engagementPts - a.engagementPts : 0)
  function update(patch: Partial<Member>) {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Member was not changed.')
    setMembers(current => {
      const next = current.map(item => item.id === selected ? { ...item, ...patch } : item)
      localStorage.setItem('nectrr-hive.creator-members.v1', JSON.stringify(next))
      return next
    })
    showToast('Member updated.')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3"><h1 className="text-xl font-semibold">Members</h1><HiveButton variant="honey" className="h-btn-sm" onClick={async () => { try { await navigator.clipboard.writeText(new URL('/burna-wave/community', window.location.origin).href); setNotice('Invite link copied.') } catch { setNotice('Could not copy the invite link.') } }}>Invite</HiveButton></div>
      <div className="grid grid-cols-2 gap-3">
        <HiveCard><p className="text-xs text-muted">Members</p><p className="text-xl font-bold">1,284</p><p className="text-xs font-semibold text-good">+86 this month</p></HiveCard>
        <HiveCard><p className="text-xs text-muted">Inner Circle</p><p className="text-xl font-bold">411</p><p className="text-xs font-semibold text-good">+37 this month</p></HiveCard>
        <HiveCard><p className="text-xs text-muted">Payment failing</p><p className="text-xl font-bold">3</p><Link href="/dashboard/tools?screen=failed-payments" className="text-xs font-semibold text-accent-deep">Recover them</Link></HiveCard>
        <HiveCard><p className="text-xs text-muted">Muted or banned</p><p className="text-xl font-bold">{members.filter(item => item.status === 'Muted' || item.status === 'Banned').length}</p><p className="text-xs text-muted">this list</p></HiveCard>
      </div>
      <HiveButton asChild variant="ghost" className="h-btn-sm"><Link href="/dashboard/tools?screen=import">Import a group</Link></HiveButton>
      {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
      <HiveField label="Search members" value={query} onChange={event => setQuery(event.target.value)} />
      <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Member filters">{filters.map(option => <HiveChip key={option} active={filter === option} onClick={() => setFilter(option)}>{option}</HiveChip>)}</div>
      <HiveCard className="divide-y divide-line p-2">
        {visible.length === 0 && <p className="p-3 text-sm text-muted">No matching members.</p>}
        {visible.map(item => <HiveButton key={item.id} variant="ghost" className="h-auto min-h-11 w-full justify-start rounded-none border-0 p-2 text-left" onClick={() => setSelected(item.id)}><span className="relative size-8 shrink-0 overflow-hidden rounded-avatar"><Image src={item.image} alt="" fill sizes="32px" className="object-cover" /></span><span className="min-w-0 flex-1"><span className="block truncate">{item.name}</span><span className="block text-xs text-muted">{getEngagementLevel(item.engagementPts)?.name}</span></span><HivePill variant={item.tier === 'Inner Circle' ? 'honey' : 'default'}>{item.tier}</HivePill><span className="text-xs text-muted">{formatNumber(item.engagementPts)} XP</span></HiveButton>)}
      </HiveCard>
      <Sheet open={Boolean(member)} onOpenChange={open => { if (!open) setSelected('') }}>
        {member && <SheetContent side="bottom" className="mx-auto max-h-[90dvh] max-w-[540px] space-y-4 overflow-y-auto rounded-t-sheet bg-surface">
          <div className="flex gap-3"><span className="relative size-14 overflow-hidden rounded-avatar"><Image src={member.image} alt="" fill sizes="56px" className="object-cover" /></span><div><SheetTitle>{member.name}</SheetTitle><SheetDescription>@{member.email.split('@')[0]} · Joined {member.joinedDate}</SheetDescription></div></div>
          <div className="flex flex-wrap gap-2"><HivePill>{member.tier}</HivePill><HivePill>{getEngagementLevel(member.engagementPts)?.name}</HivePill><HivePill>{member.status ?? 'Active'}</HivePill></div>
          <dl className="grid grid-cols-2 gap-2"><div><dt className="text-sm text-muted">Spent</dt><dd>Unavailable</dd></div><div><dt className="text-sm text-muted">XP</dt><dd>{formatNumber(member.engagementPts)}</dd></div></dl>
          <div className="flex flex-wrap gap-2">{['Fan Club', 'Inner Circle'].map(tier => <HiveChip key={tier} active={member.tier === tier} onClick={() => update({ tier })}>{tier}</HiveChip>)}</div>
          <div className="flex flex-wrap gap-2"><HiveButton asChild variant="sm"><Link href="/dashboard/inbox">Message</Link></HiveButton><HiveButton variant="ghost" className="h-btn-sm" onClick={() => update({ moderator: !member.moderator })}>{member.moderator ? 'Remove moderator' : 'Make moderator'}</HiveButton></div>
          <div className="flex flex-wrap gap-2"><HiveButton variant="ghost" className="h-btn-sm" onClick={() => update({ status: member.status === 'Muted' ? undefined : 'Muted' })}>{member.status === 'Muted' ? 'Unmute' : 'Mute 7 days'}</HiveButton><HiveButton variant="ghost" className="h-btn-sm border-red text-red" onClick={() => update({ status: member.status === 'Banned' ? undefined : 'Banned' })}>{member.status === 'Banned' ? 'Unban' : 'Ban'}</HiveButton></div>
          <HiveButton variant="ghost" className="border-0 text-red" onClick={() => { if (state.x.guest) return openModal('account'); if (state.x.offline) return showToast('No internet connection. Member was not removed.'); if (!window.confirm('Remove this demo member?')) return; setMembers(current => { const next = current.filter(item => item.id !== selected); localStorage.setItem('nectrr-hive.creator-members.v1', JSON.stringify(next)); return next }); setSelected(''); showToast('Member removed from demo.') }}>Remove from community</HiveButton>
          <p className="text-xs text-muted">Changes apply to this preview.</p>
        </SheetContent>}
      </Sheet>
    </div>
  )
}

export default function MembersPage() {
  return <Suspense fallback={<div className="py-6 text-sm text-muted">Loading members…</div>}><MembersPageContent /></Suspense>
}
