'use client'

import React, { useState, useEffect } from 'react'
import { usePrototype } from '@/lib/prototype-state'
import { ProtoIcon, HexAvatar } from './PrototypeSVGs'

const GIFTS = [
  { name: 'Heart', cost: 100, icon: 'heart', color: '#D93F44' },
  { name: 'Rose', cost: 500, icon: 'rose', color: '#E0457B' },
  { name: 'Star', cost: 2000, icon: 'star', color: '#F5A524' },
  { name: 'Crown', cost: 10000, icon: 'crown', color: '#FFD700' },
]

export type LiveStreamDetails = {
  title: string
  host: string
  viewers: string
  skin: string
  bg: string
  pollQuestion: string
  pollOptions: string[]
}

const defaultStream: LiveStreamDetails = {
  title: 'Beat Breakdown Live',
  host: 'Ayo Halo',
  viewers: '642',
  skin: '#5A3A22',
  bg: '#FDE7B8',
  pollQuestion: 'Which sample should Ayo flip next on stream?',
  pollOptions: ['Fela Horns', 'Highlife Guitar', 'Talking Drum'],
}

export function LiveStreamRoom({ event = defaultStream }: { event?: LiveStreamDetails } = {}) {
  const { state, sendLiveGift, openModal, setScreen } = usePrototype()
  const [chatInput, setChatInput] = useState('')
  const [pollVoted, setPollVoted] = useState<string | null>(null)

  // Simulation of incoming live chat messages
  useEffect(() => {
    const sampleNames = ['Kay', 'Bisi', 'Tolu', 'Femi', 'Ada', 'Musa', 'Zara', 'Dayo']
    const sampleChats = [
      'This beat is crazy!',
      'Play that snare again!! 🔥',
      'Lagos studio session on repeat',
      'Who is sending the crown?',
      'Layering the clap changed everything',
      'Love the Amapiano baseline here',
      'Greetings from Surulere!',
    ]

    const interval = setInterval(() => {
      const randomUser = sampleNames[Math.floor(Math.random() * sampleNames.length)]
      const randomMsg = sampleChats[Math.floor(Math.random() * sampleChats.length)]
      state.liveChatMessages.push({ user: randomUser, text: randomMsg })
    }, 3200)

    return () => clearInterval(interval)
  }, [state])

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim()) return
    state.liveChatMessages.push({ user: 'You', text: chatInput.trim() })
    setChatInput('')
  }

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setScreen('home')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface border border-line text-muted hover:text-ink"
            aria-label="Back to home"
          >
            <ProtoIcon name="back" size={18} />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-ink leading-tight">{event.title}</h2>
            <p className="text-xs text-muted">{event.host} · Inner Circle Studio</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-red/10 px-3 py-1 text-xs font-extrabold text-red">
          <span className="h-2 w-2 rounded-full bg-red animate-pulse" />
          LIVE · {event.viewers || state.liveViewers}
        </span>
      </div>

      {/* Main Stream Stage Container */}
      <div className="relative flex h-[340px] flex-col justify-between overflow-hidden rounded-3xl bg-radial-gradient from-[#2A4D8F] via-[#14203A] to-[#0A0D18] p-4 text-white shadow-xl border border-line">
        {/* Stream Badges */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HexAvatar size={34} skin={event.skin} bg={event.bg} />
            <span className="text-xs font-bold drop-shadow">{event.host} is streaming</span>
          </div>
          <span className="rounded-full bg-black/40 px-3 py-1 text-[11px] font-bold backdrop-blur-sm">
            Target: 50k Coins
          </span>
        </div>

        {/* Floating Rising Gift FX */}
        {state.floatingGifts.map(gift => (
          <div
            key={gift.id}
            className="absolute left-1/2 bottom-20 -translate-x-1/2 flex items-center gap-2 rounded-full bg-honey text-ink px-4 py-2 font-extrabold text-xs shadow-2xl animate-in slide-in-from-bottom duration-500"
          >
            <ProtoIcon name="star" size={16} color="#111" />
            <span>{gift.sender} sent a {gift.type}!</span>
          </div>
        ))}

        {/* Live Chat Overlay */}
        <div className="flex flex-col gap-1.5 max-h-[140px] overflow-hidden justify-end">
          {state.liveChatMessages.slice(-5).map((msg, idx) => (
            <div
              key={idx}
              className="w-fit max-w-[85%] rounded-xl bg-black/50 px-3 py-1.5 text-xs backdrop-blur-sm shadow-sm"
            >
              <span className="font-extrabold text-honey mr-1.5">{msg.user}:</span>
              <span>{msg.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Send Gift Bar */}
      <div className="rounded-2xl bg-surface p-4 border border-line space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-muted">Send Gift to Host</span>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-bold text-honey">
              <ProtoIcon name="coin" size={14} color="#F5A524" />
              {state.coins.toLocaleString()} coins
            </span>
            <button
              onClick={() => openModal('topup')}
              className="rounded-full bg-honey/15 px-2.5 py-0.5 text-xs font-extrabold text-honey hover:bg-honey/25"
            >
              + Top up
            </button>
          </div>
        </div>

        {/* Gift Buttons */}
        <div className="grid grid-cols-4 gap-2">
          {GIFTS.map(g => (
            <button
              key={g.name}
              onClick={() => sendLiveGift(g.name, g.cost)}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-page p-2.5 hover:border-accent hover:bg-soft transition-all"
            >
              <ProtoIcon name={g.icon} size={22} color={g.color} />
              <span className="text-xs font-bold leading-tight">{g.name}</span>
              <span className="text-[10px] text-muted font-mono">{g.cost}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Poll Widget */}
      <div className="rounded-2xl bg-surface p-4 border border-line space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-accent flex items-center gap-1">
            <ProtoIcon name="poll" size={14} color="#3A7DF6" />
            Live Stream Poll
          </span>
          <span className="text-[10px] text-muted">Host Question</span>
        </div>
        <p className="text-sm font-bold">{event.pollQuestion}</p>
        <div className="grid grid-cols-3 gap-2">
          {event.pollOptions.map(opt => (
            <button
              key={opt}
              onClick={() => setPollVoted(opt)}
              className={`py-2 px-1 text-xs font-bold rounded-xl border transition-all ${
                pollVoted === opt
                  ? 'border-accent bg-accent text-white shadow-sm'
                  : 'border-line bg-page text-ink hover:bg-surface'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat input form */}
      <form onSubmit={handleSendChat} className="flex gap-2">
        <input
          type="text"
          placeholder="Say something to the studio…"
          value={chatInput}
          onChange={e => setChatInput(e.target.value)}
          className="flex-1 h-12 px-4 rounded-full border border-line bg-surface text-sm font-semibold focus:outline-accent"
        />
        <button
          type="submit"
          className="h-12 w-12 rounded-full bg-accent text-white flex items-center justify-center shrink-0 shadow-md hover:bg-accent-deep transition-all"
        >
          <ProtoIcon name="send" size={18} color="#fff" />
        </button>
      </form>
    </div>
  )
}
