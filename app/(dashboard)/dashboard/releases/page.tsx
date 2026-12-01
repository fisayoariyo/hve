'use client'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HivePill } from '@/components/hive/HivePill'

import { TRACKS, formatNumber } from '@/lib/mock-data'
import { Disc3, Play, Edit, Archive } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePrototype } from '@/lib/prototype-state'
import { HiveChip } from '@/components/hive/HiveChip'
import Image from 'next/image'

const filters = ['All', 'Singles', 'EPs', 'Albums', 'Demos', 'Exclusive'] as const
const releaseTypes = ['Singles', 'Singles', 'EPs', 'Demos', 'Albums', 'Singles', 'Singles', 'EPs']

export default function ReleasesPage() {
  const { state, showToast, openModal } = usePrototype()
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const [titles, setTitles] = useState<Record<string, string>>({})
  const [created, setCreated] = useState<(typeof TRACKS[number] & { releaseType?: string })[]>([])
  const [archived, setArchived] = useState<string[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.creator-releases.v1') || '{}')
      if (saved && typeof saved === 'object') {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTitles(saved.titles || {}); setArchived(saved.archived || [])
      }
      const additions = JSON.parse(localStorage.getItem('nectrr-hive.created-releases.v1') || '[]')
      if (Array.isArray(additions)) setCreated(additions)
    } catch { /* Keep initial releases. */ }
  }, [])
  const persist = (nextTitles: Record<string, string>, nextArchived: string[]) => {
    setTitles(nextTitles); setArchived(nextArchived)
    try { localStorage.setItem('nectrr-hive.creator-releases.v1', JSON.stringify({ titles: nextTitles, archived: nextArchived })) } catch { /* Memory still works. */ }
  }
  const releases = [...created, ...TRACKS].map((track, index) => {
    const type = String((track as { releaseType?: string }).releaseType || releaseTypes[index - created.length] || 'Singles')
    return { ...track, title: titles[track.id] || track.title, releaseType: ({ Single: 'Singles', EP: 'EPs', Album: 'Albums', Demo: 'Demos' } as Record<string, string>)[type] || type }
  }).filter(track => !archived.includes(track.id) && (filter === 'All' || (filter === 'Exclusive' ? track.accessLevel === 'inner-circle' : track.releaseType === filter)))
  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold">Releases</h1><p className="text-sm text-muted">Manage all your releases</p></div>
        <HiveButton asChild variant="honey" className="h-btn-sm"><Link href="/dashboard/create/release"><Disc3 size={16} /> Upload</Link></HiveButton>
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Release type">{filters.map(option => <HiveChip key={option} active={option === filter} onClick={() => setFilter(option)}>{option}</HiveChip>)}</div>
      <div className="space-y-3">
        {(state.x.empty ? [] : releases).map((t) => (
          <HiveCard key={t.id} className="p-4 flex items-center gap-4">
            <div className="relative size-12 rounded-lg overflow-hidden bg-muted flex-shrink-0"><Image src={t?.coverArt ?? ''} alt={t?.title ?? ''} fill className="object-cover" /></div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm">{t?.title ?? ''}</h3>
              {editing === t.id && <form onSubmit={event => { event.preventDefault(); if (state.x.offline) return showToast('No internet connection. Release was not saved.'); if (!title.trim()) return showToast('Enter a title.'); persist({ ...titles, [t.id]: title.trim() }, archived); setEditing(null); showToast('Release updated.') }} className="mt-2 flex gap-2"><input aria-label="Release title" value={title} onChange={event => setTitle(event.target.value)} className="min-w-0 rounded-lg border border-line bg-page p-2 text-sm" /><HiveButton type="submit">Save</HiveButton></form>}
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs text-muted flex items-center gap-1"><Play size={10} /> {formatNumber(t?.plays ?? 0)}</span>
                <HivePill  className="text-[10px]">{t.accessLevel === 'inner-circle' ? 'Inner Circle' : t.accessLevel === 'fan-club' ? 'Fan Club' : 'Public'}</HivePill>
                <span className="text-xs text-muted">{t.releaseType === 'Singles' ? 'Single' : t.releaseType === 'EPs' ? 'EP' : t.releaseType.slice(0, -1)}</span>
              </div>
            </div>
            <div className="flex gap-1">
              <HiveButton variant="icon" className="h-8 w-8" aria-label={`Edit ${t.title}`} onClick={() => { if (state.x.guest) return openModal('account'); setEditing(t.id); setTitle(t.title) }}><Edit size={14} /></HiveButton>
              <HiveButton variant="icon" className="h-8 w-8" aria-label={`Archive ${t.title}`} onClick={() => { if (state.x.guest) return openModal('account'); if (state.x.offline) return showToast('No internet connection. Release was not archived.'); persist(titles, [...archived, t.id]); showToast('Release archived. Reset demo data to restore it.') }}><Archive size={14} /></HiveButton>
            </div>
          </HiveCard>
        ))}
      </div>
      {state.x.empty && <p className="text-sm text-muted">No releases yet.</p>}
    </div>
  )
}
