'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { GUIDE_EVENTS, formatCurrency } from '@/lib/mock-data'
import { useEventBookings } from '@/lib/event-bookings'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { EventBooking } from '@/components/event-booking'

const dayFormat = new Intl.DateTimeFormat('en-NG', { day: 'numeric', timeZone: 'Africa/Lagos' })
const monthFormat = new Intl.DateTimeFormat('en-NG', { month: 'short', timeZone: 'Africa/Lagos' })
const timeFormat = new Intl.DateTimeFormat('en-NG', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' })

export default function EventsPage() {
  const bookings = useEventBookings()
  return <div className="space-y-5 px-4 py-5">
    <div className="flex items-center gap-3">
      <Link href="/home" aria-label="Back to home" className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface">
        <ArrowLeft size={20} />
      </Link>
      <h1 className="flex-1 font-display text-2xl font-bold">Events</h1>
      <HiveButton asChild variant="ghost"><Link href="/tickets">My tickets</Link></HiveButton>
    </div>
    <section className="space-y-3">
      <h2 className="text-[13px] font-extrabold uppercase tracking-wide text-muted">Coming up</h2>
      <div className="space-y-3">
        {GUIDE_EVENTS.map(event => {
          const date = new Date(event.date + '+01:00')
          const priceLabel = event.ticketPrice ? formatCurrency(event.ticketPrice) : 'Free'
          const eventLabel = event.ticketPrice ? `Get tickets · from ${priceLabel}` : undefined
          const goingCount = event.attendees + (bookings.rsvps.includes(event.id) ? 1 : 0)
            + bookings.tickets.filter(ticket => ticket.eventId === event.id && ticket.status !== 'refunded').length

          return <HiveCard key={event.id} className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-soft text-center">
                <b className="text-lg leading-tight">{dayFormat.format(date)}</b>
                <span className="text-[10px] font-bold uppercase text-muted">{monthFormat.format(date)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold">{event.title}</h3>
                <p className="text-sm text-muted">{timeFormat.format(date)} · {event.venue === 'Virtual' ? 'Online' : event.venue}{event.repeats && event.repeats !== 'Once' ? ` · repeats ${event.repeats.toLowerCase()}` : ''}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                  {event.access === 'Inner Circle' && <span className="rounded-full bg-soft px-2.5 py-1 font-semibold">Inner Circle</span>}
                  <span className="rounded-full bg-soft px-2.5 py-1 font-semibold">{priceLabel}</span>
                  <span className="text-muted">{goingCount} going</span>
                </div>
              </div>
            </div>
            <EventBooking event={event} showTicketsLink={false} ticketButtonLabel={eventLabel} />
          </HiveCard>
        })}
      </div>
    </section>
  </div>
}
