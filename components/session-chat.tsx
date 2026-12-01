'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CHAT_MESSAGES } from '@/lib/mock-data'

export function SessionChat({ title }: { title: string }) {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState(CHAT_MESSAGES)
  const log = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = log.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages])

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = draft.trim()
    if (!message) return

    const entry = {
      id: crypto.randomUUID(),
      sender: 'fan',
      senderName: 'You',
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    }
    setMessages(current => [...current, entry])
    setDraft('')
  }

  return (
    <section className="flex h-[500px] flex-col rounded-xl border border-border/50 bg-card" aria-label={title}>
      <h3 className="border-b border-border/50 p-3 text-sm font-semibold">{title}</h3>
      <div ref={log} role="log" aria-label={title + ' messages'} className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.map(entry => (
          <div key={entry.id}>
            <span className={entry.sender === 'artiste' ? 'text-xs font-semibold text-primary' : 'text-xs font-semibold'}>{entry.senderName} </span>
            <span className="break-words text-sm">{entry.message}</span>
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} className="flex gap-2 border-t border-border/50 p-3">
        <Input aria-label="Message" placeholder="Message..." value={draft} onChange={event => setDraft(event.target.value)} />
        <Button type="submit" size="icon" className="shrink-0" aria-label="Send message" disabled={!draft.trim()}><Send size={14} /></Button>
      </form>
    </section>
  )
}
