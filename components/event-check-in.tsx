'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { checkInTicket, useEventBookings } from '@/lib/event-bookings'

export function EventCheckIn({ eventId }: { eventId: string }) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [feedback, setFeedback] = useState('')
  const { tickets } = useEventBookings()
  const issued = tickets.filter(ticket => ticket.eventId === eventId && ['active', 'checked-in'].includes(ticket.status))

  return <div className="space-y-3 text-sm">
    <Button size="sm" variant="outline" aria-expanded={open} onClick={() => setOpen(value => !value)}>Check in guests</Button>
    {open && <div className="space-y-2">
      <p>{issued.filter(ticket => ticket.status === 'checked-in').length} of {issued.length} demo guests checked in</p>
      <form className="flex gap-2" onSubmit={event => {
        event.preventDefault()
        setFeedback(checkInTicket(eventId, code))
        setCode('')
      }}>
        <Input aria-label="Ticket code" placeholder="Enter ticket code" value={code} onChange={event => setCode(event.target.value)} required />
        <Button type="submit" size="sm" disabled={!code.trim()}>Check in</Button>
      </form>
      {feedback && <p role="status">{feedback}</p>}
    </div>}
  </div>
}
