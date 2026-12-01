'use client'
import { useEffect, useState } from 'react'
import { usePrototype } from '@/lib/prototype-state'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveButton } from '@/components/hive/HiveButton'

import { Bell, Send } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function MarketingPage() {
  const { state, showToast, openModal } = usePrototype()
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [audience, setAudience] = useState('All Members')
  const [sent, setSent] = useState<string[]>([])
  const [scheduled, setScheduled] = useState(['Listening party this Saturday · Inner Circle · Fri 7 Nov, 6pm'])
  const [composing, setComposing] = useState(false)
  const [automations, setAutomations] = useState<Record<string, boolean>>({})
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.announcements.v1') || 'null')
      if (Array.isArray(saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSent(saved)
      }
      const toggles = JSON.parse(localStorage.getItem('nectrr-hive.automations.v1') || '{}')
      if (toggles && typeof toggles === 'object') setAutomations(toggles)
    } catch { /* Keep the in-memory demo. */ }
  }, [])
  const send = () => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Announcement was not sent.')
    if (!subject.trim() || !message.trim()) return showToast('Add a subject and message first.')
    setSent(previous => {
      const next = [`${subject} · ${audience}`, ...previous]
      try { localStorage.setItem('nectrr-hive.announcements.v1', JSON.stringify(next)) } catch { /* In-memory demo still works. */ }
      return next
    }); setSubject(''); setMessage(''); setComposing(false)
    showToast(`Announcement sent to ${audience}.`)
  }
  const schedule = () => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Email was not scheduled.')
    if (!subject.trim() || !message.trim()) return showToast('Add a subject and message first.')
    setScheduled(previous => [`${subject} · ${audience} · Fri 7 Nov, 6pm`, ...previous])
    setSubject('')
    setMessage('')
    setComposing(false)
    showToast('Email scheduled for Fri 7 Nov, 6pm.')
  }
  return (
    <div className="py-6">
      <h1 className="font-display text-2xl font-bold mb-1">Email</h1>
      <p className="text-sm text-muted mb-4">Broadcasts, automations and subscriber activity</p>
      <div className="mb-6 grid grid-cols-3 gap-2">
        {[['Subscribers', '1,226'], ['Avg. opens', '68%'], ['Sales, 30d', '₦396k']].map(([label, value]) => (
          <HiveCard key={label} className="min-w-0 p-3">
            <p className="truncate text-[11px] font-semibold text-muted">{label}</p>
            <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
          </HiveCard>
        ))}
      </div>
      <Tabs defaultValue="announce">
        <TabsList className="mb-4">
          <TabsTrigger value="announce">Broadcasts</TabsTrigger>
          <TabsTrigger value="auto">Automations</TabsTrigger>
        </TabsList>
        <TabsContent value="announce">
          {composing
            ? <HiveCard className="max-w-2xl space-y-4 p-4">
              <div className="flex items-center justify-between"><h2 className="font-bold">New broadcast</h2><HiveButton variant="ghost" className="h-btn-sm" onClick={() => setComposing(false)}>Cancel</HiveButton></div>
              <div><Label>Subject</Label><Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Broadcast subject" className="mt-1.5" /></div>
              <div className="flex flex-wrap items-center gap-2"><span className="text-xs text-muted">Jenny AI subject ideas</span><button type="button" className="text-xs font-semibold text-accent" onClick={() => setSubject('You heard it first: Lagos Light v3')}>Use idea 1</button><button type="button" className="text-xs font-semibold text-accent" onClick={() => setSubject('Ayo just dropped something for you')}>Use idea 2</button></div>
              <div><Label>Message</Label><Textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Write your email..." className="mt-1.5" rows={4} /></div>
              <div><Label>Send to</Label>
                <select value={audience} onChange={e => setAudience(e.target.value)} className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                  <option>All Members</option><option>Inner Circle</option><option>Bought the drum kit</option><option>Inactive 30 days</option>
                </select>
                <p className="mt-1 text-xs text-muted">{audience === 'Inner Circle' ? '412' : audience === 'Bought the drum kit' ? '166' : audience === 'Inactive 30 days' ? '58' : '1,284'} people · email-enabled audience</p>
              </div>
              <div className="flex gap-2"><HiveButton variant="ghost" className="flex-1" onClick={() => state.x.offline ? showToast('No internet connection. Test email was not sent.') : showToast('Test sent to ayo@example.com.')}>Send test</HiveButton><HiveButton variant="ghost" className="flex-1" onClick={schedule}>Schedule</HiveButton><HiveButton className="flex-1" onClick={send}><Send size={14} className="mr-1" /> Send</HiveButton></div>
            </HiveCard>
            : <div className="max-w-2xl space-y-4">
              <HiveButton className="w-full" onClick={() => { if (state.x.guest) return openModal('account'); setComposing(true) }}><Send size={14} className="mr-2" /> New email</HiveButton>
              {scheduled.length > 0 && <section className="space-y-2"><h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">Scheduled</h2>{scheduled.map((item, index) => <button type="button" key={`${item}-${index}`} className="w-full text-left" onClick={() => showToast(`${item} is scheduled.`)}><HiveCard className="p-4"><p className="text-sm font-semibold">{item}</p></HiveCard></button>)}</section>}
              <section className="space-y-2"><h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">Drafts</h2><button type="button" className="w-full text-left" onClick={() => { setSubject('Drum kit 2 is coming'); setAudience('Bought the drum kit'); setComposing(true) }}><HiveCard className="p-4"><p className="text-sm font-semibold">Drum kit 2 is coming</p><p className="text-xs text-muted">Bought the drum kit · Edited today</p></HiveCard></button></section>
              <section className="space-y-2"><h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">Sent</h2>
                {[
                  ['Lagos Light demo is in the community', 'All members · Mon 27 Oct · 71% opened'],
                  ['New masterclass: lesson 4 is live', 'Masterclass students · Thu 23 Oct · 64% opened'],
                  ...sent.map(item => [item, 'All members · just now']),
                ].map(([title, detail], index) => <button type="button" key={`${title}-${index}`} className="w-full text-left" onClick={() => showToast(index === 0 ? '71% opened · ₦184,000 sales from email.' : 'Broadcast report opened.')}>
                  <HiveCard className="flex items-center gap-3 p-4"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-good/10 text-good">✓</span><span className="min-w-0 flex-1"><b className="block truncate text-sm">{title}</b><span className="text-xs text-muted">{detail}</span></span></HiveCard>
                </button>)}
              </section>
              <HiveCard className="space-y-2 p-4">
                <h2 className="font-bold">Last broadcast</h2>
                <p className="text-sm">Lagos Light demo is in the community</p>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted"><span>71% opened</span><span>₦184,000 sales from email</span></div>
              </HiveCard>
            </div>}
        </TabsContent>
        <TabsContent value="auto">
          <div className="space-y-3">
            {['Welcome message for new members', 'Weekly digest of new releases', 'Event reminder (24h before)', 'Membership renewal reminder'].map((a: string) => (
              <HiveCard key={a} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3"><Bell className="w-5 h-5 text-primary" /><span className="text-sm">{a}</span></div>
                <input type="checkbox" aria-label={a} checked={automations[a] !== false} onChange={event => {
                  if (state.x.guest) return openModal('account')
                  if (state.x.offline) return showToast('No internet connection. Automation was not changed.')
                  const next = { ...automations, [a]: event.target.checked }
                  setAutomations(next); localStorage.setItem('nectrr-hive.automations.v1', JSON.stringify(next)); showToast(`${a} ${event.target.checked ? 'enabled' : 'disabled'}.`)
                }} className="rounded" />
              </HiveCard>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
