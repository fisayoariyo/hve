'use client'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveButton } from '@/components/hive/HiveButton'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bot, Send, Sparkles, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { usePrototype } from '@/lib/prototype-state'
import { useSession } from 'next-auth/react'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const SUGGESTIONS = [
  'Write a post', 'Price something', 'Grow members', 'Plan my week', 'Reply to a fan', 'Plan a masterclass',
]

const PREVIEW_REPLIES: Record<string, string> = {
  'Write a post': 'Post idea: Take fans behind the scenes of your next release. Ask which sound they want to hear first, then add a clear link to join your community.',
  'Price something': 'Start with production costs, your audience size and the value fans receive. Test a member price below the public price, then review conversions.',
  'Grow members': 'Share a weekly reason to join, invite fans after live sessions, and offer a small exclusive drop for new members.',
  'Plan my week': 'Monday: draft a post. Tuesday: reply to fans. Wednesday: share a poll. Thursday: prepare a drop. Friday: host a live session.',
  'Reply to a fan': 'Thanks for listening and being part of the Hive! I appreciate your support. What would you like to hear next?',
  'Plan a masterclass': 'Define one clear outcome, split it into short lessons, add a practical exercise and a final certificate or downloadable resource.',
}

export default function JennyAIPage() {
  const { state, openModal, showToast } = usePrototype()
  const router = useRouter()
  const { status } = useSession()
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', content: 'Hey! I\'m Jenny, your AI assistant. I can help with community management, release announcements, marketing copy, and fan engagement ideas. What can I help with?' }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [ideasOpen, setIdeasOpen] = useState(false)
  const [preferences, setPreferences] = useState({ sales: true, members: true, posts: true, voice: 'Warm and hype', weeklyTips: true })
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.jenny-messages.v1') || 'null')
      if (Array.isArray(saved) && saved.length) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMessages(saved)
      }
    } catch { /* Keep the greeting. */ }
  }, [])
  useEffect(() => {
    try { localStorage.setItem('nectrr-hive.jenny-messages.v1', JSON.stringify(messages)) } catch { /* Conversation remains in memory. */ }
  }, [messages])

  useEffect(() => {
    scrollRef?.current?.scrollTo({ top: scrollRef?.current?.scrollHeight ?? 0, behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text: string) => {
    if (!text?.trim()) return
    if (state.x.guest) return openModal('account')
    const userMsg: Message = { role: 'user', content: text }
    setMessages((prev: Message[]) => [...(prev ?? []), userMsg])
    setInput('')
    setLoading(true)

    if (state.x.offline || status !== 'authenticated') {
      const answer = state.x.offline ? 'Jenny is offline. Your message is saved in this demo; try again when online.' : PREVIEW_REPLIES[text] || 'Try setting a clear goal, choosing your audience and drafting a short first version. Tell me more about your creator project for a focused plan.'
      setMessages(previous => [...previous, { role: 'assistant', content: answer }]); setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/jenny', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...(messages ?? []), userMsg] }),
      })
      if (!res.ok) throw new Error('Failed to get response')

      const reader = res?.body?.getReader()
      const decoder = new TextDecoder()
      setMessages((prev: Message[]) => [...(prev ?? []), { role: 'assistant', content: '' }])

      while (reader) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') break
            try {
              const parsed = JSON.parse(data)
              const content = parsed?.choices?.[0]?.delta?.content ?? ''
              setMessages((prev: Message[]) => {
                const updated = [...(prev ?? [])]
                if (updated?.length > 0) {
                  updated[updated.length - 1] = { role: 'assistant', content: updated[updated.length - 1].content + content }
                }
                return updated
              })
            } catch {}
          }
        }
      }
    } catch {
      setMessages((prev: Message[]) => [...(prev ?? []), { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="py-6 flex flex-col h-[calc(100vh-100px)]">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center"><Bot className="w-5 h-5 text-primary" /></div>
        <div className="flex-1"><h1 className="font-display text-xl font-bold">Jenny AI</h1><p className="text-xs text-muted">Your AI-powered community assistant</p></div>
        <HiveButton variant="icon" aria-label="Jenny AI settings" onClick={() => setSettingsOpen(true)}><Sparkles size={16} /></HiveButton>
      </div>

      <HiveCard className="mb-4 space-y-2 border-0 bg-media-dark p-4 text-on-color">
        <div className="flex items-center gap-2"><Bot size={20} /><h2 className="text-lg font-bold">Hi Ayo, I&apos;m Jenny</h2></div>
        <p className="text-sm opacity-85">Your coach for Halo House. I can help with sales, members, posts and fan engagement.</p>
        <p className="text-xs opacity-70">I can get things wrong, so check numbers before sharing them.</p>
        <HiveButton variant="honey" className="mt-1 w-full" onClick={() => inputRef.current?.focus()}>Ask Jenny anything</HiveButton>
      </HiveCard>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {(messages ?? []).map((m: Message, i: number) => (
          <div key={i} className={`flex gap-3 ${m?.role === 'user' ? 'justify-end' : ''}`}>
            {m?.role === 'assistant' && <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5"><Bot size={14} className="text-primary" /></div>}
            <div className={`max-w-[80%] rounded-xl p-3 text-sm ${m?.role === 'user' ? 'bg-primary/20' : 'bg-card border border-line'}`}>
              <p className="whitespace-pre-wrap">{m?.content ?? ''}</p>
            </div>
            {m?.role === 'user' && <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center flex-shrink-0 mt-0.5"><User size={14} /></div>}
          </div>
        ))}
        {loading && <div className="flex gap-3"><div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center"><Bot size={14} className="text-primary" /></div><HiveCard className="p-3"><div className="flex gap-1"><span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce" /><span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:150ms]" /><span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:300ms]" /></div></HiveCard></div>}
      </div>

      {(messages?.length ?? 0) <= 1 && (
        <div className="grid sm:grid-cols-2 gap-2 mb-4">
          {SUGGESTIONS.map((s: string) => (
            <HiveButton variant="ghost" key={s} onClick={() => sendMessage(s)} className="text-left text-xs p-3 rounded-lg bg-card border border-line hover:border-primary/30 transition-colors flex items-start gap-2">
              <Sparkles size={12} className="text-primary mt-0.5 flex-shrink-0" />{s}
            </HiveButton>
          ))}
        </div>
      )}

      <HiveCard className="mb-3 space-y-2 p-3">
        <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Product ideas</h2><span className="text-xs text-muted">3 ideas for your fans</span></div>
        <p className="text-xs text-muted">A sample-pack bundle, a private listening session, or a short mixing masterclass.</p>
        <HiveButton variant="ghost" className="h-btn-sm" onClick={() => setIdeasOpen(true)}>See product ideas</HiveButton>
      </HiveCard>
      {(messages?.length ?? 0) <= 1 && <HiveCard className="mb-3 p-3"><h2 className="text-sm font-semibold">Recent chats</h2><p className="mt-1 text-xs text-muted">Your chats with Jenny will appear here.</p></HiveCard>}

      <div className="flex gap-2">
        <Input ref={inputRef} placeholder="Ask Jenny anything..." value={input} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)} onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && sendMessage(input)} disabled={loading} />
        <HiveButton variant="icon" onClick={() => sendMessage(input)} disabled={loading || !input?.trim()} ><Send size={16} /></HiveButton>
      </div>
      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[85dvh] max-w-[540px] space-y-4 overflow-y-auto rounded-t-sheet bg-surface">
          <div><SheetTitle>Jenny AI settings</SheetTitle><SheetDescription>Choose what Jenny can use to personalize answers for you.</SheetDescription></div>
          <div className="space-y-3">{([['sales', 'Sales and earnings'], ['members', 'Members and tiers'], ['posts', 'Posts and comments']] as const).map(([key, label]) => <label key={key} className="flex min-h-11 items-center gap-3 text-sm"><span className="flex-1">{label}</span><input type="checkbox" checked={preferences[key]} onChange={event => setPreferences(current => ({ ...current, [key]: event.target.checked }))} /></label>)}</div>
          <label className="block text-sm">How Jenny writes for you<select value={preferences.voice} onChange={event => setPreferences(current => ({ ...current, voice: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option>Warm and hype</option><option>Calm and expert</option><option>Playful</option><option>Straight to the point</option></select></label>
          <label className="flex min-h-11 items-center gap-3 text-sm"><span className="flex-1">Weekly tips</span><input type="checkbox" checked={preferences.weeklyTips} onChange={event => setPreferences(current => ({ ...current, weeklyTips: event.target.checked }))} /></label>
          <p className="text-xs text-muted">Jenny only uses this information to answer you. Members never see your chats.</p>
        </SheetContent>
      </Sheet>
      <Sheet open={ideasOpen} onOpenChange={setIdeasOpen}>
        <SheetContent side="bottom" className="mx-auto max-h-[85dvh] max-w-[540px] space-y-4 overflow-y-auto rounded-t-sheet bg-surface">
          <div><SheetTitle>Product ideas</SheetTitle><SheetDescription>Three ideas from Jenny AI based on what your fans ask about.</SheetDescription></div>
          {[
            { type: 'COURSE', name: 'Drum Mixing Masterclass', detail: 'Your most-asked question, as 6 lessons.', price: '₦25,000', href: '/dashboard/store?new=masterclass' },
            { type: 'DIGITAL DOWNLOAD', name: 'Signature Drum Kit Vol. 2', detail: '40 one-shots and loops from your sessions.', price: '₦12,000', href: '/dashboard/store?new=product&name=Signature%20Drum%20Kit%20Vol.%202&category=Digital%20download&price=12000' },
            { type: 'LIVE', name: 'Beat Breakdown Live', detail: 'Flip a sample while fans watch and gift.', price: 'Ticket ₦3,000', href: '/dashboard/events?new=live' },
          ].map(idea => <HiveCard key={idea.name} className="space-y-2 p-4">
            <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-extrabold tracking-wide text-muted">{idea.type}</span><span className="rounded-full bg-honey-soft px-3 py-1 text-xs font-bold text-honey">{idea.price}</span></div>
            <b>{idea.name}</b>
            <p className="text-sm text-muted">{idea.detail}</p>
            <HiveButton className="h-btn-sm" onClick={() => {
              if (state.x.guest) return openModal('account')
              if (state.x.offline) return showToast('No internet connection. Product draft was not opened.')
              setIdeasOpen(false)
              router.push(idea.href)
            }}>Use this idea</HiveButton>
          </HiveCard>)}
        </SheetContent>
      </Sheet>
    </div>
  )
}
