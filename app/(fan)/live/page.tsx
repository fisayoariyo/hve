'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { LiveStreamRoom, type LiveStreamDetails } from '@/components/hive/LiveStreamRoom'
import { HexAvatar } from '@/components/hive/PrototypeSVGs'
import { usePrototype } from '@/lib/prototype-state'
import { useSession } from 'next-auth/react'
import { useDemoSession } from '@/lib/demo-session'

const liveEvents: (LiveStreamDetails & { id: string; from: string; to: string })[] = [
  { id: 'funmi', title: 'Friday roast night', host: 'Funmi Laughs', viewers: '1.1k', skin: '#F2B68A', bg: '#FFD7C7', from: '#D93F44', to: '#7A1F2B', pollQuestion: 'Which skit should Funmi do next?', pollOptions: ['Danfo driver', 'Naija mums', 'Office chat'] },
  { id: 'kilo', title: 'Afrohouse set from the studio', host: 'DJ Kilo', viewers: '642', skin: '#6B3F28', bg: '#A7D5CA', from: '#14203A', to: '#3A7DF6', pollQuestion: 'What should DJ Kilo play next?', pollOptions: ['Afrobeats', 'Deep house', 'Amapiano'] },
  { id: 'halo', title: 'Beat Breakdown Live', host: 'Ayo Halo', viewers: '642', skin: '#C68642', bg: '#F4C8D8', from: '#5A3A22', to: '#3A7DF6', pollQuestion: 'Which sample should Ayo flip next on stream?', pollOptions: ['Fela Horns', 'Highlife Guitar', 'Talking Drum'] },
]

function LivePageContent() {
  const [isWatchingLive, setIsWatchingLive] = useState(false)
  const { state, showToast, openModal } = usePrototype()
  const { status } = useSession()
  const demo = useDemoSession()
  const selectedStream = useSearchParams().get('stream')
  const selectedEvent = liveEvents.find(event => event.id === selectedStream) || liveEvents[0]
  const [selectedLiveEvent, setSelectedLiveEvent] = useState<LiveStreamDetails>(liveEvents[0])

  if (state.x.guest || (status === 'unauthenticated' && !demo.active)) {
    return (
      <div className="px-4 py-5 md:mx-auto md:max-w-[820px]">
        <div className="flex items-center gap-3">
          <Link href="/welcome" aria-label="Back" className="grid size-11 place-items-center rounded-full border border-line bg-surface"><ArrowLeft size={20}/></Link>
          <div><b className="block text-[15px]">{selectedEvent.host}</b><span className="text-[13px] text-muted">Live · {selectedEvent.viewers} watching</span></div>
        </div>
        <div className="relative mt-5 flex h-[300px] flex-col justify-end overflow-hidden rounded-[24px] p-4 text-white" style={{ background: `linear-gradient(to bottom right, ${selectedEvent.from}, ${selectedEvent.to})` }}>
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-red px-3 py-1.5 text-[12px] font-bold"><span className="size-2 rounded-full bg-white"/>LIVE</span>
          <HexAvatar size={38} skin={selectedEvent.skin} bg={selectedEvent.bg} className="absolute right-4 top-4" />
          <div className="mb-4 space-y-2">
            <div className="mb-3 h-1.5 w-1/2 overflow-hidden rounded-full bg-[#0F285D]/80">
              <div className="h-full w-[68%] rounded-full bg-[#14203A]/90" />
            </div>
            {[
              'Bisi play it again!',
              'Tolu Lagos is in the building',
              'Femi what plugin is that?',
              'Ada vibes only',
            ].map(message => <div key={message} className="rounded-full bg-[#3864C4]/90 px-3 py-2 text-[13px]">{message}</div>)}
          </div>
        </div>
        <div className="mt-4 rounded-[24px] border border-line bg-surface px-4 py-4 text-[13px] leading-5 text-muted">
          You&apos;re watching as a visitor. Sign up to chat, send gifts and get notified when {selectedEvent.host} goes live.
        </div>
        <div className="mt-4 grid grid-cols-[1fr_92px] gap-3">
          <button type="button" onClick={() => openModal('account', 'chat in lives')} className="flex h-[54px] items-center justify-center rounded-full bg-accent text-[15px] font-bold text-white shadow-[0_4px_0_var(--accent-deep)]">Sign up to chat</button>
          <button type="button" onClick={() => openModal('account', 'send gifts')} className="flex h-[54px] items-center justify-center rounded-full bg-honey text-[15px] font-bold text-on-honey shadow-[0_4px_0_var(--honey-shadow)]">◉ Gift</button>
        </div>
      </div>
    )
  }

  if (isWatchingLive) {
    return (
      <div className="px-4 py-5">
        <button
          onClick={() => setIsWatchingLive(false)}
          className="mb-4 text-xs font-bold text-accent-deep hover:underline flex items-center gap-1"
        >
          ← Back to Live Events
        </button>
        <LiveStreamRoom event={selectedLiveEvent} />
      </div>
    )
  }

  return (
    <div className="space-y-5 px-4 py-5">
      <div>
        <h1 className="text-[20px] font-extrabold tracking-tight">Live now</h1>
        <p className="mt-0.5 text-sm text-muted">From your communities</p>
      </div>

      <div className="space-y-3">
        {liveEvents.map(event => (
          <button
            key={event.id}
            type="button"
            onClick={() => { setSelectedLiveEvent(event); setIsWatchingLive(true) }}
            className="flex min-h-[92px] w-full items-center gap-3 rounded-[24px] border border-line bg-surface px-4 text-left shadow-sm"
          >
            <span className="rounded-[22px] bg-red p-[3px]">
              <HexAvatar size={56} skin={event.skin} bg={event.bg} />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block text-[15px] leading-5 text-ink">{event.title}</b>
              <span className="mt-1 block text-[13px] text-muted">{event.host} · {event.viewers} watching</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#FCE0E1] px-3 py-1.5 text-[11px] font-extrabold text-[#9E2328]">
              <span className="size-2 rounded-full bg-red" />
              LIVE
            </span>
          </button>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-muted">COMING UP</h2>
        <div className="rounded-[24px] border border-line bg-surface px-4">
          {[
            { title: 'Listening party: Lagos Light', detail: 'Halo House · Sat 8pm' },
            { title: 'Live workout: legs and core', detail: 'Coach Remi · Tue 6am' },
          ].map((event, index) => (
            <div key={event.title} className={`flex min-h-[86px] items-center gap-3 ${index ? 'border-t border-line' : ''}`}>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-extrabold leading-5">{event.title}</p>
                <p className="mt-1 text-[13px] text-muted">{event.detail}</p>
              </div>
              <button type="button" onClick={() => showToast('Reminder set')} className="shrink-0 rounded-full border border-ink px-4 py-2.5 text-[15px] font-semibold shadow-[0_3px_0_var(--ink)]">
                Remind me
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default function LivePage() {
  return <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true"/>}><LivePageContent /></Suspense>
}
