'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveField } from '@/components/hive/HiveField'
import { canRefund, refundTicket, ticketTiers, transferTicket, useEventBookings } from '@/lib/event-bookings'
import { ALL_EVENTS } from '@/lib/mock-data'

export default function TicketsPage() {
  const { tickets } = useEventBookings()
  const [action, setAction] = useState<{ code: string; type: 'transfer' | 'refund' }>()
  const [feedback, setFeedback] = useState('')

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <h1 className="font-display text-2xl font-bold">My tickets</h1>
      {tickets.length === 0 && <div className="space-y-1">
        <p className="text-muted">No tickets yet.</p>
        <p className="text-sm text-muted">Tickets you buy for events show up here with a QR code for the door.</p>
      </div>}
      <HiveButton asChild variant="ghost"><Link href="/events">See upcoming events</Link></HiveButton>
      {tickets.map(ticket => {
        const event = ALL_EVENTS.find(item => item.id === ticket.eventId)
        if (!event) return null
        const tier = ticketTiers(event, []).find(item => item.id === ticket.tierId)
        const active = ticket.status === 'active'
        const selected = action?.code === ticket.code ? action.type : undefined

        function submitTransfer(e: FormEvent<HTMLFormElement>) {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          if (transferTicket(ticket.eventId, ticket.code, String(data.get('name') ?? ''), String(data.get('email') ?? ''))) {
            setFeedback('Demo ticket marked as transferred.')
            setAction(undefined)
          } else {
            setFeedback('Enter a valid name and email for an active ticket.')
          }
        }

        return (
          <HiveCard key={ticket.code} className="space-y-3">
            <h2 className="font-semibold">{event.title}</h2>
            <p className="text-sm">{tier?.name} · {ticket.name}</p>
            <p className="text-sm capitalize">{ticket.status}{ticket.recipient ? ' · ' + ticket.recipient : ''}</p>
            {active && <p className="font-mono" aria-label="Ticket code">{ticket.code}</p>}
            {active && !selected && <div className="flex flex-wrap gap-2">
              <HiveButton variant="ghost" onClick={() => { setFeedback(''); setAction({ code: ticket.code, type: 'transfer' }) }}>Transfer</HiveButton>
              {canRefund(ticket, event) && <HiveButton variant="ghost" onClick={() => { setFeedback(''); setAction({ code: ticket.code, type: 'refund' }) }}>Refund</HiveButton>}
            </div>}
            {selected === 'transfer' && <form onSubmit={submitTransfer} className="space-y-2">
              <HiveField label="Recipient name" placeholder="Full name" name="name" required />
              <HiveField label="Recipient email" name="email" type="email" required />
              <HiveButton type="submit">Transfer ticket</HiveButton>
            </form>}
            {selected === 'refund' && <div className="space-y-2">
              <p>Refund this ticket?</p>
              <HiveButton variant="ghost" className="border-red text-red" onClick={() => {
                setFeedback(refundTicket(event, ticket.code) ? 'Demo ticket refunded.' : 'This ticket is no longer eligible for a refund.')
                setAction(undefined)
              }}>Refund ticket</HiveButton>
            </div>}
            {selected && <HiveButton variant="ghost" onClick={() => setAction(undefined)}>Keep ticket</HiveButton>}
          </HiveCard>
        )
      })}
      {feedback && <p role="status">{feedback}</p>}
    </div>
  )
}
