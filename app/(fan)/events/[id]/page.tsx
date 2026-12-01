'use client'
import { HivePill } from '@/components/hive/HivePill'
import { HiveCard } from '@/components/hive/HiveCard'

import { use } from 'react'
import { notFound } from 'next/navigation'
import { ALL_EVENTS } from '@/lib/mock-data'
import Image from 'next/image'
import { Calendar, Users, MapPin, Clock, Ticket } from 'lucide-react'
import { EventBooking } from '@/components/event-booking'
import { formatCurrency } from '@/lib/mock-data'

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const event = ALL_EVENTS.find(e => e.id === id)
  if (!event) notFound()

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6">
      <div className="relative h-64 rounded-xl overflow-hidden mb-6 bg-muted">
        <Image src={event?.coverImage ?? ''} alt={event?.title ?? ''} fill className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-media-dark to-transparent" />
        <div className="absolute bottom-4 left-4">
          {event?.status === 'live' && <HivePill className="bg-red text-on-color animate-pulse mb-2">LIVE NOW</HivePill>}
          <h1 className="text-2xl font-bold text-on-color">{event?.title ?? ''}</h1>
          <p className="text-muted">{event?.artiste ?? ''}</p>
        </div>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <HiveCard className="p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm"><Calendar size={16} className="text-primary" /> {new Date(event.date + '+01:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' })}</div>
            <div className="flex items-center gap-2 text-sm"><Clock size={16} className="text-primary" /> {new Date(event.date + '+01:00').toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' })} WAT</div>
            <div className="flex items-center gap-2 text-sm"><MapPin size={16} className="text-primary" /> {event?.venue ?? ''}</div>
            <div className="flex items-center gap-2 text-sm"><Users size={16} className="text-primary" /> {event?.attendees ?? 0} / {event?.maxAttendees ?? 0} attending</div>
          </HiveCard>
          <HiveCard className="p-5">
            <h2 className="font-semibold mb-2">About this event</h2>
            <p className="text-sm text-muted">Join {event?.artiste ?? ''} for an unforgettable {event?.type === 'listening-party' ? 'listening party' : 'live session'}. Experience exclusive music, real-time chat, and connect with fellow fans.</p>
          </HiveCard>
        </div>
        <div>
          <HiveCard className="p-5 sticky top-20">
            <div className="text-center">
              <Ticket className="w-10 h-10 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">{(event?.ticketPrice ?? 0) === 0 ? 'Free' : formatCurrency(event?.ticketPrice ?? 0)}</p>
              <p className="text-xs text-muted mt-1">{(event?.maxAttendees ?? 0) - (event?.attendees ?? 0)} spots remaining</p>
            </div>
            <EventBooking key={event.id} event={event} />
          </HiveCard>
        </div>
      </div>
    </div>
  )
}
