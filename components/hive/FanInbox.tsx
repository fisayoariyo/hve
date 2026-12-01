'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, Lock, MessageCircle, PenLine, Search, Send } from 'lucide-react'
import { usePrototype } from '@/lib/prototype-state'
import { HexAvatar } from './PrototypeSVGs'

type Thread = {
  id: string
  kind: 'updates' | 'group' | 'paid' | 'dm'
  name: string
  subtitle: string
  preview: string
  when: string
  unread: number
  skin: string
  background: string
  locked?: boolean
}

type SavedMessage = { id: string; threadId: string; text: string }

const THREADS: Thread[] = [
  { id: 'updates', kind: 'updates', name: 'Ayo Halo · Updates', subtitle: 'Only Ayo posts here', preview: 'Ayo: New loop pack is out for Inner Circle.', when: '2h', unread: 1, skin: '#5A3A22', background: '#FDE7B8' },
  { id: 'inner', kind: 'group', name: 'Halo House · Inner Circle chat', subtitle: '412 members', preview: 'Inner Circle only', when: '5m', unread: 12, skin: '#5A3A22', background: '#FDE7B8', locked: true },
  { id: 'funmi', kind: 'group', name: 'Funmi Laughs · Fan Club chat', subtitle: '3,920 members', preview: 'Tolu: Friday roast was too funny.', when: '1h', unread: 3, skin: '#E0AC69', background: '#F9D3E4' },
  { id: 'ayo', kind: 'paid', name: 'Ayo Halo', subtitle: 'Paid DM · 300 coins', preview: 'You: How did you layer that snare?', when: 'Yesterday', unread: 0, skin: '#5A3A22', background: '#FDE7B8' },
  { id: 'kay', kind: 'dm', name: 'Kay', subtitle: 'Halo House member', preview: 'Kay: Let’s gift a crown together.', when: '20m', unread: 2, skin: '#8D5524', background: '#E3D7F7' },
  { id: 'bisi', kind: 'dm', name: 'Bisi', subtitle: 'Coach Remi member', preview: 'Bisi: See you at the next live!', when: 'Mon', unread: 0, skin: '#5A3A22', background: '#F9D3E4' },
]

const STARTER_MESSAGES: Record<string, { sender: string; text: string }[]> = {
  updates: [{ sender: 'Ayo Halo', text: 'New loop pack is out for Inner Circle. Check the latest drop!' }],
  funmi: [{ sender: 'Tolu', text: 'Friday roast was too funny.' }, { sender: 'Funmi Laughs', text: 'Thank you for joining, everyone!' }],
  ayo: [{ sender: 'You', text: 'How did you layer that snare?' }, { sender: 'Ayo Halo', text: 'Exactly. Then try it on your own loop.' }],
  kay: [{ sender: 'Kay', text: 'You going to the listening party?' }, { sender: 'You', text: 'Yes! Got my ticket.' }, { sender: 'Kay', text: 'Let’s gift a crown together.' }],
  bisi: [{ sender: 'Bisi', text: 'See you at the next live!' }],
}

export function FanInbox() {
  const { state, showToast, openModal } = usePrototype()
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [savedMessages, setSavedMessages] = useState<SavedMessage[]>([])
  const [showExamples, setShowExamples] = useState(!state.x.empty)
  const [reactions, setReactions] = useState<string[]>([])
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.fan-messages.v1') || '[]')
      if (Array.isArray(saved)) {
        const valid = saved.filter((message): message is SavedMessage =>
          typeof message?.id === 'string' && typeof message?.threadId === 'string' && typeof message?.text === 'string'
        )
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSavedMessages(valid)
      }
    } catch {
      // Keep the inbox available and report the persistence issue in the UI.
      setLoadError(true)
    }
  }, [])

  const thread = THREADS.find(item => item.id === selectedId)
  const visibleThreads = THREADS.filter(item => !query || `${item.name} ${item.subtitle}`.toLowerCase().includes(query.toLowerCase()))
  const threadMessages = thread ? [...(STARTER_MESSAGES[thread.id] || []), ...savedMessages.filter(message => message.threadId === thread.id).map(message => ({ sender: 'You', text: message.text }))] : []

  const send = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!thread) return
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Message was not sent.')
    if (!draft.trim()) return showToast('Write a message first.')
    const next = [...savedMessages, { id: crypto.randomUUID(), threadId: thread.id, text: draft.trim() }]
    setSavedMessages(next)
    setDraft('')
    try {
      localStorage.setItem('nectrr-hive.fan-messages.v1', JSON.stringify(next))
    } catch {
      showToast('Message sent for this session, but could not be saved.')
      return
    }
    showToast(thread.kind === 'paid' ? 'Message sent. 300 coins will be held until Ayo replies.' : 'Message sent.')
  }

  if (thread) {
    return <section className="flex min-h-[calc(100dvh-220px)] flex-col gap-4">
      <header className="flex min-h-14 items-center gap-3">
        <button type="button" onClick={() => setSelectedId(null)} aria-label="Back to messages" className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface"><ArrowLeft size={20} /></button>
        <HexAvatar size={42} skin={thread.skin} bg={thread.background} />
        <div className="min-w-0 flex-1"><h2 className="truncate font-bold">{thread.name}</h2><p className="truncate text-xs text-muted">{thread.subtitle}</p></div>
      </header>
      {thread.locked ? <div className="my-auto flex min-h-56 flex-col items-center justify-center gap-3 rounded-[24px] border border-line bg-surface p-6 text-center">
        <Lock size={26} className="text-primary" />
        <b>This chat is for Inner Circle</b>
        <p className="text-sm text-muted">Upgrade your Halo House membership to join the conversation.</p>
        <Link href="/halo-house/join" className="rounded-full bg-accent px-5 py-3 text-sm font-bold text-white">Upgrade to unlock</Link>
      </div> : <>
        {thread.kind === 'paid' && <div className="flex gap-3 rounded-2xl border border-honey bg-honey-soft p-3 text-sm">
          <span className="font-bold text-[#6B4708]">300 coins per message</span>
          <span className="text-[#6B4708]">Ayo replies within 3 days or you&apos;re refunded.</span>
        </div>}
        <div className="flex flex-1 flex-col justify-end gap-3">
          {threadMessages.map((message, index) => <div key={`${thread.id}-${index}`} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${message.sender === 'You' ? 'ml-auto bg-accent text-white' : 'bg-surface'}`}>
            {thread.kind === 'group' && <b className="mb-1 block text-xs text-accent-deep">{message.sender}</b>}
            {message.text}
          </div>)}
        </div>
        {thread.kind === 'updates' ? <div className="rounded-2xl border border-line bg-surface p-3">
          <p className="mb-2 text-xs text-muted">Only Ayo can post here. React to show love.</p>
          <div className="flex gap-2">{['Love', 'Fire', 'Hype'].map(reaction => <button key={reaction} type="button" aria-pressed={reactions.includes(reaction)} onClick={() => setReactions(current => current.includes(reaction) ? current.filter(item => item !== reaction) : [...current, reaction])} className="rounded-full bg-soft px-3 py-2 text-xs font-bold">{reaction}</button>)}</div>
        </div> : <form onSubmit={send} className="flex gap-2">
          <input value={draft} onChange={event => setDraft(event.target.value)} aria-label="Message" placeholder={thread.kind === 'paid' ? 'Ask Ayo (300 coins)' : 'Message'} className="h-12 min-w-0 flex-1 rounded-full border border-line bg-surface px-4 text-sm outline-none focus:border-accent" />
          <button type="submit" aria-label="Send message" className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-white"><Send size={18} /></button>
        </form>}
      </>}
    </section>
  }

  return <section className="space-y-4">
    {loadError && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">Saved messages could not be loaded.</p>}
    <header className="flex min-h-14 items-center gap-2">
      <h2 className="flex-1 text-[21px] font-extrabold">Messages</h2>
      <button type="button" onClick={() => showToast('Start a chat with a member or creator')} aria-label="New message" className="grid size-10 place-items-center"><PenLine size={20} /></button>
    </header>
    <label className="flex h-12 items-center gap-2 rounded-full border border-line bg-surface px-4">
      <Search size={18} className="text-muted" />
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search chats" aria-label="Search messages" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
    </label>
    {!showExamples ? <div className="rounded-[24px] border border-line bg-surface p-5 text-center">
      <MessageCircle size={28} className="mx-auto text-muted" />
      <p className="mt-2 font-bold">No messages yet</p>
      <button type="button" onClick={() => setShowExamples(true)} className="mt-3 text-sm font-bold text-accent-deep">Show example data</button>
    </div> : <>
      {visibleThreads.length ? ['Creator updates', 'Community chats', 'Direct messages'].map(group => {
        const grouped = visibleThreads.filter(item => group === 'Creator updates' ? item.kind === 'updates' : group === 'Community chats' ? item.kind === 'group' : item.kind === 'dm' || item.kind === 'paid')
        if (!grouped.length) return null
        return <section key={group} className="space-y-2">
          <h3 className="text-[13px] font-extrabold uppercase tracking-wide text-muted">{group}</h3>
          <div className="rounded-[24px] border border-line bg-surface px-4">
            {grouped.map(item => <button key={item.id} type="button" onClick={() => setSelectedId(item.id)} className="flex min-h-[72px] w-full items-center gap-3 border-b border-line text-left last:border-0">
              <HexAvatar size={44} skin={item.skin} bg={item.background} />
              <span className="min-w-0 flex-1"><b className="block truncate text-sm">{item.name}</b><span className="block truncate text-xs text-muted">{item.locked ? 'Inner Circle only' : item.preview}</span></span>
              <span className="flex shrink-0 flex-col items-end gap-1"><span className="text-[11px] text-muted">{item.when}</span>{item.unread > 0 && !item.locked && <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-white">{item.unread}</span>}</span>
            </button>)}
          </div>
        </section>
      }) : <p className="rounded-2xl bg-surface p-5 text-center text-sm text-muted">No chats match that name.</p>}
    </>}
  </section>
}
