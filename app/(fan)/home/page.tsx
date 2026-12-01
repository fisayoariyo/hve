'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { HexAvatar, CoverArt } from '@/components/hive/PrototypeSVGs'
import { FanPaymentAlert } from '@/components/hive/FanPaymentAlert'
import { usePrototype } from '@/lib/prototype-state'
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet'
import { useDemoSession } from '@/lib/demo-session'

const communities = [
  { name: 'Halo House', slug: 'halo-house', skin: '#5A3A22', bg: '#FDE7B8', live: false },
  { name: 'Funmi Laughs', slug: 'funmi-laughs', skin: '#E0AC69', bg: '#F9D3E4', live: true },
  { name: 'Coach Remi', slug: 'coach-remi', skin: '#C68642', bg: '#CDEFE0', live: false },
  { name: 'Zee Paints', slug: 'zee-paints', skin: '#8D5524', bg: '#E3D7F7', live: false },
  { name: 'DJ Kilo', slug: 'dj-kilo', skin: '#5A3A22', bg: '#D6E4FD', live: true },
  { name: 'The Lagos Pod', slug: 'the-lagos-pod', skin: '#FFDBAC', bg: '#FDE7B8', live: false },
]

export default function FanHomePage() {
  const { data: session } = useSession()
  const { state } = usePrototype()
  const demo = useDemoSession()
  const name = session?.user?.name?.trim().split(/\s+/)[0] || demo.user.name.trim().split(/\s+/)[0] || 'Tobi'
  return <div className="overflow-hidden bg-page px-[18px] pb-8 pt-6 text-ink">
    <FanPaymentAlert className="mb-4" />
    <div className="flex items-center justify-between">
      <div><p className="text-[15px] text-muted">Good afternoon</p><h1 className="text-[24px] font-bold leading-tight">{name}</h1></div>
      <Link href="/wallet" aria-label={`${state.coins} coins in wallet`} className="rounded-full bg-[#fde7b8] px-3 py-1 text-sm font-semibold text-[#6b4708]">◉ &nbsp;{state.coins}</Link>
    </div>

    <section className="mt-9">
      <div className="flex items-center justify-between"><h2 className="text-[22px] font-bold">Your communities</h2>
        <Sheet><SheetTrigger asChild><button type="button" className="text-[16px] font-semibold text-[#2563d7]">See all</button></SheetTrigger>
          <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-surface text-ink"><SheetTitle>Your communities</SheetTitle><div className="mt-5 space-y-2">{communities.map(community=><SheetClose asChild key={community.slug}><Link href={`/${community.slug}/hive`} className="flex items-center gap-3 rounded-2xl border border-line p-3"><HexAvatar size={40} skin={community.skin} bg={community.bg}/><b>{community.name}</b></Link></SheetClose>)}</div></SheetContent>
        </Sheet>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-[10px]">{communities.map(community=><Link key={community.slug} href={`/${community.slug}/hive`} className="flex h-[70px] min-w-0 items-center gap-2 rounded-[18px] border border-[#dedede] bg-white px-[10px] text-left">
        <HexAvatar size={48} skin={community.skin} bg={community.bg}/><span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{community.name}</span>{community.live&&<span className="size-[10px] shrink-0 rounded-full bg-[#d93f44]"/>}
      </Link>)}</div>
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
