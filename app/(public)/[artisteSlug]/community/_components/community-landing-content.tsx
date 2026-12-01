'use client'

import Image from 'next/image'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, Crown, MessageSquare, Music, Radio, Shield, Upload } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { MembershipSheet } from '@/components/hive/MembershipSheet'
import { useSession } from 'next-auth/react'
import { HexAvatar } from '@/components/hive/PrototypeSVGs'
import { VisitorAccountGate } from '@/components/hive/VisitorAccountGate'
import { ARTISTES, MEMBERSHIP_TIERS, formatNumber } from '@/lib/mock-data'
import { useDemoSession } from '@/lib/demo-session'

const SPACES = [
  { name: 'Announcements', icon: Shield, desc: 'Official updates from the artiste', members: 3200 },
  { name: 'Fan Discussions', icon: MessageSquare, desc: 'Chat with other fans', members: 2800 },
  { name: 'Listening Room', icon: Music, desc: 'Listen together and share feedback', members: 1500 },
  { name: 'Inner Circle', icon: Crown, desc: 'Exclusive space for Inner Circle members', members: 450 },
  { name: 'Events', icon: Radio, desc: 'Upcoming events and listening parties', members: 2100 },
]

export function CommunityLandingContent({ slug }: { slug: string }) {
  const { data: session } = useSession()
  const demo = useDemoSession()
  const guestCommunity = GUEST_COMMUNITIES[slug]
  const artiste = ARTISTES.find((a: any) => a?.slug === slug) ?? (guestCommunity
    ? { ...ARTISTES[0], slug, name: guestCommunity.name, members: Number(guestCommunity.members.replace(/,/g, '')) }
    : ARTISTES[0])
  if (!session?.user && !demo.active) return <GuestCommunityPage slug={slug} />

  const hive = '/' + slug + '/hive'
  const join = hive
  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-primary mx-auto mb-4 bg-muted">
          {guestCommunity
            ? <HexAvatar size={64} skin={guestCommunity.skin} bg={guestCommunity.bg} />
            : <Image src={artiste?.image ?? ''} alt={artiste?.name ?? ''} fill className="object-cover" />}
        </div>
        <h1 className="font-display text-3xl font-bold">{artiste?.name ?? ''}&apos;s Hive</h1>
        <p className="text-muted-foreground mt-2">{formatNumber(artiste?.members ?? 0)} members</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {SPACES.map((s: any) => (
          <div key={s.name} className="bg-card rounded-xl p-5 border border-border/50 hover:border-primary/30 transition-colors">
            <s.icon className="w-8 h-8 text-primary mb-3" />
            <h3 className="font-semibold">{s.name}</h3>
            <p className="text-xs text-muted-foreground mt-1">{s.desc}</p>
            <p className="text-xs text-muted-foreground mt-2">{formatNumber(s.members)} members</p>
          </div>
        ))}
      </div>
      <h2 className="font-display text-2xl font-bold text-center mb-6">Membership Tiers</h2>
      <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-12">
        {MEMBERSHIP_TIERS.slice(0, 2).map((tier: any) => (
          <div key={tier.id} className={`bg-card p-6 rounded-xl border ${tier.id === 'inner' ? 'border-primary/50' : 'border-border/50'}`}>
            <Crown className={`w-8 h-8 mb-3 ${tier.color}`} />
            <h3 className="font-semibold text-lg">{tier.name}</h3>
            <p className="text-2xl font-bold mt-2">{tier.price === 0 ? 'Free' : `\u20A6${tier.price.toLocaleString('en-NG')}/mo`}</p>
            <ul className="mt-4 space-y-2">{(tier.benefits ?? []).map((b: string, i: number) => <li key={i} className="text-xs text-muted-foreground">\u2022 {b}</li>)}</ul>
            {tier.id === 'inner'
                ? <MembershipSheet artiste={artiste} trigger={<HiveButton type="button" className="mt-4 w-full">Join Inner Circle</HiveButton>} />
                : <HiveButton asChild className="mt-4 w-full" variant="ghost"><Link href={join}>Join Free</Link></HiveButton>}
          </div>
        ))}
      </div>
    </div>
  )
}

const GUEST_COMMUNITIES: Record<string, { name: string; role: string; members: string; skin: string; bg: string }> = {
  'halo-house': { name: 'Halo House', role: 'Producer', members: '1,284', skin: '#5A3A22', bg: '#FDE7B8' },
  'funmi-laughs': { name: 'Funmi Laughs', role: 'Comedian', members: '3,920', skin: '#E0AC69', bg: '#F9D3E4' },
  'coach-remi': { name: 'Coach Remi', role: 'Fitness coach', members: '2,410', skin: '#C68642', bg: '#CDEFE0' },
}

function GuestCommunityPage({ slug }: { slug: string }) {
  const artiste = ARTISTES.find(item => item.slug === slug)
  const community = GUEST_COMMUNITIES[slug] ?? {
    name: artiste?.name ?? 'Community',
    role: artiste?.genre ?? 'Creator',
    members: formatNumber(artiste?.members ?? 860),
    skin: '#8D5524',
    bg: '#E3D7F7',
  }
  const [shareMessage, setShareMessage] = useState('')
  const [gateReason, setGateReason] = useState<string | null>(null)
  const communityUrl = typeof window === 'undefined' ? '' : window.location.href

  return (
    <div className="mx-auto w-full max-w-[520px] px-4 pb-8 pt-4 md:pt-8">
      <div className="mb-5 flex items-center gap-3">
        <Link href="/discover" aria-label="Back to communities" className="grid size-10 place-items-center rounded-full border border-line bg-surface"><ArrowLeft size={19}/></Link>
        <span className="flex-1" />
        <button
          type="button"
          aria-label="Share community"
          className="grid size-10 place-items-center rounded-full border border-line bg-surface"
          onClick={async () => {
            try {
              if (navigator.share) await navigator.share({ title: `Join ${community.name}`, url: communityUrl })
              else {
                await navigator.clipboard.writeText(communityUrl)
                setShareMessage('Link copied')
              }
            } catch (error) {
              if (!(error instanceof DOMException && error.name === 'AbortError')) setShareMessage('Could not share this link.')
            }
          }}
        ><Upload size={18}/></button>
      </div>
      <div className="flex flex-col items-center gap-2.5 text-center">
        <HexAvatar size={96} skin={community.skin} bg={community.bg} />
        <h1 className="text-[30px] font-extrabold leading-tight">Join <em className="font-serif font-medium text-accent-deep">{community.name}</em></h1>
        <p className="max-w-[390px] text-[14px] leading-5 text-muted">{community.role} on Nectrr Hive. Members-only drops, live sessions, masterclasses and a community of fans.</p>
        <span className="text-[12px] text-muted">{community.members} members · nectrr.example/{slug}</span>
      </div>
      {shareMessage && <p role="status" className="mt-2 text-center text-xs text-muted">{shareMessage}</p>}
      <div className="mt-5 space-y-3">
        <section className="rounded-[22px] border border-line bg-surface p-4">
          <div className="flex items-center"><b className="flex-1 text-[16px]">Fan Club</b><b className="text-[15px]">Free</b></div>
          <p className="mt-2 text-[13px] leading-5 text-muted">Feed, polls, announcements and the members&apos; store.</p>
          <button type="button" onClick={() => setGateReason('join this community')} className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full border border-ink bg-surface text-[14px] font-bold shadow-[0_3px_0_var(--ink)]">Join free</button>
        </section>
        <section className="rounded-[22px] border-2 border-[#367BF5] bg-surface p-3.5">
          <span className="inline-flex rounded-full bg-[#FFF2CB] px-3 py-1 text-[11px] font-bold tracking-wide text-[#6B4708]">MOST POPULAR</span>
          <div className="mt-3 flex items-center"><b className="flex-1 text-[16px]">Inner Circle</b><b className="text-[18px]">₦2,500<span className="text-[12px] font-normal text-muted">/mo</span></b></div>
          <ul className="mt-3 space-y-1.5 text-[13px]">
            {['Members-only drops', 'Masterclasses included', 'Member prices in the store', 'DMs and the Inner Circle chat', 'Monthly live session'].map(benefit => (
              <li key={benefit} className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-[#1F8A5B]"/>{benefit}</li>
            ))}
          </ul>
          <button type="button" onClick={() => setGateReason('join the Inner Circle')} className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full bg-accent text-[14px] font-bold text-white shadow-[0_3px_0_var(--accent-deep)]">Join · 7 days free</button>
        </section>
        <p className="flex items-center justify-center gap-2 text-[12px] text-muted"><span aria-hidden="true">🔒</span>Card, transfer or USSD. Cancel anytime.</p>
      </div>
      <VisitorAccountGate open={gateReason !== null} reason={gateReason} onClose={() => setGateReason(null)} />
    </div>
  )
}
