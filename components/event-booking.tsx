'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { usePrototype } from '@/lib/prototype-state'
import {
  bookTickets, joinWaitlist, maxTicketsForEvent, ticketTiers, toggleRsvp,
  topUpCoins, useEventBookings, type PaymentMethod,
} from '@/lib/event-bookings'
import type { HiveEvent } from '@/lib/mock-data'

const money = (amount: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount)
const methods = { card: 'Card', transfer: 'Bank transfer', ussd: 'USSD', coins: 'Coins' } satisfies Record<PaymentMethod, string>

export function EventBooking({ event, showTicketsLink = true, ticketButtonLabel }: {
  event: HiveEvent
  showTicketsLink?: boolean
  ticketButtonLabel?: string
}) {
  const { state, openModal } = usePrototype()
  const bookings = useEventBookings()
  const [step, setStep] = useState(0)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [names, setNames] = useState<string[]>([])
  const [email, setEmail] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('card')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const eventDate = new Date(event.date + (/[zZ]|[+-]\d{2}:\d{2}$/.test(event.date) ? '' : '+01:00'))
  const isInnerCircle = state.fanTier === 'inner'
  const restricted = event.access === 'Inner Circle' && !isInnerCircle
  const tiers = ticketTiers(event, bookings.tickets, isInnerCircle)
  const maxTickets = maxTicketsForEvent(event)
  const quantity = tiers.reduce((sum, tier) => sum + (quantities[tier.id] ?? 0), 0)
  const total = tiers.reduce((sum, tier) => sum + tier.price * (quantities[tier.id] ?? 0), 0)
  const shortage = method === 'coins' ? Math.max(0, total - bookings.coins) : 0
  const going = bookings.rsvps.includes(event.id)
  const ownedTickets = bookings.tickets.filter(ticket => ticket.eventId === event.id && ticket.status !== 'refunded').length
  const goingCount = event.attendees + (going ? 1 : 0) + ownedTickets

  function reset() {
    setStep(0)
    setQuantities({})
    setNames([])
    setEmail('')
    setMethod('card')
    setError('')
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    if (step === 0) {
      setStep(1)
      return
    }
    const attendees = Array.from({ length: quantity }, (_, index) => names[index] ?? '')
    if (attendees.some(name => !name.trim())) {
      setError('Add a name for every ticket.')
      return
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError('Enter a valid email for the tickets.')
      return
    }
    if (step === 1 && total > 0) {
      setStep(2)
      return
    }
    const result = bookTickets(event, quantities, attendees, email, method, isInnerCircle)
    if (typeof result === 'string') {
      setError(result)
      return
    }
    setStep(3)
  }

  if (event.status === 'live' && event.venue === 'Virtual') {
    return <Button asChild className="mt-4 w-full"><Link href={`/${event.artisteSlug}/${event.type === 'listening-party' ? 'listening-party' : 'live'}/${event.id}`}>Join now</Link></Button>
  }
  if (!event.ticketPrice && !event.ticketOptions?.length) {
    const full = goingCount >= event.maxAttendees
    return <div className="mt-4 space-y-2">
      <Button className="w-full" disabled={full && !going} onClick={() => {
        if (restricted) {
          openModal('upgrade')
          return
        }
        toggleRsvp(event)
        setNotice(going ? 'RSVP cancelled' : 'You’re going!')
      }}>{going ? 'You’re going' : full ? 'Event full' : 'RSVP'}</Button>
      {notice && <p role="status" className="text-sm">{notice}</p>}
    </div>
  }

  return (
    <div className="mt-4 space-y-2">
      <Dialog onOpenChange={open => { if (open) reset() }}>
        <DialogTrigger asChild><Button className="w-full" onClick={event => {
          if (restricted) {
            event.preventDefault()
            openModal('upgrade')
          }
        }}>{ticketButtonLabel ?? 'Get tickets'}</Button></DialogTrigger>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-soft text-center">
                <span className="text-lg font-bold leading-tight">{new Intl.DateTimeFormat('en-NG', { day: 'numeric', timeZone: 'Africa/Lagos' }).format(eventDate)}</span>
                <span className="text-[10px] font-bold uppercase text-muted">{new Intl.DateTimeFormat('en-NG', { month: 'short', timeZone: 'Africa/Lagos' }).format(eventDate)}</span>
              </span>
              <div className="min-w-0">
                <DialogTitle>{event.title}</DialogTitle>
                <DialogDescription>{new Intl.DateTimeFormat('en-NG', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' }).format(eventDate)} · {event.venue === 'Virtual' ? 'Online, live in the app' : event.venue}</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          {step === 3 ? (
            <div className="space-y-3">
              <p role="status" className="font-semibold">You’re going!</p>
              <p className="text-sm">{quantity} {quantity === 1 ? 'ticket' : 'tickets'} ready in My tickets.</p>
              <Button asChild><Link href="/tickets">View my tickets</Link></Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <ol aria-label="Progress" className="flex gap-4 text-sm">
                {['Tickets', 'Details', 'Pay'].map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined} className={step === index ? 'font-semibold text-primary' : ''}>{index + 1}. {label}</li>)}
              </ol>
              {step === 0 && <>
                {event.innerCirclePerk && event.innerCirclePerk !== 'none' ? <p className="text-sm text-muted-foreground">
                  {event.innerCirclePerk === 'free' ? 'Free for Inner Circle' : `Inner Circle gets ${event.innerCircleDiscountPercent ?? 20}% off`}{isInnerCircle ? ' · applied' : <> · <button type="button" className="font-semibold text-primary underline" onClick={() => openModal('upgrade')}>Join</button></>}
                </p> : null}
                {tiers.map(tier => {
                  const count = quantities[tier.id] ?? 0
                  return <div key={tier.id} className="flex items-center justify-between gap-3 border-b pb-3">
                    <div>
                      <p className="font-medium">{tier.name}</p>
                      <p className="text-sm">{money(tier.price)} · {tier.remaining ? tier.remaining + ' left' : 'Sold out'}</p>
                    </div>
                    {tier.remaining ? <div className="flex items-center gap-2">
                      <Button type="button" size="icon" variant="outline" aria-label={'Fewer ' + tier.name} disabled={!count} onClick={() => setQuantities(current => ({ ...current, [tier.id]: count - 1 }))}>−</Button>
                      <span aria-live="polite">{count}</span>
                      <Button type="button" size="icon" variant="outline" aria-label={'More ' + tier.name} disabled={count >= tier.remaining || quantity >= maxTickets} onClick={() => setQuantities(current => ({ ...current, [tier.id]: count + 1 }))}>+</Button>
                    </div> : <Button type="button" variant="outline" disabled={!event.waitlistEnabled || bookings.waitlist.includes(event.id + ':' + tier.id)} onClick={() => joinWaitlist(event, tier.id)}>{bookings.waitlist.includes(event.id + ':' + tier.id) ? 'On waitlist' : event.waitlistEnabled ? 'Join waitlist' : 'Sold out'}</Button>}
                  </div>
                })}
                <p className="text-sm text-muted-foreground">Max {maxTickets} per booking{event.refundPolicy === 'any' ? ' · Refunds any time before it starts' : event.refundPolicy === 'none' ? ' · No refunds' : ' · Refunds up to 48 hours before'}</p>
                <Button type="submit" className="w-full disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-auto" disabled={!quantity} title={!quantity ? "Select at least one ticket to continue" : undefined}>{quantity ? `Continue · ${quantity} ${quantity === 1 ? 'ticket' : 'tickets'} · ${money(total)}` : 'Pick your tickets'}</Button>
              </>}
              {step === 1 && <>
                {Array.from({ length: quantity }, (_, index) => (
                  <label key={index} className="block space-y-1 text-sm">
                    <span>Name on ticket {index + 1}</span>
                    <Input required value={names[index] ?? ''} onChange={e => setNames(current => Object.assign([...current], { [index]: e.target.value }))} />
                  </label>
                ))}
                <label className="block space-y-1 text-sm"><span>Send tickets to</span><Input required type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
                <Button type="submit" className="w-full">{total ? 'Continue to payment' : 'Get free tickets'}</Button>
              </>}
              {step === 2 && <>
                <p className="font-semibold">{money(total)} · {quantity} {quantity === 1 ? 'ticket' : 'tickets'}</p>
                <p className="text-sm">Ticket email {email}</p>
                <fieldset className="space-y-2">
                  <legend className="mb-2 text-sm font-medium">Payment method</legend>
                  {(Object.keys(methods) as PaymentMethod[]).map(value => (
                    <label key={value} className="flex items-center gap-2 rounded-lg border p-3 text-sm">
                      <input type="radio" name="payment" checked={method === value} onChange={() => setMethod(value)} />
                      {methods[value]}{value === 'coins' && ` · ${bookings.coins.toLocaleString()} coins`}
                    </label>
                  ))}
                </fieldset>
                {shortage ? <>
                  <p role="status" className="text-sm">You need {shortage.toLocaleString()} more coins.</p>
                  <Button type="button" className="w-full" onClick={() => topUpCoins(Math.ceil(shortage / 1000) * 1000)}>Top up demo coins</Button>
                </> : <Button type="submit" className="w-full">Pay {money(total)}</Button>}
                <p className="text-xs text-muted-foreground">Demo payment</p>
              </>}
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              {step > 0 && <Button type="button" variant="ghost" className="w-full" onClick={() => { setError(''); setStep(value => value - 1) }}>Back</Button>}
            </form>
          )}
        </DialogContent>
      </Dialog>
      {showTicketsLink && <Button asChild variant="ghost" className="w-full"><Link href="/tickets">My tickets</Link></Button>}
    </div>
  )
}
