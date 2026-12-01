'use client'

import { Suspense, use, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight, Heart, Lock, MessageCircle, Mic, Pencil, Play, Star, X } from 'lucide-react'
import { usePrototype } from '@/lib/prototype-state'
import { CoverArt, HexAvatar } from '@/components/hive/PrototypeSVGs'
import { useSession } from 'next-auth/react'
import { useDemoSession } from '@/lib/demo-session'

type Tab = 'Feed' | 'Spaces' | 'Store' | 'Classes' | 'Lives' | 'People'
type Extra = 'none' | 'glasses' | 'cap' | 'phones' | 'gele'
const skins = ['#5A3A22','#8D5524','#C68642','#E0AC69','#F1C27D','#FFDBAC']
const backgrounds = ['#D6E4FD','#FDE7B8','#CDEFE0','#F9D3E4','#E3D7F7','#111111']
const tabs: Tab[] = ['Feed','Spaces','Store','Classes','Lives','People']
const card = 'rounded-[24px] border border-[#dedede] bg-white'
const communityData = {
  'halo-house': { name:'Halo House', creator:'Ayo Halo', first:'Ayo', role:'Producer', members:'1,284', skin:'#5A3A22', bg:'#FDE7B8', cover:1, coverTitle:'LAGOS LIGHT', next:'Listening party: Lagos Light', when:'Sat 8pm', going:'642 fans going', space:'Wins', spaceDescription:'Share your placements and milestones', poll:'Which version of "Lagos Light" should I finish first?', options:['Afro-house remix','Acoustic version','Amapiano flip'], locked:'Unreleased demo for Inner Circle', note:'this is where I share everything first.', winAuthor:'Tolu', winSpace:'Wins', winText:"Finally got my first placement! Ayo's masterclass is the reason.", live:false },
  'funmi-laughs': { name:'Funmi Laughs', creator:'Funmi Laughs', first:'Funmi', role:'Comedian', members:'3,920', skin:'#E0AC69', bg:'#F9D3E4', cover:3, coverTitle:'ROAST NIGHT', next:'Friday roast night (live)', when:'Live now', going:'1,100 fans watching', space:'Fan art', spaceDescription:'Show off what you made', poll:'Which skit should become a series?', options:['Danfo driver vs. passenger','Naija mums at the airport','Office WhatsApp group'], locked:'Members-only skit for Inner Circle', note:'pull up, laugh, and send me your skit ideas.', winAuthor:'Ada', winSpace:'Fan art', winText:'Drew Funmi as a Nollywood poster lol', live:true },
  'coach-remi': { name:'Coach Remi', creator:'Coach Remi', first:'Remi', role:'Fitness coach', members:'2,410', skin:'#C68642', bg:'#CDEFE0', cover:2, coverTitle:'30 DAY STRENGTH', next:'Live workout: legs and core', when:'Tue 6am', going:'380 fans going', space:'Check-ins', spaceDescription:'Log your workout every day', poll:'What should week 4 focus on?', options:['Upper body','Mobility','HIIT'], locked:'Week 3 plan for Inner Circle', note:'show up daily, even for 10 minutes.', winAuthor:'Bayo', winSpace:'Check-ins', winText:'Day 12 done. Down 3kg since I joined.', live:false },
  'zee-paints': { name:'Zee Paints', creator:'Zee Paints', first:'Zee', role:'Visual artist', members:'860', skin:'#8D5524', bg:'#E3D7F7', cover:4, coverTitle:'COLOUR STUDY', next:'Studio tour and Q&A', when:'Sat 8pm', going:'120 fans going', space:'Fan art', spaceDescription:'Share your art and works in progress', poll:'Which colour palette should I use next?', options:['Warm earth','Ocean blue','Bright citrus'], locked:'Studio process for Inner Circle', note:'A little colour can change your whole day.', winAuthor:'Ada', winSpace:'Fan art', winText:'Finished a new sketch today.', live:false },
  'dj-kilo': { name:'DJ Kilo', creator:'DJ Kilo', first:'Kilo', role:'DJ', members:'860', skin:'#5A3A22', bg:'#D6E4FD', cover:5, coverTitle:'AFROHOUSE SET', next:'Afrohouse set from the studio', when:'Live now', going:'642 fans watching', space:'Track IDs', spaceDescription:'Find and share the tracks from each set', poll:'What should I play in the next set?', options:['Afrobeats classics','Deep house','Amapiano'], locked:'Full set replay for Inner Circle', note:'Good music, good people, no skips.', winAuthor:'Musa', winSpace:'Track IDs', winText:"Found the track from last Friday's set.", live:true },
  'the-lagos-pod': { name:'The Lagos Pod', creator:'The Lagos Pod', first:'The Lagos Pod', role:'Podcast', members:'860', skin:'#FFDBAC', bg:'#FDE7B8', cover:0, coverTitle:'DANFO DREAMS', next:'New episode: Lagos after dark', when:'Fri 8pm', going:'86 fans going', space:'Episode chat', spaceDescription:'Talk about the latest episode', poll:'Which guest should come on next?', options:['A music producer','A comedian','A street photographer'], locked:'Bonus episode for Inner Circle', note:'Stories from the city, one episode at a time.', winAuthor:'Bisi', winSpace:'Episode chat', winText:'This week’s guest had me laughing all commute.', live:false },
} as const

function Avatar({ skin, bg, extra, size = 200 }: { skin: string; bg: string; extra: Extra; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={`Avatar with ${extra === 'none' ? 'no accessory' : extra}`}>
    <polygon points="100,6 186,54 186,146 100,194 14,146 14,54" fill={bg}/>
    <path d="M44 196 Q100 150 156 196 Z" fill="#111"/>
    <circle cx="100" cy="104" r="46" fill={skin}/>
    <path d="M56 98 Q58 54 100 54 Q142 54 144 98 Q130 76 100 76 Q70 76 56 98 Z" fill="#1c1917"/>
    <circle cx="84" cy="108" r="5" fill="#111"/><circle cx="116" cy="108" r="5" fill="#111"/>
    <path d="M88 126 Q100 136 112 126" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round"/>
    {extra === 'glasses' && <g fill="none" stroke="#111" strokeWidth="4"><circle cx="84" cy="108" r="13"/><circle cx="116" cy="108" r="13"/><path d="M97 106 Q100 102 103 106"/></g>}
    {extra === 'cap' && <><path d="M54 91 Q57 49 100 49 Q143 49 146 91 Z" fill="#367bf5"/><path d="M139 88 L168 91 L143 95 Z" fill="#367bf5"/></>}
    {extra === 'phones' && <><path d="M57 108 V91 Q57 48 100 48 Q143 48 143 91 V108" fill="none" stroke="#111" strokeWidth="7"/><path d="M61 88 Q66 59 100 59 Q134 59 139 88" fill="none" stroke="#111" strokeWidth="5"/><rect x="50" y="94" width="16" height="28" rx="7" fill="#f5a524"/><rect x="134" y="94" width="16" height="28" rx="7" fill="#f5a524"/></>}
    {extra === 'gele' && <><path d="M54 98 Q59 39 103 42 Q143 38 149 94 Q130 68 100 71 Q72 70 54 98 Z" fill="#d83d9e"/><path d="M127 57 Q163 55 157 78 L144 70 Z" fill="#d83d9e"/></>}
  </svg>
}

function Back({ onClick, label = 'Back' }: { onClick: () => void; label?: string }) {
  return <button type="button" aria-label={label} onClick={onClick} className="grid size-14 shrink-0 place-items-center rounded-full border border-[#dedede] bg-white"><ChevronLeft size={23}/></button>
}

function AvatarEditor({ onBack, onSave, community }: { onBack: () => void; onSave: () => void; community: string }) {
  const [skin, setSkin] = useState(skins[2]), [bg, setBg] = useState(backgrounds[2]), [extra, setExtra] = useState<Extra>('none')
  return <div className="px-[18px] pb-7 pt-5">
    <div className="mb-[18px] flex items-center gap-3"><Back onClick={onBack} label={`Back to ${community}`}/><h1 className="text-[23px] font-bold">Edit avatar</h1></div>
    <div className={`flex h-[254px] items-center justify-center ${card}`}><Avatar skin={skin} bg={bg} extra={extra}/></div>
    <div className="mt-5 text-sm font-bold uppercase tracking-wide text-[#666]">Skin</div>
    <div className="mt-4 flex justify-between gap-1">{skins.map(color=><button key={color} type="button" aria-label={`Skin ${color}`} aria-pressed={skin===color} onClick={()=>setSkin(color)} style={{background:color}} className="size-[52px] rounded-full border-[3px] border-white shadow-[0_0_0_1px_#ddd] aria-pressed:shadow-[0_0_0_3px_#111]"/>)}</div>
    <div className="mt-6 text-sm font-bold uppercase tracking-wide text-[#666]">Background</div>
    <div className="mt-4 flex justify-between gap-1">{backgrounds.map(color=><button key={color} type="button" aria-label={`Background ${color}`} aria-pressed={bg===color} onClick={()=>setBg(color)} style={{background:color}} className="size-[52px] rounded-full border-[3px] border-white shadow-[0_0_0_1px_#ddd] aria-pressed:shadow-[0_0_0_3px_#111]"/>)}</div>
    <div className="mt-6 text-sm font-bold uppercase tracking-wide text-[#666]">Extras</div>
    <div className="mt-4 flex flex-wrap gap-2">{([['none','None'],['glasses','Glasses'],['cap','Cap'],['phones','Headphones'],['gele','Gele']] as const).map(([value,label])=><button key={value} type="button" aria-pressed={extra===value} onClick={()=>setExtra(value)} className="rounded-full border border-[#dedede] bg-white px-4 py-2.5 aria-pressed:border-[#111] aria-pressed:bg-[#111] aria-pressed:text-white">{label}</button>)}</div>
    <button type="button" onClick={onSave} className="mt-5 w-full rounded-full bg-[#367bf5] py-4 font-bold text-white shadow-[0_4px_0_#285cba]">Save avatar</button>
  </div>
}

function Wins({ onBack, toast, space, community, description }: { onBack: () => void; toast: (s: string) => void; space: string; community: string; description: string }) {
  const [draft,setDraft] = useState('')
  const [posts,setPosts] = useState([{name:'Ada',text:'Just hit 1,000 streams on my first song!',time:'1h',likes:24},{name:'Musa',text:'Who else is coming Saturday?',time:'2h',likes:12},{name:'Kay',text:'Dropping a new beat tonight, feedback welcome',time:'3h',likes:31}])
  const [liked,setLiked] = useState<string[]>([])
  const [reply,setReply] = useState<string|null>(null)
  return <div className="space-y-[18px] px-[18px] pb-8 pt-4">
    <div className="flex items-center gap-3"><Back onClick={onBack} label={`Back to ${community}`}/><div><h1 className="text-xl font-semibold">{space}</h1><p className="text-[15px] leading-6 text-[#666]">{community} · {description}</p></div></div>
    <div className={`${card} p-4`}><div className="flex items-start gap-3"><HexAvatar size={36} skin={skins[2]} bg={backgrounds[2]}/><textarea aria-label={`Share something in ${space}`} placeholder={`Share something in ${space}`} value={draft} onChange={e=>setDraft(e.target.value)} className="h-[84px] min-w-0 flex-1 resize-none rounded-[18px] border border-[#dedede] p-4 outline-none placeholder:text-[#888]"/></div><div className="mt-3 flex items-center gap-3"><button type="button" onClick={()=>toast('Photo picker opened')} className="flex h-[44px] items-center gap-2 rounded-full border border-[#dedede] px-4"><Pencil size={17}/>Photo</button><button type="button" onClick={()=>toast('Audio recorder opened')} className="flex h-[44px] items-center gap-2 rounded-full border border-[#dedede] px-4"><Mic size={17}/>Audio</button><span className="flex-1"/><button type="button" onClick={()=>{if(!draft.trim())return;setPosts([{name:'You',text:draft.trim(),time:'now',likes:0},...posts]);setDraft('');toast(`Posted to ${space}`)}} className="rounded-full bg-[#367bf5] px-5 py-3 font-semibold text-white shadow-[0_4px_0_#285cba]">Post</button></div></div>
    {posts.map((post,index)=><div key={`${post.name}-${index}`} className={`${card} p-4`}><div className="flex items-center gap-3"><HexAvatar size={36} skin="#8D5524" bg="#E3D7F7"/><b className="flex-1">{post.name}</b><span className="text-sm text-[#666]">{post.time}</span></div><p className="my-3 text-[17px]">{post.text}</p><div className="flex gap-3"><button type="button" aria-label={`Like ${post.name}'s post`} onClick={()=>setLiked(current=>current.includes(String(index))?current.filter(i=>i!==String(index)):[...current,String(index)])} className="flex items-center gap-2 rounded-full border border-[#dedede] px-4 py-2"><Heart size={18} fill={liked.includes(String(index))?'currentColor':'none'}/>{post.likes+Number(liked.includes(String(index)))}</button><button type="button" onClick={()=>setReply(reply===String(index)?null:String(index))} className="flex items-center gap-2 rounded-full border border-[#dedede] px-4 py-2"><MessageCircle size={18}/>1</button></div>{reply===String(index)&&<input aria-label="Write a reply" placeholder="Write a reply" className="mt-3 w-full rounded-xl border border-[#dedede] p-3" onKeyDown={e=>{if(e.key==='Enter'){toast('Reply posted');setReply(null)}}}/>}</div>)}
  </div>
}

function FunmiFeed({ vote, onVote, onPeople, onUpgrade, toast }: { vote:number|null; onVote:(index:number)=>void; onPeople:()=>void; onUpgrade:()=>void; toast:(message:string)=>void }) {
  const [commented,setCommented] = useState(false)
  return <>
    <article className={`${card} p-4`}>
      <div className="flex items-center gap-3"><HexAvatar size={40} skin="#E0AC69" bg="#F9D3E4"/><div className="min-w-0 flex-1"><div className="flex items-center gap-1"><b className="truncate">Funmi Laughs</b><span className="rounded-full bg-[#111] px-2 py-0.5 text-xs font-bold text-white">Creator</span></div><span className="text-sm text-[#666]">2h</span></div><span className="rounded-full bg-[#111] px-3 py-1 text-xs font-semibold text-white">Inner Circle</span></div>
      <div className="mt-3 flex min-h-[155px] flex-col items-center justify-center gap-2 rounded-[16px] bg-[repeating-linear-gradient(135deg,#e9f0ff_0px,#e9f0ff_12px,#dce8fc_12px,#dce8fc_24px)] p-4 text-center"><Lock size={18} className="text-[#2563d7]"/><b>Members-only skit for Inner Circle</b><button type="button" onClick={onUpgrade} className="rounded-full bg-[#367bf5] px-5 py-2.5 font-semibold text-white shadow-[0_4px_0_#285cba]">Upgrade to unlock</button></div>
      <div className="mt-3 flex items-center gap-3 text-sm text-[#666]"><Heart size={16}/>342 · <MessageCircle size={16}/>58</div>
      {commented?<p className="mt-3 rounded-xl bg-[#e9f0ff] p-3 text-sm">This is so good!</p>:<button type="button" onClick={()=>{setCommented(true);toast('Commented · +10 XP')}} className="mt-3 flex items-center gap-2 rounded-full border border-[#111] px-4 py-2.5 shadow-[0_4px_0_#111]"><MessageCircle size={17}/>Comment · +10 XP</button>}
    </article>
    <article id="community-poll" className={`${card} scroll-mt-24 p-4`}><div className="flex items-center gap-3"><HexAvatar size={40} skin="#E0AC69" bg="#F9D3E4"/><div><div className="flex items-center gap-1"><b>Funmi Laughs</b><span className="rounded-full bg-[#111] px-2 py-0.5 text-xs font-bold text-white">Creator</span></div><span className="text-sm text-[#666]">Poll · ends in 2 days</span></div></div><h2 className="mt-3 font-semibold">Which skit should become a series?</h2><div className="mt-3 space-y-2">{['Danfo driver vs. passenger','Naija mums at the airport','Office WhatsApp group'].map((option,index)=><button key={option} type="button" aria-pressed={vote===index} onClick={()=>onVote(index)} className="block w-full rounded-[17px] border border-[#ddd] px-4 py-4 text-left">{option}{vote!==null&&<span className="float-right">{[48,31,21][index]}%</span>}</button>)}</div><p className="mt-3 text-sm text-[#666]">442 votes</p></article>
    <article className={`${card} p-4`}><h2 className="text-sm font-bold uppercase tracking-wide text-[#666]">Top fans this week</h2>{[['1','Kay','Level 9','1450 XP','#8D5524','#E3D7F7'],['2','Bisi','Level 7','980 XP','#5A3A22','#F9D3E4'],['3','Femi','Level 6','760 XP','#E0AC69','#CDEFE0']].map(([rank,name,level,xp,skin,bg])=><div key={name} className="flex items-center gap-3 border-b border-[#ddd] py-4 last:border-0"><b className={`w-4 ${rank==='1'?'text-[#f5a524]':'text-[#666]'}`}>{rank}</b><HexAvatar size={36} skin={skin} bg={bg}/><span className="flex-1"><b>{name}</b><span className="block text-sm text-[#666]">{level}</span></span><span className="text-sm text-[#666]">{xp}</span></div>)}<button type="button" onClick={onPeople} className="mt-4 w-full rounded-full border border-[#111] py-3 shadow-[0_4px_0_#111]">See all fans</button></article>
    <article className={`${card} p-4`}><div className="flex items-center gap-2"><HexAvatar size={36} skin="#C68642" bg="#CDEFE0"/><div><b>Ada</b> <span className="text-sm text-[#666]">in Fan art · 5h</span></div></div><p className="my-3 text-[16px]">Drew Funmi as a Nollywood poster lol</p><div className="flex items-center gap-2 text-sm text-[#666]"><Heart size={16}/>128 · <MessageCircle size={16}/>31 <span className="flex-1"/><button type="button" onClick={()=>toast('Gift options opened')} className="rounded-full border border-[#ddd] px-4 py-2">⚘ Gift</button></div></article>
  </>
}

function HaloFeed({ vote, onVote, onPeople, onUpgrade, toast }: { vote:number|null; onVote:(index:number)=>void; onPeople:()=>void; onUpgrade:()=>void; toast:(message:string)=>void }) {
  const [commented,setCommented] = useState(false)
  return <>
    <article id="community-poll" className={`${card} scroll-mt-24 p-4`}><div className="flex items-center gap-3"><HexAvatar size={40} skin="#5A3A22" bg="#FDE7B8"/><div><div className="flex items-center gap-1"><b>Ayo Halo</b><span className="rounded-full bg-[#111] px-2 py-0.5 text-xs font-bold text-white">Creator</span></div><span className="text-sm text-[#666]">Poll · ends in 2 days</span></div></div><h2 className="mt-3 font-semibold">Which version of &quot;Lagos Light&quot; should I finish first?</h2><div className="mt-3 space-y-2">{['Afro-house remix','Acoustic version','Amapiano flip'].map((option,index)=><button key={option} type="button" aria-pressed={vote===index} onClick={()=>onVote(index)} className="block w-full rounded-[17px] border border-[#ddd] px-4 py-4 text-left">{option}{vote!==null&&<span className="float-right">{[48,31,21][index]}%</span>}</button>)}</div><p className="mt-3 text-sm text-[#666]">442 votes</p></article>
    <article className={`${card} p-4`}><div className="flex items-center justify-between"><span className="rounded-full bg-[#e9f0ff] px-3 py-1 text-sm font-semibold text-[#2563d7]">▥ &nbsp;Poll</span><span className="text-sm text-[#666]">Ended</span></div><h2 className="mt-3 font-semibold">Best track on Harmattan Tapes?</h2><div className="mt-3 space-y-2">{[['Dust and Gold','30%','30%'],['Ikeja After Dark 🏆','49%','49%'],['Cold Mornings','21%','21%']].map(([name,result,width],index)=><div key={name} className={`relative overflow-hidden rounded-[17px] border ${index===1?'border-[#159566]':'border-[#ddd]'}`}><span className={`absolute inset-y-0 left-0 ${index===1?'bg-[#dcf5e8]':'bg-[#e9f0ff]'}`} style={{width}}/><div className="relative flex justify-between px-4 py-4"><span>{name}</span><b>{result}</b></div></div>)}</div><p className="mt-3 text-sm text-[#666]">700 votes</p></article>
    <article className={`${card} p-4`}><div className="flex items-center gap-3"><HexAvatar size={40} skin="#5A3A22" bg="#FDE7B8"/><div className="min-w-0 flex-1"><div className="flex items-center gap-1"><b>Ayo Halo</b><span className="rounded-full bg-[#111] px-2 py-0.5 text-xs font-bold text-white">Creator</span></div><span className="text-sm text-[#666]">2h</span></div><span className="rounded-full bg-[#111] px-3 py-1 text-xs font-semibold text-white">Inner Circle</span></div><div className="mt-3 flex min-h-[155px] flex-col items-center justify-center gap-2 rounded-[16px] bg-[repeating-linear-gradient(135deg,#e9f0ff_0px,#e9f0ff_12px,#dce8fc_12px,#dce8fc_24px)] p-4 text-center"><Lock size={18} className="text-[#2563d7]"/><b>Unreleased demo for Inner Circle</b><button type="button" onClick={onUpgrade} className="rounded-full bg-[#367bf5] px-5 py-2.5 font-semibold text-white shadow-[0_4px_0_#285cba]">Upgrade to unlock</button></div><div className="mt-3 flex items-center gap-3 text-sm text-[#666]"><Heart size={16}/>342 · <MessageCircle size={16}/>58</div>{commented?<p className="mt-3 rounded-xl bg-[#e9f0ff] p-3 text-sm">Comment added</p>:<button type="button" onClick={()=>{setCommented(true);toast('Commented · +10 XP')}} className="mt-3 flex items-center gap-2 rounded-full border border-[#111] px-4 py-2.5 shadow-[0_4px_0_#111]"><MessageCircle size={17}/>Comment · +10 XP</button>}</article>
    <article className={`${card} p-4`}><h2 className="text-sm font-bold uppercase tracking-wide text-[#666]">Top fans this week</h2>{[['1','Kay','Level 9','1450 XP','#8D5524','#E3D7F7'],['2','Bisi','Level 7','980 XP','#5A3A22','#F9D3E4'],['3','Femi','Level 6','760 XP','#E0AC69','#CDEFE0']].map(([rank,name,level,xp,skin,bg])=><div key={name} className="flex items-center gap-3 border-b border-[#ddd] py-4 last:border-0"><b className={`w-4 ${rank==='1'?'text-[#f5a524]':'text-[#666]'}`}>{rank}</b><HexAvatar size={36} skin={skin} bg={bg}/><span className="flex-1"><b>{name}</b><span className="block text-sm text-[#666]">{level}</span></span><span className="text-sm text-[#666]">{xp}</span></div>)}<button type="button" onClick={onPeople} className="mt-4 w-full rounded-full border border-[#111] py-3 shadow-[0_4px_0_#111]">See all fans</button></article>
    <article className={`${card} p-4`}><div className="flex items-center gap-2"><HexAvatar size={36} skin="#C68642" bg="#CDEFE0"/><div><b>Tolu</b> <span className="text-sm text-[#666]">in Wins · 5h</span></div></div><p className="my-3 text-[16px]">Finally got my first placement! Ayo&apos;s masterclass is the reason.</p><div className="flex items-center gap-2 text-sm text-[#666]"><Heart size={16}/>128 · <MessageCircle size={16}/>31 <span className="flex-1"/><button type="button" onClick={()=>toast('Gift options opened')} className="rounded-full border border-[#ddd] px-4 py-2">⚘ Gift</button></div></article>
  </>
}

function GuestHivePreview({ slug, community }: { slug: string; community: typeof communityData[keyof typeof communityData] }) {
  const [tab, setTab] = useState<'Posts' | 'Store' | 'Events' | 'About'>('Posts')
  const { openModal } = usePrototype()
  const post = slug === 'funmi-laughs'
    ? 'New roast night clips are up. Which one should become a series?'
    : slug === 'coach-remi'
      ? 'Day 12 check-in: show up for yourself, even if it is just ten minutes.'
      : slug === 'halo-house'
        ? "Full demo from last night's session. Tell me what you think."
        : `Welcome to ${community.name}. Tell us what you think about the latest update.`
  const eventTitle = community.next
  const eventWhen = community.when

  return <div className="mx-auto w-full max-w-[820px] px-4 pb-8 pt-4 md:px-8 md:pt-8">
    <div className="relative h-[112px] rounded-[22px] bg-gradient-to-br from-[#5A3A22] to-[#3A7DF6]">
      <div className="absolute -bottom-7 left-4 rounded-full border-4 border-page"><HexAvatar size={68} skin={community.skin} bg={community.bg}/></div>
    </div>
    <div className="mt-9">
      <h1 className="text-[22px] font-extrabold">{community.name}</h1>
      <p className="mt-1 text-[14px] text-muted">{community.role} · {community.members} members</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => openModal('account', 'join this community')} className="rounded-full bg-accent px-4 py-3 text-center text-[15px] font-bold text-white shadow-[0_4px_0_var(--accent-deep)]">Join free</button>
        <button type="button" onClick={() => openModal('account', 'join the Inner Circle')} className="rounded-full border border-ink bg-surface px-4 py-3 text-center text-[15px] font-semibold shadow-[0_4px_0_var(--ink)]">Inner Circle</button>
      </div>
    </div>
    <div role="tablist" aria-label="Community sections" className="mt-4 flex h-12 items-stretch gap-6 border-b border-line">
      {(['Posts', 'Store', 'Events', 'About'] as const).map(item => (
        <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`border-b-2 px-1 text-[14px] ${tab === item ? 'border-ink font-bold text-ink' : 'border-transparent text-muted'}`}>{item}</button>
      ))}
    </div>
    <div className="space-y-3 pt-3">
      {tab === 'Posts' && <>
        <article className="rounded-[22px] border border-line bg-surface p-4">
          <div className="flex items-center gap-2.5"><HexAvatar size={34} skin={community.skin} bg={community.bg}/><b className="flex-1 text-[14px]">{community.creator}</b><span className="text-[13px] text-muted">2h</span></div>
          <p className="mt-2 text-[15px] leading-5">{post}</p>
          <p className="mt-2 text-[13px] text-muted">♥ {slug === 'funmi-laughs' ? '342 · 58' : '214 · 38'} replies</p>
        </article>
        <section className="relative flex min-h-[170px] flex-col items-center justify-center overflow-hidden rounded-[22px] border border-line bg-surface px-4 text-center">
          <div aria-hidden="true" className="absolute inset-3 select-none overflow-hidden text-left text-[13px] leading-6 text-muted blur-[4px]"><b>Community highlights</b><p>Fans shared their thoughts and replied to the latest post.</p><p>{community.creator} started a poll: what should we do next?</p></div>
          <div className="relative z-10 flex flex-col items-center"><Lock size={19}/><b className="mt-2 text-[14px]">Join free to see all posts</b><p className="mt-1 text-[13px] text-muted">Plus chat with {community.members} fans and join lives</p><button type="button" onClick={() => openModal('account', 'join this community')} className="mt-2 rounded-full bg-accent px-4 py-2 text-[13px] font-bold text-white shadow-[0_3px_0_var(--accent-deep)]">Join free</button></div>
        </section>
      </>}
      {tab === 'Store' && <section className="flex min-h-[190px] flex-col items-center justify-center rounded-[22px] border border-line bg-surface px-5 text-center"><Lock size={20}/><h2 className="mt-3 text-[15px] font-bold">Join to access the store</h2><p className="mt-1 text-[13px] text-muted">Create a free account to browse community releases and offers.</p><button type="button" onClick={() => openModal('account', 'access the store')} className="mt-3 rounded-full bg-accent px-5 py-2.5 text-[14px] font-bold text-white">Join free</button></section>}
      {tab === 'Events' && <section className="rounded-[22px] border border-line bg-surface p-4"><div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-xl bg-soft text-[12px] font-bold text-accent-deep">SAT<br/>8PM</span><div className="flex-1"><b className="text-[14px]">{eventTitle}</b><p className="mt-1 text-[13px] text-muted">{eventWhen} · {community.members} fans</p></div></div><button type="button" onClick={() => openModal('account', 'RSVP to events')} className="mt-4 inline-flex rounded-full bg-accent px-5 py-2.5 text-[14px] font-bold text-white">Join to RSVP</button></section>}
      {tab === 'About' && <section className="rounded-[22px] border border-line bg-surface p-4"><p className="text-[15px] leading-6">A community by {community.creator}. Join to get updates, connect with fans and take part in live events.</p><div className="mt-4 divide-y divide-line text-[14px]"><div className="flex justify-between py-3"><span className="text-muted">Members</span><b>{community.members}</b></div><div className="flex justify-between py-3"><span className="text-muted">Fan Club</span><b>Free</b></div><div className="flex justify-between py-3"><span className="text-muted">Inner Circle</span><b>Membership</b></div></div></section>}
    </div>
  </div>
}

function HiveContent({ params }: { params: Promise<{ artisteSlug: string }> }) {
  const { artisteSlug } = use(params)
  const c = communityData[artisteSlug as keyof typeof communityData] ?? communityData['halo-house']
  const { status } = useSession()
  const demo = useDemoSession()
  const { state, showToast, openModal } = usePrototype()
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnTo = searchParams.get('returnTo')
  const [screen,setScreen] = useState<'home'|'editor'|'wins'>(searchParams.get('editAvatar') === '1' ? 'editor' : 'home')
  const [tab,setTab] = useState<Tab>('Feed')
  const [welcome,setWelcome] = useState(true)
  const [vote,setVote] = useState<number|null>(null)
  const [rsvp,setRsvp] = useState(false)
  if (state.x.guest || (status === 'unauthenticated' && !demo.active)) return <GuestHivePreview slug={artisteSlug} community={c}/>
  if(screen==='editor') return <AvatarEditor
    community={c.name}
    onBack={() => returnTo === 'settings' ? router.push('/profile?settings=1') : returnTo === 'profile' ? router.push('/profile') : setScreen('home')}
    onSave={() => {
      showToast('Avatar saved')
      if (returnTo === 'settings') router.push('/profile?settings=1')
      else if (returnTo === 'profile') router.push('/profile')
      else setScreen('home')
    }}
  />
  if(screen==='wins') return <Wins onBack={()=>setScreen('home')} toast={showToast} space={c.space} community={c.name} description={c.spaceDescription}/>
  const goPoll=()=>{setTab('Feed');requestAnimationFrame(()=>setTimeout(()=>document.getElementById('community-poll')?.scrollIntoView({behavior:'smooth',block:'center'}),50))}
  return <div className="px-[18px] pb-8">
    <div className="relative -mx-[18px] h-[130px] overflow-hidden bg-[#394150]"><svg viewBox="0 0 390 130" preserveAspectRatio="xMidYMid slice" className="absolute size-full" aria-hidden="true"><rect width="390" height="130" fill="#394150"/>{Array.from({length:30},(_,i)=>{const x=(i%9)*52+(Math.floor(i/9)%2?26:0)-15,y=Math.floor(i/9)*44+6;return <polygon key={i} points={`${x},${y+12} ${x+20},${y} ${x+40},${y+12} ${x+40},${y+34} ${x+20},${y+46} ${x},${y+34}`} fill="none" stroke={i%5===0?'#F5A524':'#B4AA95'} strokeWidth="2" opacity=".8"/>})}</svg><Link href="/home" aria-label="Back to home" className="absolute left-[18px] top-2 grid size-14 place-items-center rounded-full bg-white"><ChevronLeft size={24}/></Link><span className="absolute right-[18px] top-4 rounded-full bg-[#FCE0E1] px-3 py-1 text-sm font-bold text-[#9E2328]">{c.live?'Live now':'Live in 2h'}</span></div>
    <div className="relative -mt-[40px] flex items-end justify-between"><span className="rounded-[30px] bg-[#f4f4f4] p-2"><HexAvatar size={80} skin={c.skin} bg={c.bg}/></span><span className="rounded-full bg-[#e9f0ff] px-3 py-1 text-sm text-[#1556c0]">Fan Club</span></div>
    <div className="mt-6"><h1 className="text-[24px] font-semibold">{c.name} <span className="text-base text-[#666]">⌄</span></h1><p className="mt-1 text-[15px] text-[#666]">{c.role} · {c.members} in the community</p></div>
    {welcome&&<div className="mt-8 rounded-[24px] border border-[#f0cb79] bg-[#fde7b8] p-[18px]"><div className="flex items-start gap-3"><Star size={21} className="mt-1 shrink-0 text-[#b37b13]"/><div className="flex-1"><b className="text-[18px]">Welcome to {c.name}</b><p className="text-[15px] leading-[22px]">A note from {c.first}: {c.note}</p></div><button type="button" aria-label="Close welcome note" onClick={()=>setWelcome(false)}><X size={19}/></button></div><b className="mt-3 block text-[15px]">Start here</b><div className="mt-3 overflow-hidden rounded-[18px] bg-white/55 px-3">{([['Set your avatar',()=>setScreen('editor')],[`Say hi in ${c.space}`,()=>setScreen('wins')],['Vote in the poll',goPoll]] as const).map(([label,action])=><button key={label} type="button" onClick={action} className="flex h-[55px] w-full items-center gap-3 border-b border-[#edca86] text-left last:border-0"><span className="size-[27px] rounded-full border-2 border-[#e0a42f]"/><span className="flex-1">{label}</span><ChevronRight size={21} className="text-[#666]"/></button>)}</div></div>}
    <div className="mt-[18px] rounded-[24px] bg-[#111] p-[18px] text-white"><div className="flex items-center justify-between"><div><p className="text-[14px] text-white/70">Your spot in the community</p><b className="text-[20px]">Level 4 · #14 top fan</b></div><span className="rounded-full bg-[#fde7b8] px-3 py-1 text-sm font-semibold text-[#6b4708]">♧ 6 days</span></div><div className="my-4 h-[11px] rounded-full bg-[#333]"><div className="h-full w-[64%] rounded-full bg-[#f5a524]"/></div><p className="text-[15px] text-white/70">180 XP to level 5</p></div>
    <div className={`${card} mt-[18px] border-2 border-[#367bf5] p-[18px] shadow-[0_4px_0_#367bf5]`}><div className="flex justify-between text-sm"><b className="uppercase tracking-wide text-[#666]">Up next</b><span className="text-[#666]">{c.when}</span></div><div className="my-3 flex items-center gap-3"><div className="size-14 shrink-0 overflow-hidden rounded-xl"><CoverArt seed={c.cover} title={c.coverTitle} artist={c.creator}/></div><div><b className="text-[17px]">{c.next}</b><p className="text-[15px] text-[#666]">{c.going}</p></div></div>{c.live?<Link href={artisteSlug === 'dj-kilo' ? '/live?stream=kilo' : '/live?stream=funmi'} className="block w-full rounded-full bg-[#367bf5] py-3 text-center font-semibold text-white shadow-[0_4px_0_#285cba]">Watch live</Link>:<button type="button" onClick={()=>setRsvp(!rsvp)} className="w-full rounded-full bg-[#367bf5] py-3 font-semibold text-white shadow-[0_4px_0_#285cba]">{rsvp?'Going · reminder set':'RSVP'}</button>}</div>
    <div className={`${card} mt-[18px] p-[18px]`}><div className="flex justify-between"><b>Today&apos;s quests</b><span className="text-[#666]">{vote===null?'0':'1'}/3</span></div>{[[`Vote in ${c.first}'s poll`,'+20 XP'],['Comment on the new post','+10 XP'],['Invite a friend to the community','+50 XP']].map(([label,xp])=><button key={label} type="button" onClick={label.startsWith('Vote')?goPoll:()=>showToast(label)} className="flex min-h-[58px] w-full items-center gap-3 py-3 text-left"><span className={`size-8 shrink-0 rounded-full ${label.startsWith('Vote')&&vote!==null?'bg-[#f5a524]':'bg-[#e4e4e4]'}`}/><span className="flex-1 text-[16px]">{label}</span><span className="rounded-full bg-[#fde7b8] px-3 py-1 text-sm">{xp}</span></button>)}</div>
    <nav aria-label="Community sections" className="mt-[18px] flex gap-5 overflow-x-auto border-b border-[#ddd]">{tabs.map(item=><button key={item} type="button" onClick={()=>setTab(item)} className={`shrink-0 border-b-[3px] pb-3 text-[16px] ${tab===item?'border-[#111] font-semibold':'border-transparent font-semibold text-[#666]'}`}>{item}</button>)}</nav>
    <div className="mt-[18px] space-y-[18px]">
      {tab==='Feed'&&artisteSlug==='funmi-laughs'&&<FunmiFeed vote={vote} onVote={index=>{setVote(index);showToast('Vote recorded · +20 XP')}} onPeople={()=>setTab('People')} onUpgrade={()=>openModal('upgrade')} toast={showToast}/>}
      {tab==='Feed'&&artisteSlug==='halo-house'&&<HaloFeed vote={vote} onVote={index=>{setVote(index);showToast('Vote recorded · +20 XP')}} onPeople={()=>setTab('People')} onUpgrade={()=>openModal('upgrade')} toast={showToast}/>}
      {tab==='Feed'&&artisteSlug!=='funmi-laughs'&&artisteSlug!=='halo-house'&&<article id="community-poll" className={`${card} scroll-mt-24 p-4`}><div className="flex items-center gap-3"><HexAvatar size={40} skin={c.skin} bg={c.bg}/><div><b>{c.creator}</b><span className="block text-sm text-[#666]">Poll · ends in 2 days</span></div></div><h2 className="mt-3 font-semibold">{c.poll}</h2><div className="mt-3 space-y-2">{c.options.map((option,index)=><button key={option} type="button" aria-pressed={vote===index} onClick={()=>{setVote(index);showToast('Vote recorded · +20 XP')}} className="block w-full rounded-[17px] border border-[#ddd] p-4 text-left">{option}{vote!==null&&<span className="float-right">{[48,31,21][index]}%</span>}</button>)}</div><p className="mt-3 text-sm text-[#666]">283 votes</p></article>}
      {tab==='Spaces'&&[[c.space,c.spaceDescription,'12 new',false],['Creator Q&A',`Ask ${c.first} and the community`,'5 new',false],['Feedback','Share your thoughts','Inner Circle',true],['Inner Circle Lounge',`Members-only chat with ${c.first}`,'Inner Circle',true]].map(([name,description,badge,locked],index)=><button key={String(name)} type="button" onClick={()=>index===0?setScreen('wins'):locked?openModal('upgrade'):showToast(`Opening ${name}`)} className={`${card} flex w-full items-center gap-3 p-4 text-left`}><span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#e9f0ff] text-[#367bf5]">{locked?<Lock size={19}/>:<MessageCircle size={19}/>}</span><span className="min-w-0 flex-1"><b>{name}</b><span className="block text-sm text-[#666]">{description}</span></span><span className="shrink-0 rounded-full bg-[#e9f0ff] px-2 py-1 text-xs text-[#2563d7]">{badge}</span></button>)}
      {tab==='Store'&&<div className="grid grid-cols-2 gap-3">{[['Lagos Light (early release)','Exclusive music','₦2,500','₦2,000 members','Owned',1],['Halo Drum Kit Vol. 1','Beats and samples','₦12,000','₦9,000 members','Buy',3],['Drum Mixing Masterclass','Masterclass','₦25,000','Inner Circle','Unlock',1],['Halo House Tee','Merch','₦8,000','₦7,000 members','Buy',4]].map(([name,kind,price,member,action,seed])=><div key={name} className={`${card} min-w-0 p-2.5`}><div className="relative aspect-square overflow-hidden rounded-[16px]"><CoverArt seed={Number(seed)} title={String(name).toUpperCase()} artist="Ayo Halo"/>{action==='Owned'&&<span className="absolute left-2 top-2 rounded-full bg-[#fce0e1] px-2 py-1 text-xs font-bold text-red-700">Pre-order ends Friday</span>}</div><div className="p-1"><p className="mt-2 text-xs text-[#666]">{kind}</p><b className="block leading-tight">{name}</b><b className="mt-1 block text-sm">{price}</b><p className="text-xs text-[#666]">{member}</p></div><button type="button" onClick={()=>showToast(String(name))} className={`mt-2 w-full rounded-full border border-[#111] py-2.5 font-semibold ${action==='Owned'?'bg-white text-[#111]':'border-[#367bf5] bg-[#367bf5] text-white'}`}>{action}</button></div>)}</div>}
      {tab==='Classes'&&<><div className="flex justify-between"><b className="text-xl">Classroom</b><span className="text-sm text-[#666]">3 masterclasses</span></div><div className="grid grid-cols-2 gap-3">{['Drum Mixing Masterclass','Vocal Mixing 101','First Beat'].map((name,index)=><button type="button" key={name} onClick={()=>showToast(index===1?'Unlocks at Level 5':name)} className={`${card} overflow-hidden text-left`}><div className="aspect-square overflow-hidden"><CoverArt seed={[1,4,3][index]} title={['DRUM MIXING','VOCAL MIXING','FIRST BEAT'][index]} artist="Ayo Halo"/></div><div className="p-3"><b>{name}</b><p className="mt-2 text-sm text-[#666]">{index===0?'6 lessons · 1h 8m':index===1?'5 lessons · 58 min':'3 lessons'}</p>{index===0?<><div className="mt-2 h-1.5 rounded-full bg-[#ddd]"><div className="h-full w-1/3 rounded-full bg-[#367bf5]"/></div><p className="mt-1 text-sm text-[#666]">33% done</p></>:index===1?<p className="mt-2 flex items-center gap-1 text-sm text-[#2563d7]"><Lock size={14}/>Unlocks at Level 5</p>:null}</div></button>)}</div></>}
      {tab==='Lives'&&<><div className={`${card} border-2 border-[#367bf5] p-4`}><span className="rounded-full bg-[#fce0e1] px-3 py-1 text-sm text-red-700">Sat 8pm</span><h2 className="mt-4 font-semibold">Listening party: Lagos Light</h2><p className="my-3 text-sm text-[#666]">Inner Circle and ticket holders · gifting on</p><button type="button" onClick={()=>setRsvp(!rsvp)} className="w-full rounded-full bg-[#367bf5] py-3 text-white shadow-[0_4px_0_#285cba]">{rsvp?'✓ Going':'RSVP'}</button></div><b className="text-sm uppercase text-[#666]">Replays</b>{['Live #4','Behind the scenes','Q&A with Ayo'].map((name,index)=><button type="button" key={name} onClick={()=>showToast(`Playing replay: ${name}`)} className={`${card} flex w-full items-center gap-3 p-4 text-left`}><span className="size-16 shrink-0 overflow-hidden rounded-2xl"><CoverArt seed={[9,6,8][index]} title="REPLAY" artist="Ayo Halo"/></span><span className="flex-1"><b>{name}</b><span className="block text-sm text-[#666]">{['1h 12m','38m','54m'][index]}</span></span><Play size={20}/></button>)}</>}
      {tab==='People'&&<><div className={`${card} p-4`}><b>{c.members} members</b>{[['1','Kay','Level 9','1450 XP'],['2','Bisi','Level 7','980 XP'],['3','Femi','Level 6','760 XP'],['4','Ada','Level 6','710 XP'],['5','Musa','Level 5','640 XP'],['14','Tobi (you)','Level 4','520 XP']].map(([rank,name,level,xp])=><div key={name} className="flex items-center gap-3 border-b border-[#ddd] py-4 last:border-0"><span className="w-5">{rank}</span><HexAvatar size={38} skin={skins[1]} bg={backgrounds[4]}/><span className="flex-1"><b>{name}</b><span className="block text-sm text-[#666]">{level}</span></span><span className="text-sm text-[#666]">{xp}</span></div>)}</div><p className="text-sm text-[#666]">Upgrade to Inner Circle to DM other members.</p></>}
    </div>
  </div>
}

export default function HivePage({ params }: { params: Promise<{ artisteSlug: string }> }) {
  return (
    <Suspense fallback={null}>
      <HiveContent params={params} />
    </Suspense>
  )
}
