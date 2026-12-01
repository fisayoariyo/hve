'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, Search } from 'lucide-react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { HexAvatar } from '@/components/hive/PrototypeSVGs'
import { useDemoSession } from '@/lib/demo-session'

const fanCommunities = [
  { name: 'Ama Keys', category: 'Music', description: 'Pianist', members: '2.3k', skin: '#E0AC69', bg: '#E3D7F7' },
  { name: 'Skitville', category: 'Comedy', description: 'Sketch comedy', members: '8.1k', skin: '#5A3A22', bg: '#F9D3E4' },
  { name: 'Beat Lab NG', category: 'Music', description: 'Producers', members: '4.4k', skin: '#8D5524', bg: '#D6E4FD' },
  { name: 'FitWithTemi', category: 'Fitness', description: 'Home workouts', members: '6.0k', skin: '#C68642', bg: '#CDEFE0' },
  { name: 'Naija Tech Pod', category: 'Podcast', description: 'Tech talk', members: '3.2k', skin: '#F1C27D', bg: '#FDE7B8' },
  { name: 'Ink and Ochre', category: 'Art', description: 'Painter', members: '1.9k', skin: '#5A3A22', bg: '#E3D7F7' },
  { name: 'Laugh Lagos', category: 'Comedy', description: 'Stand-up', members: '5.5k', skin: '#E0AC69', bg: '#FDE7B8' },
  { name: 'Afro Strings', category: 'Music', description: 'Guitarist', members: '2.8k', skin: '#8D5524', bg: '#CDEFE0' },
]

const fanCategories = ['All', 'Music', 'Comedy', 'Fitness', 'Podcast', 'Art']

const communities = [
  { name: 'Halo House', role: 'Producer', members: '1,284', category: 'Music', skin: '#5A3A22', bg: '#FDE7B8', slug: 'halo-house' },
  { name: 'Funmi Laughs', role: 'Comedian', members: '3,920', category: 'Comedy', skin: '#E0AC69', bg: '#F9D3E4', slug: 'funmi-laughs' },
  { name: 'Coach Remi', role: 'Fitness coach', members: '2,410', category: 'Fitness', skin: '#C68642', bg: '#CDEFE0', slug: 'coach-remi' },
  { name: 'Zee Paints', role: 'Visual artist', members: '860', category: 'Art', skin: '#8D5524', bg: '#E3D7F7', slug: 'zee-paints' },
  { name: 'DJ Kilo', role: 'DJ', members: '860', category: 'Music', skin: '#5A3A22', bg: '#D6E4FD', slug: 'dj-kilo' },
  { name: 'The Lagos Pod', role: 'Podcast', members: '860', category: 'Podcast', skin: '#FFDBAC', bg: '#FDE7B8', slug: 'the-lagos-pod' },
]

export function DiscoverContent({ initialSearch = '' }: { initialSearch?: string }) {
  const [search, setSearch] = useState(initialSearch)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [joined, setJoined] = useState<string[]>([])
  const [toastMessage, setToastMessage] = useState('')
  const { data: session } = useSession()
  const demo = useDemoSession()
  const isLoggedInFan = session?.user?.role === 'FAN' || (demo.active && demo.user.role === 'FAN')
  const query = search.trim().toLowerCase()
  const filtered = communities.filter(item => (
    (!query || `${item.name} ${item.role}`.toLowerCase().includes(query)) &&
    (selectedCategory === 'All' || item.category === selectedCategory)
  ))

  useEffect(() => {
    if (!toastMessage) return
    const timeout = window.setTimeout(() => setToastMessage(''), 2200)
    return () => window.clearTimeout(timeout)
  }, [toastMessage])

  if (isLoggedInFan) {
    const fanQuery = query
    const trending = fanCommunities.filter(item => selectedCategory === 'All' || item.category === selectedCategory)
    const fanList = fanCommunities.filter(item => (
      (!fanQuery || `${item.name} ${item.description}`.toLowerCase().includes(fanQuery)) &&
      (selectedCategory === 'All' || item.category === selectedCategory)
    ))
    const toggleJoin = (name: string) => {
      const joining = !joined.includes(name)
      setJoined(current => joining ? [...current, name] : current.filter(community => community !== name))
      if (joining) setToastMessage(`You joined ${name} · welcome to the community`)
    }

    return (
      <div className="space-y-5 px-4 py-4">
        <header>
          <h1 className="text-[21px] font-extrabold">Discover communities</h1>
          <p className="mt-1 text-sm text-muted">Find creators to join</p>
        </header>
        <label className="flex h-12 items-center gap-3 rounded-2xl border border-line bg-surface px-4">
          <Search size={18} className="shrink-0 text-muted" />
          <span className="sr-only">Search creators</span>
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search creators and communities" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted" />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Categories">
          {fanCategories.map(category => (
            <button key={category} type="button" aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)} className={`h-10 shrink-0 rounded-full border px-4 text-[14px] font-semibold ${selectedCategory === category ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-ink'}`}>{category}</button>
          ))}
        </div>
        <section>
          <h2 className="mb-3 text-base font-extrabold">Trending</h2>
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
            {trending.slice(0, 5).map(community => (
              <article key={community.name} className="flex w-[148px] shrink-0 flex-col items-center gap-1 rounded-2xl border border-line bg-surface p-3 text-center">
                <HexAvatar size={76} skin={community.skin} bg={community.bg} />
                <b className="mt-1 text-sm">{community.name}</b>
                <span className="text-xs text-muted">{community.description} · {community.members} members</span>
              </article>
            ))}
          </div>
        </section>
        <section className="space-y-3">
          <h2 className="text-base font-extrabold">{selectedCategory === 'All' ? 'All communities' : selectedCategory}</h2>
          {fanList.length ? fanList.map(community => {
            const isJoined = joined.includes(community.name)
            return (
              <article key={community.name} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
                <HexAvatar size={48} skin={community.skin} bg={community.bg} />
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-sm">{community.name}</b>
                  <span className="text-xs text-muted">{community.description} · {community.members} members</span>
                </div>
                <button type="button" aria-pressed={isJoined} onClick={() => toggleJoin(community.name)} className={`min-h-9 shrink-0 rounded-full px-3 text-xs font-bold ${isJoined ? 'border border-line bg-surface text-ink' : 'bg-accent text-white'}`}>
                  {isJoined ? '✓ Joined' : 'Join free'}
                </button>
              </article>
            )
          }) : <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">No communities in this category yet.</p>}
        </section>
        {toastMessage && <div role="status" className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-3 text-sm font-semibold text-white shadow-lg">{toastMessage}</div>}
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[820px] px-4 py-5 md:px-8 md:py-8">
      <div className="flex items-center gap-3">
        <Link href="/welcome" aria-label="Back to Explore" className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface"><ArrowLeft size={20}/></Link>
        <h1 className="text-[21px] font-extrabold">Browse communities</h1>
      </div>
      <label className="mt-4 flex h-12 items-center gap-3 rounded-full border border-line bg-surface px-4">
        <Search size={18} className="shrink-0 text-muted" />
        <span className="sr-only">Search communities</span>
        <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search communities" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted" />
      </label>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {['All', 'Music', 'Comedy', 'Fitness', 'Art', 'Podcast', 'Learning'].map(category => (
          <button key={category} type="button" aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)} className={`h-11 shrink-0 rounded-full border px-5 text-[14px] font-semibold ${selectedCategory === category ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-ink'}`}>{category}</button>
        ))}
      </div>
      {filtered.length ? (
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
          {filtered.map(community => (
            <Link key={community.slug} href={`/${community.slug}/hive`} className="flex min-h-[205px] flex-col items-center justify-center rounded-[24px] border border-line bg-surface p-4 text-center">
              <HexAvatar size={80} skin={community.skin} bg={community.bg} />
              <b className="mt-3 text-[15px]">{community.name}</b>
              <span className="mt-1 text-[12px] leading-4 text-muted">{community.role} · {community.members}</span>
              <span className="mt-3 rounded-full bg-soft px-3 py-1.5 text-[12px] font-semibold text-accent-deep">Free to join</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-[24px] border border-line bg-surface px-4 py-6 text-center">
          <b>No communities here yet</b>
          <p className="mt-1 text-sm text-muted">Try another category.</p>
        </div>
      )}
    </div>
  )
}
