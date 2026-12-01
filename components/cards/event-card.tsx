'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Users, Radio, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface EventCardProps {
  event: { id: string; title: string; artiste: string; artisteSlug: string; type: string; date: string; venue: string; coverImage: string; ticketPrice: number; attendees: number; maxAttendees: number; status: string }
}

export function EventCard({ event }: EventCardProps) {
  const isLive = event?.status === 'live'
  return (
    <Link href={`/events/${event?.id ?? ''}`} className="group block">
      <div className="bg-card rounded-xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all">
        <div className="relative aspect-video bg-muted">
          <Image src={event?.coverImage ?? ''} alt={event?.title ?? ''} fill className="object-cover" />
          <div className="absolute top-2 left-2 flex gap-1">
            {isLive && <Badge className="bg-red-500 text-white animate-pulse">LIVE</Badge>}
            <Badge variant="secondary">{event?.type === 'listening-party' ? 'Listening Party' : 'Live Session'}</Badge>
          </div>
        </div>
        <div className="p-3 space-y-2">
          <h3 className="font-semibold text-sm">{event?.title ?? ''}</h3>
          <p className="text-xs text-muted-foreground">{event?.artiste ?? ''}</p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(event?.date ?? '').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</span>
            <span className="flex items-center gap-1"><Users size={12} /> {event?.attendees ?? 0}/{event?.maxAttendees ?? 0}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
