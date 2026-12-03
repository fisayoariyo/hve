'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { HexAvatar, CoverArt } from '@/components/hive/PrototypeSVGs'
import { FanPaymentAlert } from '@/components/hive/FanPaymentAlert'
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet'
import { getApiErrorMessage, membershipApi } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
import { usePrototype } from '@/lib/prototype-state'

const AVATAR_SWATCHES = [
  { skin: '#5A3A22', bg: '#FDE7B8' },
  { skin: '#E0AC69', bg: '#F9D3E4' },
  { skin: '#C68642', bg: '#CDEFE0' },
  { skin: '#8D5524', bg: '#E3D7F7' },
  { skin: '#5A3A22', bg: '#D6E4FD' },
  { skin: '#FFDBAC', bg: '#FDE7B8' },
]

export default function FanHomePage() {
  const { state } = usePrototype()
  const { user, isAuthenticated, isLoading: authLoading } = useHiveAuth()

  const myCommunitiesQuery = useQuery({
    queryKey: ['my-communities'],
    queryFn: membershipApi.listMyCommunities,
    enabled: isAuthenticated,
  })

  const communities = myCommunitiesQuery.data?.data ?? []
  const name =
    user?.display_name?.trim().split(/\s+/)[0] ||
    user?.username ||
    (isAuthenticated ? 'Member' : 'Guest')

  return <div className="overflow-hidden bg-page px-[18px] pb-8 pt-6 text-ink">
    <FanPaymentAlert className="mb-4" />
    <div className="flex items-center justify-between">
      <div><p className="text-[15px] text-muted">Welcome back</p><h1 className="text-[24px] font-bold leading-tight">{name}</h1></div>
      <Link href="/wallet" aria-label={`${state.coins} coins in wallet`} className="rounded-full bg-[#fde7b8] px-3 py-1 text-sm font-semibold text-[#6b4708]">◉ &nbsp;{state.coins}</Link>
    </div>

    <section className="mt-9">
      <div className="flex items-center justify-between"><h2 className="text-[22px] font-bold">Your communities</h2>
        {communities.length > 0 && (
          <Sheet><SheetTrigger asChild><button type="button" className="text-[16px] font-semibold text-[#2563d7]">See all</button></SheetTrigger>
            <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-surface text-ink">
              <SheetTitle>Your communities</SheetTitle>
              <div className="mt-5 space-y-2">
                {communities.map((item, idx) => {
                  const swatch = AVATAR_SWATCHES[idx % AVATAR_SWATCHES.length]
                  return (
                    <SheetClose asChild key={item.community.id}>
                      <Link href={`/${item.community.slug}/hive`} className="flex items-center gap-3 rounded-2xl border border-line p-3">
                        <HexAvatar size={40} skin={swatch.skin} bg={swatch.bg} />
                        <span className="min-w-0 flex-1">
                          <b className="block truncate">{item.community.name}</b>
                          <span className="text-xs text-muted">{item.membership.tier.name} · Level {item.membership.level}</span>
                        </span>
                      </Link>
                    </SheetClose>
                  )
                })}
              </div>
            </SheetContent>
          </Sheet>
        )}
      </div>

      {authLoading || (isAuthenticated && myCommunitiesQuery.isLoading) ? (
        <p className="mt-5 text-sm text-muted">Loading your communities…</p>
      ) : !isAuthenticated ? (
        <div className="mt-5 rounded-[18px] border border-line bg-surface p-4 text-sm">
          <p className="text-muted">Sign in to see your joined communities.</p>
          <div className="mt-3 flex gap-2">
            <Link href="/login?next=/home" className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-sm font-bold text-white">Sign in</Link>
            <Link href="/discover" className="inline-flex h-10 items-center rounded-full border border-line px-4 text-sm font-bold">Discover</Link>
          </div>
        </div>
      ) : myCommunitiesQuery.isError ? (
        <div className="mt-5 flex items-center justify-between rounded-[18px] bg-destructive/10 p-4 text-sm text-destructive">
          <span>{getApiErrorMessage(myCommunitiesQuery.error)}</span>
          <button type="button" onClick={() => myCommunitiesQuery.refetch()} className="font-bold underline">Retry</button>
        </div>
      ) : communities.length === 0 ? (
        <div className="mt-5 rounded-[18px] border border-line bg-surface p-4 text-sm">
          <p className="text-muted">You haven’t joined any communities yet.</p>
          <Link href="/discover" className="mt-3 inline-flex h-10 items-center rounded-full bg-accent px-4 text-sm font-bold text-white">Explore communities</Link>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-[10px]">
          {communities.map((item, idx) => {
            const swatch = AVATAR_SWATCHES[idx % AVATAR_SWATCHES.length]
            return (
              <Link
                key={item.community.id}
                href={`/${item.community.slug}/hive`}
                className="flex h-[70px] min-w-0 items-center gap-2 rounded-[18px] border border-[#dedede] bg-white px-[10px] text-left"
              >
                <HexAvatar size={48} skin={swatch.skin} bg={swatch.bg} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{item.community.name}</span>
                  <span className="block truncate text-[11px] text-muted">{item.membership.tier.name}</span>
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </section>

    <section className="mt-[18px]"><div className="flex items-center justify-between"><h2 className="text-[22px] font-bold">Live now</h2><span className="text-[15px] text-muted">2 of your communities</span></div>
      <div className="mt-[18px] flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[{title:'Friday roast night',host:'Funmi Laughs',viewers:'1.1k',color:'from-[#d93f44] to-[#751d21]',slug:'funmi-laughs'}, {title:'Afrohouse studio',host:'DJ Kilo',viewers:'642',color:'from-[#367bf5] to-[#183b7d]',slug:'dj-kilo'}].map(live=><Link key={live.slug} href={`/${live.slug}/hive`} className={`relative flex h-[188px] w-[312px] shrink-0 snap-start flex-col justify-between rounded-[24px] bg-gradient-to-br ${live.color} p-[18px] text-white`}>
          <span className="self-start rounded-full bg-[#111] px-3 py-1 text-[14px] font-bold">● LIVE · {live.viewers}</span><span><b className="block text-[20px] leading-tight">{live.title}</b><span className="text-[16px]">{live.host}</span></span>
        </Link>)}
      </div>
    </section>

    <section className="mt-5"><h2 className="text-[21px] font-bold">New drops from your communities</h2>
      <div className="mt-4 flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[
          ['Lagos Light (demo v3)','Halo House · Inner Circle',1,'LAGOS LIGHT','Ayo Halo','halo-house'],
          ['Third Mainland','DJ Kilo · New mix',4,'THIRD MAINLAND','DJ Kilo','dj-kilo'],
          ['Roast Night: the series','Funmi Laughs · Video',3,'ROAST NIGHT','Funmi Laughs','funmi-laughs'],
          ['Harmattan Tapes','Halo House · EP',2,'HARMATTAN TAPES','Ayo Halo','halo-house'],
          ['Danfo Dreams','The Lagos Pod · Episode',0,'DANFO DREAMS','The Lagos Pod','the-lagos-pod'],
        ].map(([title,description,seed,cover,artist,slug])=><Link href={`/${slug}/hive`} key={title} className="flex w-[150px] shrink-0 snap-start flex-col gap-1.5 text-left"><span className="block size-[150px] overflow-hidden rounded-[18px]"><CoverArt seed={Number(seed)} title={String(cover)} artist={String(artist)}/></span><b className="text-[14px] leading-tight">{title}</b><span className="text-[12px] text-muted">{description}</span></Link>)}
      </div>
    </section>
    <section className="mt-5"><h2 className="text-[21px] font-bold">Continue learning</h2>
      <div className="mt-4 flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[['Drum Mixing Masterclass','Halo House',33,'#3A7DF6'],['30-Day Strength','Coach Remi',40,'#1F8A5B']].map(([title,community,progress,color])=><Link href="/library" key={title} className="flex w-[230px] shrink-0 snap-start flex-col gap-2 rounded-[20px] border border-line bg-surface p-[14px] text-left"><b className="text-[16px]">{title}</b><span className="text-[14px] text-muted">{community}</span><span className="h-[11px] w-full overflow-hidden rounded-full bg-[#e1e1e1]"><span className="block h-full rounded-full" style={{width:`${progress}%`,backgroundColor:String(color)}}/></span><span className="text-[14px] text-muted">{progress}% done</span></Link>)}
      </div>
    </section>
    <section className="mt-5"><h2 className="text-[21px] font-bold">Communities you might like</h2>
      <div className="mt-4 flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {[['Ama Keys','Pianist · 2.3k members','#E0AC69','#E3D7F7'],['Skitville','Comedy · 8.1k members','#5A3A22','#F9D3E4'],['Beat Lab NG','Producers · 4.4k members','#8D5524','#D6E4FD']].map(([name,description,skin,bg])=><Link href="/discover" key={name} className="flex w-[150px] shrink-0 snap-start flex-col gap-1.5 text-left"><span className="grid size-[150px] place-items-center rounded-[18px]" style={{backgroundColor:bg}}><HexAvatar size={50} skin={skin} bg={bg}/></span><b className="text-[14px]">{name}</b><span className="text-[12px] text-muted">{description}</span></Link>)}
      </div>
    </section>
  </div>
}
