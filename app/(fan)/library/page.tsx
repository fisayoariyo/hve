'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Radio } from 'lucide-react'
import { HexAvatar, CoverArt, ProtoIcon } from '@/components/hive/PrototypeSVGs'
import { HiveChip } from '@/components/hive/HiveChip'
import { MasterclassPlayer } from '@/components/hive/MasterclassPlayer'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { usePrototype } from '@/lib/prototype-state'

const tabs = ['All', 'Music', 'Masterclasses', 'Tickets', 'Merch', 'Kits', 'Video'] as const
type Tab = (typeof tabs)[number]
type Kind = 'music' | 'masterclass' | 'ticket' | 'merch' | 'kit' | 'video'
const kindLabel: Record<Kind, Exclude<Tab, 'All'>> = { music: 'Music', masterclass: 'Masterclasses', ticket: 'Tickets', merch: 'Merch', kit: 'Kits', video: 'Video' }

type LibraryItem = {
  id: string
  kind: Kind
  community: string
  slug: string
  title: string
  detail: string
  artist?: string
  cover?: string
  seed?: number
  progress?: number
  color?: string
  badge?: string
  badgeTone?: 'blue' | 'pink'
}

const communities = [
  { name: 'Halo House', slug: 'halo-house', skin: '#5A3A22', bg: '#FDE7B8' },
  { name: 'Coach Remi', slug: 'coach-remi', skin: '#C68642', bg: '#CDEFE0' },
  { name: 'DJ Kilo', slug: 'dj-kilo', skin: '#5A3A22', bg: '#D6E4FD' },
  { name: 'The Lagos Pod', slug: 'the-lagos-pod', skin: '#FFDBAC', bg: '#FDE7B8' },
  { name: 'Funmi Laughs', slug: 'funmi-laughs', skin: '#E0AC69', bg: '#F9D3E4' },
  { name: 'Zee Paints', slug: 'zee-paints', skin: '#8D5524', bg: '#E3D7F7' },
]

const catalog: LibraryItem[] = [
  { id: 'drum-mixing', kind: 'masterclass', community: 'Halo House', slug: 'halo-house', title: 'Drum Mixing Masterclass', detail: 'Lesson 3 of 6', progress: 33, color: '#3A7DF6' },
  { id: 'strength', kind: 'masterclass', community: 'Coach Remi', slug: 'coach-remi', title: '30-Day Strength Plan', detail: 'Day 12 of 30', progress: 40, color: '#1F8A5B' },
  { id: 'piano', kind: 'masterclass', community: 'Ama Keys', slug: 'ama-keys', title: 'Piano Basics', detail: 'Lesson 2 of 10', progress: 15, color: '#8E4EC6' },
  { id: 'lagos-light', kind: 'music', community: 'Halo House', slug: 'halo-house', title: 'Lagos Light (early release)', artist: 'Ayo Halo', cover: 'LAGOS LIGHT', seed: 1, detail: 'Just added' },
  { id: 'harmattan', kind: 'music', community: 'Halo House', slug: 'halo-house', title: 'Harmattan Tapes (EP)', artist: 'Ayo Halo', cover: 'HARMATTAN TAPES', seed: 2, detail: '5 tracks · EP' },
  { id: 'third', kind: 'music', community: 'DJ Kilo', slug: 'dj-kilo', title: 'Third Mainland (extended mix)', artist: 'DJ Kilo', cover: 'THIRD MAINLAND', seed: 4, detail: '48 min' },
  { id: 'danfo', kind: 'video', community: 'The Lagos Pod', slug: 'the-lagos-pod', title: 'Danfo Dreams, ep. 12', artist: 'The Lagos Pod', cover: 'DANFO DREAMS', seed: 0, detail: 'Members episode' },
  { id: 'listening', kind: 'ticket', community: 'Halo House', slug: 'halo-house', title: 'Listening party', detail: 'Sat 8pm · in app', badge: 'Sat 8 Nov', badgeTone: 'blue', color: '#D6409F' },
  { id: 'funmi-live', kind: 'ticket', community: 'Funmi Laughs', slug: 'funmi-laughs', title: 'Funmi Live in Lagos', detail: 'Sat 13 Dec · Eko Hotel', badge: '13 Dec', badgeTone: 'pink', color: '#D93F44' },
  { id: 'gidi', kind: 'merch', community: 'Zee Paints', slug: 'zee-paints', title: 'Gidi Nights art print', detail: 'Out for delivery · arrives today', cover: 'GIDI NIGHTS', seed: 0 },
  { id: 'snares', kind: 'kit', community: 'Beat Lab NG', slug: 'beat-lab-ng', title: 'Afro Snares Pack', artist: 'Beat Lab NG', cover: 'AFRO SNARES', seed: 5, detail: '120 samples' },
]

const tabKind: Record<Exclude<Tab, 'All'>, Kind> = { Music: 'music', Masterclasses: 'masterclass', Tickets: 'ticket', Merch: 'merch', Kits: 'kit', Video: 'video' }
const scroller = 'flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
const linkAction = 'text-[16px] font-semibold text-[#2563d7]'

function matches(item: LibraryItem, tab: Tab, query: string) {
  if (tab !== 'All' && item.kind !== tabKind[tab]) return false
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [item.title, item.community, item.detail, item.artist, item.kind, item.badge].some(value => value?.toLowerCase().includes(q))
}

export default function LibraryPage() {
  const [tab, setTab] = useState<Tab>('All')
  const [query, setQuery] = useState('')
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null)
  const [createdProducts, setCreatedProducts] = useState<{ id: string; name: string; category: string }[]>([])
  const { state } = usePrototype()

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.creator-products.v1') || '[]')
      if (Array.isArray(saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCreatedProducts(saved.filter(product => String(product.id).startsWith('demo-')))
      }
    } catch { /* Base library remains available. */ }
  }, [])

  const lessonsDone = state.completedLessons.length
  const drumProgress = Math.round((lessonsDone / 6) * 100)
  const ownedCreated = createdProducts.filter(product => state.ownedItems.includes(product.id))
  const purchased: LibraryItem[] = ownedCreated.map(product => ({
    id: product.id,
    kind: product.category === 'Merch' ? 'merch' : product.category === 'Masterclass' ? 'masterclass' : 'music',
    community: 'Your purchases',
    slug: 'store',
    title: product.name,
    detail: `${product.category} · Owned`,
    cover: product.name.toUpperCase(),
    seed: 3,
  }))
  const items = catalog.map(item => item.id === 'drum-mixing'
    ? { ...item, progress: drumProgress, detail: lessonsDone >= 6 ? 'Course complete' : `Lesson ${Math.min(lessonsDone + 1, 6)} of 6` }
    : item).concat(purchased)
  const visible = items.filter(item => matches(item, tab, query))
  const courses = visible.filter(item => item.kind === 'masterclass')
  const tickets = visible.filter(item => item.kind === 'ticket')
  const merch = visible.filter(item => item.kind === 'merch')
  const browsingAll = tab === 'All' && query.trim() === ''
  const summary = `${items.length} ${items.length === 1 ? 'thing' : 'things'} you own across your communities`
  const communityCards = communities.map(community => ({
    ...community,
    count: items.filter(item => item.slug === community.slug && matches(item, tab, query)).length,
  })).filter(community => community.count > 0)

  if (activeCourseId === 'drum-mixing') {
    return (
      <div className="px-[18px] py-5">
        <MasterclassPlayer onBack={() => setActiveCourseId(null)} />
      </div>
    )
  }

  const openCourse = items.find(item => item.id === activeCourseId && item.kind === 'masterclass')
  if (openCourse && activeCourseId !== 'drum-mixing') {
    return (
      <div className="px-[18px] py-5 text-ink">
        <button type="button" onClick={() => setActiveCourseId(null)} className="mb-4 text-sm font-semibold text-accent-deep">
          ← Back to Library
        </button>
        <p className="text-[14px] text-muted">{openCourse.community}</p>
        <h1 className="mt-1 text-[24px] font-bold">{openCourse.title}</h1>
        <p className="mt-2 text-[15px] text-muted">{openCourse.detail}</p>
        <div className="mt-4 h-[10px] overflow-hidden rounded-full bg-[#e1e1e1]" aria-hidden="true">
          <div className="h-full rounded-full" style={{ width: `${openCourse.progress ?? 0}%`, backgroundColor: openCourse.color }} />
        </div>
        <p className="mt-2 text-[14px] text-muted">{openCourse.progress ?? 0}% done</p>
      </div>
    )
  }

  return (
    <div className="bg-page px-[18px] pb-8 pt-5 text-ink">
      <h1 className="text-[28px] font-bold leading-tight">Library</h1>
      <p className="mt-1 text-[15px] text-muted">{summary}</p>

      <label htmlFor="library-search" className="sr-only">Search music, masterclasses, tickets</label>
      <input
        id="library-search"
        type="search"
        value={query}
        onChange={event => setQuery(event.target.value)}
        placeholder="Search music, masterclasses, tickets..."
        className="mt-4 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[15px] text-ink outline-none placeholder:text-[#9a9a9a] focus-visible:ring-2 focus-visible:ring-accent"
      />

      <div role="group" aria-label="Library filters" className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(label => (
          <HiveChip key={label} active={tab === label} onClick={() => setTab(label)} className="h-11 px-4 text-[15px]">
            {label}
          </HiveChip>
        ))}
      </div>

      {!browsingAll && (
        <div className="mt-4">
          <p className="text-[13px] text-muted">{visible.length} {visible.length === 1 ? 'item' : 'items'}</p>
          {visible.length === 0 ? (
            <div className="mt-3 rounded-[20px] border border-line bg-surface p-6 text-center">
              <b>Nothing found</b>
              <p className="mt-1 text-[13px] text-muted">Try another word or type.</p>
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-3.5">
              {visible.map(item => {
                const art = item.cover ? (
                  <span className="size-14 shrink-0 overflow-hidden rounded-2xl"><CoverArt seed={item.seed} title={item.cover} artist={item.artist || item.community} /></span>
                ) : (
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl" style={{ background: `${item.color || '#3A7DF6'}22`, color: item.color || '#3A7DF6' }} aria-hidden="true">
                    <ProtoIcon name={item.kind === 'ticket' ? 'live' : 'book'} size={26} color={item.color || '#3A7DF6'} />
                  </span>
                )
                const body = (
                  <>
                    {art}
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] text-muted">{item.community} · {kindLabel[item.kind]}</span>
                      <span className="block text-[16px] font-bold leading-tight">{item.title}</span>
                      <span className="block text-[13px] text-muted">{item.detail}</span>
                      {item.progress !== undefined && (
                        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[#e1e1e1]" aria-hidden="true">
                          <span className="block h-full rounded-full bg-accent" style={{ width: `${item.progress}%` }} />
                        </span>
                      )}
                    </span>
                    {item.badge && <span className="shrink-0 rounded-full bg-[#eaf1fe] px-2.5 py-1 text-[12px] font-bold text-[#2a5fc4]">{item.badge}</span>}
                  </>
                )
                const className = 'flex w-full items-center gap-3 rounded-[20px] border border-line bg-surface p-3.5 text-left'
                if (item.kind === 'masterclass') {
                  return <button key={item.id} type="button" onClick={() => setActiveCourseId(item.id)} className={className}>{body}</button>
                }
                if (item.kind === 'ticket') {
                  return <Link key={item.id} href="/tickets" className={className}>{body}</Link>
                }
                return <div key={item.id} className={className}>{body}</div>
              })}
            </div>
          )}
        </div>
      )}

      {browsingAll && communityCards.length > 0 && (
        <section className="mt-7" aria-labelledby="library-communities">
          <div className="flex items-center justify-between gap-3">
            <h2 id="library-communities" className="text-[22px] font-bold">By community</h2>
            <Sheet>
              <SheetTrigger asChild>
                <button type="button" className={linkAction}>See all</button>
              </SheetTrigger>
              <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-surface text-ink">
                <SheetTitle>Your communities</SheetTitle>
                <div className="mt-5 space-y-2">
                  {communities.map(community => {
                    const count = items.filter(item => item.slug === community.slug).length
                    return (
                      <SheetClose asChild key={community.slug}>
                        <Link href={`/${community.slug}/hive`} className="flex items-center gap-3 rounded-2xl border border-line p-3">
                          <HexAvatar size={40} skin={community.skin} bg={community.bg} />
                          <span className="min-w-0 flex-1">
                            <b className="block truncate">{community.name}</b>
                            <span className="text-sm text-muted">{count} {count === 1 ? 'item' : 'items'}</span>
                          </span>
                        </Link>
                      </SheetClose>
                    )
                  })}
                </div>
              </SheetContent>
            </Sheet>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-[10px]">
            {communityCards.map(community => (
              <Link key={community.slug} href={`/${community.slug}/hive`} className="flex min-h-[74px] items-center gap-1.5 rounded-[18px] border border-line bg-surface px-2 py-2 text-left">
                <HexAvatar size={40} skin={community.skin} bg={community.bg} />
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold leading-tight">{community.name}</span>
                  <span className="block text-[13px] text-muted">{community.count} {community.count === 1 ? 'item' : 'items'}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {browsingAll && courses.length > 0 && (
        <section className="mt-7" aria-labelledby="library-continue">
          <h2 id="library-continue" className="text-[22px] font-bold">Continue</h2>
          <div className={`mt-4 ${scroller}`}>
            {courses.map(course => (
              <button
                key={course.id}
                type="button"
                onClick={() => setActiveCourseId(course.id)}
                className="flex w-[250px] shrink-0 snap-start flex-col gap-1.5 rounded-[20px] border border-line bg-surface p-4 text-left"
              >
                <span className="text-[13px] text-muted">{course.community}</span>
                <span className="text-[16px] font-bold leading-tight">{course.title}</span>
                <span className="text-[14px] text-muted">{course.detail}</span>
                <span className="mt-1 h-[10px] w-full overflow-hidden rounded-full bg-[#e1e1e1]" aria-hidden="true">
                  <span className="block h-full rounded-full" style={{ width: `${course.progress ?? 0}%`, backgroundColor: course.color ?? '#3A7DF6' }} />
                </span>
                <span className="text-[14px] text-muted">{course.progress ?? 0}% done</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {browsingAll && tickets.length > 0 && (
        <section className="mt-7" aria-labelledby="library-tickets">
          <div className="flex items-center justify-between gap-3">
            <h2 id="library-tickets" className="text-[22px] font-bold">Upcoming tickets</h2>
            <Link href="/tickets" className={linkAction}>My tickets</Link>
          </div>
          <div className="mt-4 space-y-3">
            {tickets.map(ticket => (
              <Link key={ticket.id} href="/tickets" className="flex items-center gap-3 rounded-[20px] border border-line bg-surface p-3.5">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#fde7ee] text-[#e11d48]" aria-hidden="true">
                  <Radio size={22} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] text-muted">{ticket.community} · Tickets</span>
                  <span className="block truncate text-[16px] font-bold">{ticket.title}</span>
                  <span className="block text-[13px] text-muted">{ticket.detail}</span>
                </span>
                {ticket.badge && (
                  <span className={`shrink-0 rounded-full px-3 py-1 text-[13px] font-semibold ${ticket.badgeTone === 'pink' ? 'bg-[#fde7f1] text-[#b4236a]' : 'bg-[#e7f0ff] text-[#2457c5]'}`}>
                    {ticket.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {browsingAll && items.some(item => item.cover) && (
        <section className="mt-7" aria-labelledby="library-recent">
          <h2 id="library-recent" className="text-[22px] font-bold">Recently added</h2>
          <div className={`mt-4 ${scroller}`}>
            {items.filter(item => item.cover).map(item => (
              <Link key={item.id} href={item.slug === 'store' ? '/store' : `/${item.slug}/hive`} className="w-[148px] shrink-0 snap-start text-left">
                <span className="block size-[148px] overflow-hidden rounded-[16px]">
                  <CoverArt seed={item.seed} title={item.cover} artist={item.artist} />
                </span>
                <b className="mt-2 block text-[14px] leading-tight">{item.title}</b>
                <span className="mt-0.5 block text-[13px] text-muted">{item.community}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {browsingAll && merch.length > 0 && (
        <section className="mt-7" aria-labelledby="library-merch">
          <h2 id="library-merch" className="text-[22px] font-bold">Merch on the way</h2>
          <div className="mt-4 space-y-3">
            {merch.map(item => (
              <Link key={item.id} href={item.slug === 'store' ? '/store' : `/${item.slug}/hive`} className="flex items-center gap-3 rounded-[20px] border border-line bg-surface p-3.5">
                <span className="size-14 shrink-0 overflow-hidden rounded-xl">
                  <CoverArt seed={item.seed} title={item.cover || item.title} artist={item.community} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] text-muted">{item.community} · Merch</span>
                  <span className="block text-[16px] font-bold leading-tight">{item.title}</span>
                  <span className="mt-0.5 block text-[13px] text-muted">{item.detail}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {browsingAll && visible.length === 0 && (
        <p className="mt-8 text-[15px] text-muted" role="status">Nothing in your library matches that.</p>
      )}
    </div>
  )
}
