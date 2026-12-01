'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Crown, Flower, Heart, Play, Pause, Send, Star } from 'lucide-react'
import { type EVENTS } from '@/lib/mock-data'
import { usePrototype } from '@/lib/prototype-state'
import { AppBar } from './AppBar'
import { HiveButton } from './HiveButton'
import { HiveCard } from './HiveCard'
import { HiveChip } from './HiveChip'
import { HivePill } from './HivePill'

const gifts = [
  { name: 'Heart', price: 100, icon: Heart },
  { name: 'Rose', price: 500, icon: Flower },
  { name: 'Star', price: 2000, icon: Star },
  { name: 'Crown', price: 10000, icon: Crown },
]

export function FanSession({ event, party = false }: { event: (typeof EVENTS)[number]; party?: boolean }) {
  const { state, openModal, sendLiveGift } = usePrototype()
  const [playing, setPlaying] = useState(true)
  const [messages, setMessages] = useState([{ id: 'welcome', name: event.artiste, body: 'Glad you made it!' }])
  const [draft, setDraft] = useState('')
  const [vote, setVote] = useState('')
  const [notice, setNotice] = useState('')
  const [sent, setSent] = useState(0)

  return (
    <>
      <AppBar title={event.title} left={<HiveButton asChild variant="icon"><Link href="/live" aria-label="Back to Live"><ArrowLeft size={18} /></Link></HiveButton>} />
      <div className="grid grid-cols-1 gap-4 px-4 py-5 lg:grid-cols-2 [&>div:first-child]:lg:col-span-2 [&>form]:lg:col-span-2">
        <div className="relative isolate flex min-h-[300px] md:min-h-[420px] flex-col justify-between overflow-hidden rounded-card bg-gradient-to-br from-accent to-media-dark p-4 text-on-color">
          {!party && <><Image src={event.coverImage} alt="" fill sizes="(min-width: 1280px) 1100px, (min-width: 768px) 75vw, 100vw" className="-z-10 object-cover" /><div className="absolute inset-0 -z-10 bg-media-dark opacity-65" /></>}
          <div className="flex flex-wrap items-center justify-between gap-2"><HivePill variant="ink">{event.attendees} watching</HivePill><span className="text-xs">{event.attendees} RSVP’d</span></div>
          <div><p className="text-lg font-bold">{event.artiste}</p><p className="text-sm">{party ? 'Listening party' : 'On stage'}</p>{party && <HiveButton type="button" variant="icon" className="mt-2 bg-surface" aria-label={playing ? 'Pause preview' : 'Play preview'} onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</HiveButton>}</div>
          <ul className="space-y-1" aria-live="polite">{messages.slice(-6).map(message => <li key={message.id} className="w-fit rounded-xl bg-media-dark px-3 py-1.5 text-sm"><strong>{message.name}</strong> {message.body}</li>)}</ul>
        </div>
        {!party && <form className="flex gap-2" onSubmit={event => { event.preventDefault(); const body = draft.trim(); if (!body) return; setMessages(current => [...current, { id: crypto.randomUUID(), name: 'You', body }]); setDraft('') }}>
          <input aria-label="Live chat message" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Say something…" className="h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-4" />
          <HiveButton type="submit" variant="icon" aria-label="Send message" disabled={!draft.trim()}><Send /></HiveButton>
        </form>}
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Send a gift</h2><HivePill variant="honey">{state.coins} coins</HivePill><HiveButton type="button" variant="honey" className="!h-10 !px-[14px] !text-sm !shadow-[0_3px_0_#B87A10]" onClick={() => openModal('topup')}>Top up</HiveButton></div>
        <div className="grid grid-cols-2 gap-2">{gifts.map(({ name, price, icon: Icon }) => <HiveButton key={name} type="button" variant="ghost" className="h-auto flex-col rounded-card border-line bg-surface p-3" onClick={() => { if (price > state.coins) { setNotice('You need more coins for that gift.'); openModal('topup'); return }; sendLiveGift(name, price); setSent(sent + price); setNotice(name + ' sent in this preview.') }}><Icon size={28} /><span>{name}</span><span className="text-xs text-muted">{price.toLocaleString('en-NG')} coins</span></HiveButton>)}</div>
        {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
        <HiveCard><h2 className="font-semibold">Top gifters tonight</h2><ol className="mt-2 list-inside list-decimal space-y-1 text-sm"><li>Kemi · 2,000 coins</li><li>Tobi · 500 coins</li>{sent > 0 && <li>You · {sent} coins</li>}</ol></HiveCard>
        <HiveCard className="space-y-2"><h2 className="font-semibold">Live poll</h2><p className="text-sm text-muted">What should play next?</p><div role="group" aria-label="Poll options" className="flex flex-wrap gap-2">{['New release', 'Fan favourite'].map(option => <HiveChip key={option} active={vote === option} onClick={() => setVote(option)}>{option}</HiveChip>)}</div></HiveCard>
      </div>
    </>
  )
}
