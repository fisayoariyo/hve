'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Coins, Pin, Radio, Users, Video, VolumeX } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { Switch } from '@/components/ui/switch'
import { usePrototype } from '@/lib/prototype-state'

type Stage = 'setup' | 'live' | 'ended'

const INITIAL_CHAT = [
  { name: 'Kay', message: 'That bass is hitting!' },
  { name: 'Bisi', message: 'Can you show the drum chain?' },
  { name: 'Femi', message: 'This is exactly what I needed.' },
]

const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

export default function LiveStudioPage() {
  const { state, showToast, openModal } = usePrototype()
  const [stage, setStage] = useState<Stage>('setup')
  const [title, setTitle] = useState('Beat Breakdown Live')
  const [access, setAccess] = useState('Inner Circle + ticket holders')
  const [gifting, setGifting] = useState(true)
  const [saveReplay, setSaveReplay] = useState(true)
  const [notifyMembers, setNotifyMembers] = useState(true)
  const [pollActive, setPollActive] = useState(false)
  const [pinnedMessage, setPinnedMessage] = useState<string | null>(null)
  const [mutedNames, setMutedNames] = useState<string[]>([])
  const [seconds, setSeconds] = useState(0)
  const giftTotal = 42500

  useEffect(() => {
    if (stage !== 'live') return
    const timer = window.setInterval(() => setSeconds(value => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [stage])

  const startLive = () => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Live hosting is unavailable.')
    setSeconds(0)
    setStage('live')
    showToast(notifyMembers ? 'You are live. Members have been notified.' : 'You are live in your demo studio.')
  }

  const endLive = () => {
    setStage('ended')
    showToast(saveReplay ? 'Live ended. Replay saved to your community.' : 'Live ended.')
  }

  const reset = () => {
    setStage('setup')
    setPollActive(false)
    setPinnedMessage(null)
  }

  const viewers = stage === 'ended' ? 642 : 642 + Math.floor(seconds / 17)

  if (stage === 'ended') {
    return <div className="space-y-4 py-6">
      <h1 className="text-2xl font-bold">Live ended</h1>
      <HiveCard className="flex flex-col items-center gap-2 p-6 text-center">
        <Radio size={36} className="text-honey" />
        <b className="text-lg">Great show</b>
        <p className="text-sm text-muted">{saveReplay ? 'Replay saved to your community' : 'Replay was not saved'}</p>
      </HiveCard>
      <div className="grid grid-cols-2 gap-3">
        {[
          ['Gifts', `₦${giftTotal.toLocaleString('en-NG')}`],
          ['Peak viewers', viewers.toLocaleString('en-NG')],
          ['Length', formatTime(seconds)],
          ['New members', '7'],
        ].map(([label, value]) => <HiveCard key={label} className="space-y-1 p-4"><span className="text-xs text-muted">{label}</span><b className="block text-xl">{value}</b></HiveCard>)}
      </div>
      <HiveButton className="w-full" onClick={reset}>Back to studio</HiveButton>
    </div>
  }

  if (stage === 'setup') {
    return <div className="space-y-4 py-6">
      <header><h1 className="text-2xl font-bold">Live host studio</h1><p className="text-sm text-muted">Check your light and sound before going live</p></header>
      <div className="flex min-h-56 flex-col items-center justify-between rounded-[24px] bg-[radial-gradient(circle_at_50%_40%,#2A2A2A,#111_70%)] p-4 text-white">
        <span className="self-start rounded-full bg-white/15 px-3 py-1 text-xs font-bold">Camera preview</span>
        <div className="grid size-24 place-items-center rounded-full bg-[#FDE7B8] text-3xl font-bold text-[#5A3A22]">A</div>
        <span className="text-xs text-white/70">Preview is ready · camera and microphone are on</span>
      </div>
      <label className="block text-sm font-semibold">Title<input id="live-title" value={title} onChange={event => setTitle(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm" /></label>
      <label className="block text-sm font-semibold">Who can watch<select value={access} onChange={event => setAccess(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"><option>Inner Circle + ticket holders</option><option>All members</option></select></label>
      <HiveCard className="divide-y divide-line p-0">
        {[
          ['Gifting on', gifting, setGifting],
          ['Save replay', saveReplay, setSaveReplay],
          ['Notify 1,284 members', notifyMembers, setNotifyMembers],
        ].map(([label, checked, onChange]) => <div key={label as string} className="flex min-h-[54px] items-center gap-3 px-4">
          <span className="flex-1 text-sm">{label as string}</span>
          <Switch checked={checked as boolean} onCheckedChange={onChange as (value: boolean) => void} aria-label={label as string} />
        </div>)}
      </HiveCard>
      <HiveButton onClick={startLive} className="w-full bg-destructive shadow-[0_3px_0_#9e2328] hover:bg-destructive"> <Video size={17} className="mr-2" /> Go live</HiveButton>
      <Link href="/dashboard/events" className="block text-center text-sm font-bold text-accent-deep">Manage upcoming events</Link>
    </div>
  }

  return <div className="space-y-4 py-6">
    <header className="flex items-center gap-3">
      <span className="rounded-full bg-destructive/10 px-3 py-1 text-xs font-extrabold text-destructive">LIVE {formatTime(seconds)}</span>
      <span className="flex-1" />
      <span className="flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white"><Users size={14} />{viewers}</span>
    </header>
    <p className="text-sm font-bold">{title}</p>
    <HiveCard className="flex items-center gap-3 bg-ink p-4 text-white">
      <span className="flex-1"><span className="block text-xs text-white/70">Gifts tonight</span><b className="text-2xl">₦{giftTotal.toLocaleString('en-NG')}</b></span>
      <Coins size={28} className="text-honey" />
    </HiveCard>
    {pinnedMessage && <HiveCard className="border-primary/30 bg-soft p-3"><span className="block text-xs text-muted">Pinned</span><b>{pinnedMessage}</b></HiveCard>}
    {pollActive && <HiveCard className="space-y-2 p-4"><span className="rounded-full bg-soft px-3 py-1 text-xs font-bold">Live poll</span><b className="block">Next sample to flip?</b><p className="text-sm text-muted">Fela horns 48% · Highlife guitar 33% · Talking drum 19%</p></HiveCard>}
    <HiveCard className="p-4"><h2 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">Gifts</h2><div className="space-y-2 text-sm"><div className="flex justify-between"><span>Kay sent a Crown</span><b>₦5,000</b></div><div className="flex justify-between"><span>Bisi sent a Rose</span><b>₦500</b></div><div className="flex justify-between"><span>Femi sent a Rocket</span><b>₦2,000</b></div></div></HiveCard>
    <HiveCard className="p-4"><h2 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">Chat</h2><div className="space-y-2">{INITIAL_CHAT.map(item => <div key={item.name} className="flex items-center gap-2 text-sm"><span className="flex-1"><b>{item.name}</b> {item.message}</span><button type="button" onClick={() => { setPinnedMessage(`${item.name}: ${item.message}`); showToast('Message pinned.') }} aria-label={`Pin ${item.name}'s message`} className="rounded-full p-2 text-muted"><Pin size={15} /></button><button type="button" onClick={() => { setMutedNames(current => current.includes(item.name) ? current : [...current, item.name]); showToast(`${item.name} muted.`) }} aria-label={`Mute ${item.name}`} className="rounded-full p-2 text-muted"><VolumeX size={15} /></button></div>)}</div>{mutedNames.length > 0 && <p className="mt-2 text-xs text-muted">Muted: {mutedNames.join(', ')}</p>}</HiveCard>
    <div className="flex gap-2"><HiveButton variant="ghost" className="flex-1" onClick={() => setPollActive(value => !value)}>{pollActive ? 'Poll running' : 'Start poll'}</HiveButton><HiveButton className="flex-1 bg-destructive shadow-[0_3px_0_#9e2328] hover:bg-destructive" onClick={endLive}>End live</HiveButton></div>
  </div>
}
