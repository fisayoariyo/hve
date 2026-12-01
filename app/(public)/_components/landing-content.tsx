'use client'

import Link from 'next/link'
import { Search } from 'lucide-react'
import { HexAvatar } from '@/components/hive/PrototypeSVGs'
import { useLoginDialog } from '@/components/nav/account-prompt'

const communities = [
  { name: 'Halo House', role: 'Producer', members: '1,284', category: 'Music', skin: '#5A3A22', bg: '#FDE7B8', slug: 'halo-house' },
  { name: 'Funmi Laughs', role: 'Comedian', members: '3,920', category: 'Comedy', skin: '#E0AC69', bg: '#F9D3E4', slug: 'funmi-laughs' },
  { name: 'Coach Remi', role: 'Fitness coach', members: '2,410', category: 'Fitness', skin: '#C68642', bg: '#CDEFE0', slug: 'coach-remi' },
  { name: 'Zee Paints', role: 'Visual artist', members: '860', category: 'Art', skin: '#8D5524', bg: '#E3D7F7', slug: 'zee-paints' },
  { name: 'DJ Kilo', role: 'DJ', members: '860', category: 'Music', skin: '#5A3A22', bg: '#D6E4FD', slug: 'dj-kilo' },
]

export function LandingContent() {
  const openLoginDialog = useLoginDialog()
  return (
    <div className="mx-auto w-full max-w-[820px] space-y-5 px-4 py-5 md:mx-[clamp(28px,9vw,108px)] md:w-auto md:max-w-none md:px-0 md:py-6">
      <section className="rounded-[24px] bg-[#111827] px-[18px] py-[18px] text-white">
        <p className="text-xs font-extrabold uppercase tracking-wide">NECTRR HIVE</p>
        <h1 className="mt-3 text-[28px] font-extrabold leading-tight md:text-[32px]">
          Find your <em className="text-[#F5A524]">people</em>
        </h1>
        <p className="mt-3 max-w-[620px] text-[14px] leading-[22px] text-white/85 md:text-[16px]">
          Join communities run by creators you love. Music, comedy, fitness and more, with drops, lives and classes in one place.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Link href="/register?role=fan" className="rounded-full bg-[#F5A524] px-4 py-3 text-center text-[15px] font-bold text-[#111] shadow-[0_4px_0_#C4820A]">Sign up free</Link>
          <button type="button" onClick={() => openLoginDialog?.()} className="rounded-full border border-white px-4 py-3 text-center text-[15px] font-bold text-white shadow-[0_4px_0_white]">Log in</button>
        </div>
      </section>

      <form action="/discover" role="search" className="relative">
        <label htmlFor="community-search" className="sr-only">Search communities</label>
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
        <input id="community-search" name="q" type="search" placeholder="Search creators or communities" className="h-[48px] w-full rounded-[12px] border border-line bg-surface pl-11 pr-4 text-[15px] outline-none" />
      </form>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-extrabold">Live now</h2>
          <Link href="/live" className="text-[15px] font-bold text-accent-deep">Watch</Link>
        </div>
        <div className="mt-4 flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[
            { id: 'funmi', title: 'Friday roast night', host: 'Funmi Laughs', watching: '1.1k', from: '#D93F44', to: '#7A1F2B' },
            { id: 'kilo', title: 'Afrohouse set from the studio', host: 'DJ Kilo', watching: '642', from: '#14203A', to: '#3A7DF6' },
          ].map(live => (
            <Link key={live.title} href={`/live?stream=${live.id}`} className="flex h-[154px] w-[250px] shrink-0 snap-start flex-col justify-between rounded-[24px] p-[18px] text-white md:h-[180px] md:w-[250px]" style={{ background: `linear-gradient(145deg, ${live.from}, ${live.to})` }}>
              <span className="self-start rounded-full bg-black/40 px-3 py-1 text-[12px] font-bold">● LIVE · {live.watching} watching</span>
              <span><b className="block text-[16px] leading-tight md:text-[18px]">{live.title}</b><span className="mt-1 block text-[13px] opacity-85">{live.host}</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-extrabold">Popular communities</h2>
          <Link href="/discover" className="text-[15px] font-bold text-accent-deep">See all</Link>
        </div>
        <div className="mt-4 overflow-hidden rounded-[24px] border border-line bg-surface">
          {communities.map((community, index) => (
            <Link key={community.slug} href={`/${community.slug}/hive`} className={`flex min-h-[74px] items-center gap-3 px-4 ${index ? 'border-t border-line' : ''}`}>
              <HexAvatar size={46} skin={community.skin} bg={community.bg} />
              <span className="min-w-0 flex-1"><b className="block text-[15px]">{community.name}</b><span className="text-[13px] text-muted">{community.role} · {community.members} members</span></span>
              <span className="rounded-full bg-soft px-3 py-1.5 text-[12px] font-semibold text-accent-deep">{community.category}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-[13px] font-extrabold uppercase tracking-wide text-muted">HOW IT WORKS</h2>
        <ol className="space-y-0 rounded-[24px] border border-line bg-surface px-4">
          {[
            ['Find a creator', 'Browse by what you love, or follow a link from their Instagram or WhatsApp.'],
            ['Join free', 'See free drops, chat with other fans and join lives.'],
            ['Go deeper if you want', 'Upgrade to their Inner Circle for members-only drops, classes and Q&As.'],
          ].map(([title, description], index) => (
            <li key={title} className="flex gap-4 py-4">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-soft text-[15px] font-extrabold text-accent-deep">{index + 1}</span>
              <div>
                <p className="text-[15px] font-extrabold">{title}</p>
                <p className="mt-0.5 text-[13px] leading-5 text-muted">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-[24px] border-2 border-accent bg-surface p-4">
        <h2 className="text-[17px] font-extrabold">Are you a creator?</h2>
        <p className="mt-2 text-[13px] leading-5 text-muted">Start your community on Nectrr Hive. Sell memberships, drops and classes, and get paid in naira.</p>
        <Link href="/onboarding/artiste" className="mt-4 inline-flex rounded-full bg-accent px-5 py-3 text-[14px] font-bold text-white shadow-[0_4px_0_var(--accent-deep)]">Start a community</Link>
      </section>
    </div>
  )
}
