'use client'
import { useEffect, useState } from 'react'
import { usePrototype } from '@/lib/prototype-state'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'

import { GUIDE_EVENTS, formatCurrency, type HiveEvent } from '@/lib/mock-data'
import { PlusCircle, Users, Ticket } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { CreatorCheckIn } from '@/components/hive/CreatorCheckIn'

type EventItem = HiveEvent
type TicketDraft = { id: string; name: string; price: string; capacity: string }
type EventDraft = {
  title: string
  date: string
  maxAttendees: string
  where: string
  venue: string
  access: 'Everyone' | 'Inner Circle'
  repeats: 'Once' | 'Weekly' | 'Monthly'
  ticketing: 'free' | 'paid'
  ticketOptions: TicketDraft[]
  maxTicketsPerBooking: string
  innerCirclePerk: 'none' | 'discount' | 'free'
  refundPolicy: '48h' | 'any' | 'none'
  waitlistEnabled: boolean
}

const createDraft = (): EventDraft => ({
  title: '', date: '', maxAttendees: '', where: 'Online', venue: '',
  access: 'Everyone', repeats: 'Once', ticketing: 'free',
  ticketOptions: [{ id: 'ticket-1', name: 'Regular', price: '', capacity: '' }],
  maxTicketsPerBooking: '4', innerCirclePerk: 'none', refundPolicy: '48h',
  waitlistEnabled: false,
})

export default function EventsManagerPage() {
  const { state, showToast, openModal } = usePrototype()
  const [events, setEvents] = useState<EventItem[]>(GUIDE_EVENTS)
  const [creating, setCreating] = useState(false)
  const [selectedId, setSelectedId] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [draft, setDraft] = useState<EventDraft>(createDraft)
  const [checkingIn, setCheckingIn] = useState(false)
  const selectedEvent = events.find(event => event.id === selectedId)
  const updateTicketDraft = (id: string, patch: Partial<TicketDraft>) => {
    setDraft(current => ({
      ...current,
      ticketOptions: current.ticketOptions.map(option => option.id === id ? { ...option, ...patch } : option),
    }))
  }
  const persistEvents = (next: EventItem[]) => {
    try {
      localStorage.setItem('nectrr-hive.creator-events.v1', JSON.stringify(next))
      return true
    } catch {
      showToast('Event changes could not be saved.')
      return false
    }
  }
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.creator-events.v1') || 'null')
      if (Array.isArray(saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setEvents(saved)
      }
      if (new URLSearchParams(window.location.search).get('new') === 'live') {
        setDraft({
          ...createDraft(),
          title: 'Beat Breakdown Live',
          ticketing: 'paid',
          ticketOptions: [{ id: 'ticket-live', name: 'General admission', price: '3000', capacity: '100' }],
        })
        setCreating(true)
      }
    } catch {
      setLoadError(true)
    }
  }, [])
  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Event was not saved.')
    const ticketOptions = draft.ticketOptions.map(option => ({
      id: option.id,
      name: option.name.trim(),
      price: Number(option.price),
      capacity: Number(option.capacity),
      sold: 0,
    }))
    const invalidPaidTickets = draft.ticketing === 'paid' && (
      !ticketOptions.length || ticketOptions.some(option =>
        !option.name || !Number.isFinite(option.price) || option.price < 0 || !Number.isInteger(option.capacity) || option.capacity < 1
      )
    )
    if (!draft.title.trim() || !draft.date || Number(draft.maxTicketsPerBooking) < 1 || Number(draft.maxTicketsPerBooking) > 20
      || (draft.ticketing === 'free' && Number(draft.maxAttendees) < 1) || invalidPaidTickets
      || (draft.where === 'In person' && !draft.venue.trim())) {
      return showToast('Enter valid event details, capacity and ticket information.')
    }
    const maxAttendees = draft.ticketing === 'paid'
      ? ticketOptions.reduce((sum, option) => sum + option.capacity, 0)
      : Number(draft.maxAttendees)
    const ticketPrice = draft.ticketing === 'paid'
      ? Math.min(...ticketOptions.map(option => option.price))
      : 0
    const next: EventItem[] = [{
      id: `demo-${Date.now()}`, title: draft.title.trim(), artiste: 'Ayo Halo', artisteSlug: 'halo-house',
      type: 'event', venue: draft.where === 'Online' ? 'Virtual' : draft.venue.trim(), coverImage: '',
      date: draft.date, attendees: 0, maxAttendees, ticketPrice, status: 'upcoming', access: draft.access,
      repeats: draft.repeats, ticketOptions: draft.ticketing === 'paid' ? ticketOptions : [],
      maxTicketsPerBooking: Number(draft.maxTicketsPerBooking),
      innerCirclePerk: draft.innerCirclePerk,
      innerCircleDiscountPercent: draft.innerCirclePerk === 'discount' ? 20 : 0,
      refundPolicy: draft.ticketing === 'paid' ? draft.refundPolicy : 'none',
      waitlistEnabled: draft.ticketing === 'paid' && draft.waitlistEnabled,
    }, ...events]
    if (!persistEvents(next)) return
    setEvents(next)
    setCreating(false); setDraft(createDraft()); showToast('Event created.')
  }
  const cancelEvent = () => {
    if (!selectedEvent) return
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Event was not cancelled.')
    const next = events.map(event => event.id === selectedEvent.id ? { ...event, status: 'cancelled' as const } : event)
    if (!persistEvents(next)) return
    setEvents(next); setConfirmCancel(false); setSelectedId(''); showToast('Event cancelled. Attendees will be notified.')
  }
  const eventDate = (event: EventItem) => new Date(event.date + (/[zZ]|[+-]\d{2}:\d{2}$/.test(event.date) ? '' : '+01:00'))
  if (checkingIn) return <CreatorCheckIn onBack={() => setCheckingIn(false)} />
  return (
    <div className="py-6">
      <div className="mb-6 flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold">Events</h1>
        <div className="flex gap-2">
          <HiveButton variant="ghost" className="h-btn-sm" onClick={() => setCheckingIn(true)}>Check in</HiveButton>
          <HiveButton className="h-btn-sm" onClick={() => state.x.guest ? openModal('account') : setCreating(true)}><PlusCircle size={16} className="mr-1" /> New</HiveButton>
        </div>
      </div>
      {creating && <form onSubmit={save} className="mb-5 space-y-3 rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">New Event</h2>
        <input aria-label="Event title" required placeholder="Event title" value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} className="w-full rounded-lg border border-line bg-page p-2 text-sm" />
        <input aria-label="Event date" required type="datetime-local" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })} className="w-full rounded-lg border border-line bg-page p-2 text-sm" />
        <label className="block text-sm">Repeats<select value={draft.repeats} onChange={e => setDraft({ ...draft, repeats: e.target.value as 'Once' | 'Weekly' | 'Monthly' })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option>Once</option><option>Weekly</option><option>Monthly</option></select></label>
        <label className="block text-sm">Where<select value={draft.where} onChange={e => setDraft({ ...draft, where: e.target.value })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option>Online</option><option>In person</option></select></label>
        {draft.where === 'In person' && <input aria-label="Venue" required placeholder="Venue address" value={draft.venue} onChange={e => setDraft({ ...draft, venue: e.target.value })} className="w-full rounded-lg border border-line bg-page p-2 text-sm" />}
        <label className="block text-sm">Who can come<select value={draft.access} onChange={e => setDraft({ ...draft, access: e.target.value as 'Everyone' | 'Inner Circle' })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option>Everyone</option><option>Inner Circle</option></select></label>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Tickets</legend>
          <div className="flex gap-2">
            {(['free', 'paid'] as const).map(ticketing => <button key={ticketing} type="button" aria-pressed={draft.ticketing === ticketing} onClick={() => setDraft({ ...draft, ticketing })} className={`rounded-full border px-3 py-2 text-sm ${draft.ticketing === ticketing ? 'border-primary bg-primary/10 font-semibold text-primary' : 'border-line'}`}>{ticketing === 'free' ? 'Free · RSVP' : 'Paid tickets'}</button>)}
          </div>
          {draft.ticketing === 'free' ? <input aria-label="Capacity" required type="number" min="1" placeholder="Capacity" value={draft.maxAttendees} onChange={e => setDraft({ ...draft, maxAttendees: e.target.value })} className="w-full rounded-lg border border-line bg-page p-2 text-sm" /> : <>
            {draft.ticketOptions.map((option, index) => <fieldset key={option.id} className="space-y-2 rounded-xl border border-line p-3">
              <legend className="px-1 text-sm font-medium">Ticket type {index + 1}</legend>
              <input aria-label={`Ticket name ${index + 1}`} required placeholder="Ticket name" value={option.name} onChange={e => updateTicketDraft(option.id, { name: e.target.value })} className="w-full rounded-lg border border-line bg-page p-2 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input aria-label={`Price for ticket type ${index + 1}`} required type="number" min="0" placeholder="Price (₦)" value={option.price} onChange={e => updateTicketDraft(option.id, { price: e.target.value })} className="w-full rounded-lg border border-line bg-page p-2 text-sm" />
                <input aria-label={`Quantity for ticket type ${index + 1}`} required type="number" min="1" placeholder="How many" value={option.capacity} onChange={e => updateTicketDraft(option.id, { capacity: e.target.value })} className="w-full rounded-lg border border-line bg-page p-2 text-sm" />
              </div>
              {draft.ticketOptions.length > 1 && <HiveButton type="button" variant="ghost" onClick={() => setDraft(current => ({ ...current, ticketOptions: current.ticketOptions.filter(item => item.id !== option.id) }))}>Remove ticket type</HiveButton>}
            </fieldset>)}
            <HiveButton type="button" variant="ghost" onClick={() => setDraft(current => ({ ...current, ticketOptions: [...current.ticketOptions, { id: `ticket-${Date.now()}`, name: '', price: '', capacity: '' }] }))}>+ Add ticket type</HiveButton>
          </>}
        </fieldset>
        <label className="block text-sm">Max per person<input aria-label="Maximum tickets per person" required type="number" min="1" max="20" value={draft.maxTicketsPerBooking} onChange={e => setDraft({ ...draft, maxTicketsPerBooking: e.target.value })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
        {draft.ticketing === 'paid' && <>
          <label className="block text-sm">Inner Circle perk<select value={draft.innerCirclePerk} onChange={e => setDraft({ ...draft, innerCirclePerk: e.target.value as EventDraft['innerCirclePerk'] })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option value="none">None</option><option value="discount">20% off</option><option value="free">Free</option></select></label>
          <label className="block text-sm">Refunds<select value={draft.refundPolicy} onChange={e => setDraft({ ...draft, refundPolicy: e.target.value as EventDraft['refundPolicy'] })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option value="48h">Up to 48 hours before</option><option value="any">Any time before</option><option value="none">No refunds</option></select></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.waitlistEnabled} onChange={e => setDraft({ ...draft, waitlistEnabled: e.target.checked })} /> Waitlist when sold out</label>
        </>}
        <div className="flex gap-2"><HiveButton type="submit">Create Event</HiveButton><HiveButton type="button" variant="ghost" onClick={() => setCreating(false)}>Cancel</HiveButton></div>
      </form>}
      {loadError && <p role="alert" className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">Saved event data could not be loaded.</p>}
      <div className="space-y-3">
        {(state.x.empty ? [] : events).map(event => (
          <HiveCard key={event.id} className="p-3">
            <button type="button" onClick={() => { setSelectedId(event.id); setConfirmCancel(false) }} className="flex w-full items-center gap-3 rounded-xl text-left hover:bg-soft">
              <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-soft text-center">
                <span className="text-lg font-bold leading-tight">{new Intl.DateTimeFormat('en-GB', { day: 'numeric', timeZone: 'Africa/Lagos' }).format(eventDate(event))}</span>
                <span className="text-[10px] font-bold uppercase text-muted">{new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'Africa/Lagos' }).format(eventDate(event))}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{event.title}</span>
                <span className="mt-1 block text-xs text-muted">
                  {new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' }).format(eventDate(event))} · {event.venue === 'Virtual' ? 'Online' : event.venue}
                  {event.repeats && event.repeats !== 'Once' ? ` · repeats ${event.repeats.toLowerCase()}` : ''}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  <span className="inline-flex items-center gap-1"><Users size={11} />{event.attendees + (event.initiallyGoing ? 1 : 0)} going</span>
                  <span className="inline-flex items-center gap-1"><Ticket size={11} />{event.ticketPrice === 0 ? 'Free' : `from ${formatCurrency(event.ticketPrice)}`}</span>
                  {event.access === 'Inner Circle' && <span>Inner Circle</span>}
                  {event.status === 'cancelled' && <Badge variant="secondary">Cancelled</Badge>}
                </span>
              </span>
            </button>
          </HiveCard>
        ))}
      </div>
      {state.x.empty && <p className="text-sm text-muted">No events scheduled.</p>}
      <Sheet open={Boolean(selectedEvent)} onOpenChange={open => { if (!open) { setSelectedId(''); setConfirmCancel(false) } }}>
        {selectedEvent && <SheetContent side="bottom" className="mx-auto max-h-[85dvh] max-w-[540px] space-y-4 overflow-y-auto rounded-t-sheet bg-surface">
          <div className="flex items-center gap-3">
            <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-soft text-center">
              <span className="text-lg font-bold leading-tight">{new Intl.DateTimeFormat('en-GB', { day: 'numeric', timeZone: 'Africa/Lagos' }).format(eventDate(selectedEvent))}</span>
              <span className="text-[10px] font-bold uppercase text-muted">{new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'Africa/Lagos' }).format(eventDate(selectedEvent))}</span>
            </span>
            <div className="min-w-0">
              <SheetTitle>{selectedEvent.title}</SheetTitle>
              <SheetDescription>{new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' }).format(eventDate(selectedEvent))} · {selectedEvent.venue === 'Virtual' ? 'Online' : selectedEvent.venue}{selectedEvent.repeats && selectedEvent.repeats !== 'Once' ? ` · repeats ${selectedEvent.repeats.toLowerCase()}` : ''}</SheetDescription>
            </div>
          </div>
          {selectedEvent.ticketOptions?.length ? <>
            <div className="grid grid-cols-2 gap-3">
              <HiveCard><p className="text-xs text-muted">Tickets sold</p><p className="text-xl font-bold">{selectedEvent.ticketOptions.reduce((sum, option) => sum + option.sold, 0)} / {selectedEvent.ticketOptions.reduce((sum, option) => sum + option.capacity, 0)}</p></HiveCard>
              <HiveCard><p className="text-xs text-muted">Ticket sales</p><p className="text-xl font-bold">{formatCurrency(selectedEvent.ticketOptions.reduce((sum, option) => sum + option.sold * option.price, 0))}</p></HiveCard>
            </div>
            <HiveCard className="space-y-3">
              {selectedEvent.ticketOptions.map(option => <div key={option.id}>
                <div className="flex justify-between gap-2 text-sm"><span>{option.name} · {formatCurrency(option.price)}</span><span>{option.sold} / {option.capacity}</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, Math.round(option.sold / option.capacity * 100))}%` }} /></div>
              </div>)}
              {selectedEvent.innerCirclePerk === 'discount' ? <p className="text-xs text-muted">Inner Circle gets {selectedEvent.innerCircleDiscountPercent ?? 20}% off</p> : selectedEvent.innerCirclePerk === 'free' ? <p className="text-xs text-muted">Free for Inner Circle</p> : null}
              {selectedEvent.refundPolicy && <p className="text-xs text-muted">{selectedEvent.refundPolicy === 'any' ? 'Refunds any time before it starts' : selectedEvent.refundPolicy === '48h' ? 'Refunds up to 48 hours before' : 'No refunds'}{selectedEvent.waitlistEnabled ? ' · Waitlist when sold out' : ''}</p>}
            </HiveCard>
          </> : <div className="grid grid-cols-2 gap-3"><HiveCard><p className="text-xs text-muted">Going</p><p className="text-xl font-bold">{selectedEvent.attendees + (selectedEvent.initiallyGoing ? 1 : 0)}</p></HiveCard><HiveCard><p className="text-xs text-muted">Who can come</p><p className="font-semibold">{selectedEvent.access || 'Everyone'}</p></HiveCard></div>}
          {confirmCancel ? <div className="space-y-3"><p className="text-sm text-muted">Cancel this event? Attendees will be notified and paid tickets will be refunded.</p><div className="flex gap-2"><HiveButton className="flex-1 bg-red text-white" onClick={cancelEvent}>Cancel event</HiveButton><HiveButton variant="ghost" className="flex-1" onClick={() => setConfirmCancel(false)}>Keep event</HiveButton></div></div> : <>
            <HiveButton className="w-full" onClick={() => state.x.guest ? openModal('account') : state.x.offline ? showToast('No internet connection. Attendees were not notified.') : showToast('Attendees have been reminded.')}>Remind everyone going</HiveButton>
            {selectedEvent.status !== 'cancelled' && <HiveButton variant="ghost" className="w-full text-red" onClick={() => state.x.guest ? openModal('account') : setConfirmCancel(true)}>Cancel event</HiveButton>}
          </>}
        </SheetContent>}
      </Sheet>
    </div>
  )
}
