'use client'

import { useSyncExternalStore } from 'react'
import { GUIDE_EVENTS, type HiveEvent } from './mock-data'
export type PaymentMethod = 'card' | 'transfer' | 'ussd' | 'coins'
export type Ticket = {
  code: string
  eventId: string
  tierId: string
  name: string
  email: string
  paid: number
  method: PaymentMethod
  status: 'active' | 'refunded' | 'transferred' | 'checked-in'
  recipient?: string
}
type Bookings = { tickets: Ticket[]; rsvps: string[]; waitlist: string[]; coins: number }

const KEY = 'nectrr-hive.event-bookings.v2'
const LEGACY_KEY = 'nectrr-hive.event-bookings.v1'
const EMPTY: Bookings = {
  tickets: [],
  rsvps: GUIDE_EVENTS.filter(event => event.initiallyGoing).map(event => event.id),
  waitlist: [],
  coins: 250,
}
const listeners = new Set<() => void>()
let cachedText: string | null | undefined = undefined
let cachedState = EMPTY

function snapshot() {
  if (typeof window === 'undefined') return EMPTY
  let text: string | null
  try {
    text = window.localStorage.getItem(KEY)
  } catch {
    return cachedState
  }
  if (text !== cachedText) {
    cachedText = text
    try {
      if (text) {
        cachedState = JSON.parse(text)
      } else {
        const legacyText = window.localStorage.getItem(LEGACY_KEY)
        if (legacyText) {
          const legacy = JSON.parse(legacyText) as Partial<Bookings>
          cachedState = {
            tickets: Array.isArray(legacy.tickets) ? legacy.tickets : [],
            rsvps: Array.from(new Set([
              ...(Array.isArray(legacy.rsvps) ? legacy.rsvps : []),
              ...EMPTY.rsvps,
            ])),
            waitlist: Array.isArray(legacy.waitlist) ? legacy.waitlist : [],
            coins: typeof legacy.coins === 'number' && Number.isSafeInteger(legacy.coins) ? legacy.coins : EMPTY.coins,
          }
          text = JSON.stringify(cachedState)
          window.localStorage.setItem(KEY, text)
        } else {
          cachedState = EMPTY
        }
      }
    } catch {
      cachedState = EMPTY
    }
    cachedText = text
  }
  return cachedState
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export function useEventBookings() {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY)
}

function save(bookings: Bookings) {
  cachedState = bookings
  const text = JSON.stringify(bookings)
  try {
    window.localStorage.setItem(KEY, text)
    cachedText = text
  } catch {
    // Retain the current session when browser storage is unavailable.
  }
  listeners.forEach(listener => listener())
}

export function ticketTiers(event: HiveEvent, tickets: Ticket[], isInnerCircle = false) {
  const tiers = event.ticketOptions?.length
    ? event.ticketOptions.map(option => ({
        id: option.id,
        name: option.name,
        price: isInnerCircle && event.innerCirclePerk === 'free'
          ? 0
          : isInnerCircle && event.innerCircleDiscountPercent
            ? Math.round(option.price * (1 - event.innerCircleDiscountPercent / 100))
            : option.price,
        remaining: option.capacity - option.sold,
      }))
    : [{ id: 'regular', name: 'Regular', price: event.ticketPrice, remaining: event.maxAttendees - event.attendees }]

  return tiers.map(tier => ({
    ...tier,
    remaining: Math.max(0, tier.remaining - tickets.filter(ticket =>
      ticket.eventId === event.id && ticket.tierId === tier.id && ticket.status !== 'refunded'
    ).length),
  }))
}

export function maxTicketsForEvent(event: HiveEvent) {
  return event.maxTicketsPerBooking ?? 4
}

export function toggleRsvp(event: HiveEvent) {
  const current = snapshot()
  const going = current.rsvps.includes(event.id)
  if (!going && event.attendees + current.rsvps.filter(id => id === event.id).length >= event.maxAttendees) return
  save({ ...current, rsvps: going ? current.rsvps.filter(id => id !== event.id) : [...current.rsvps, event.id] })
}

export function joinWaitlist(event: HiveEvent, tierId: string) {
  const current = snapshot()
  const key = event.id + ':' + tierId
  const tier = event && ticketTiers(event, current.tickets).find(item => item.id === tierId)
  if (!tier || tier.remaining > 0) return
  if (current.waitlist.includes(key)) return
  save({ ...current, waitlist: [...current.waitlist, key] })
}

export function topUpCoins(amount: number) {
  if (!Number.isSafeInteger(amount) || amount <= 0) return
  const current = snapshot()
  save({ ...current, coins: current.coins + amount })
}

export function bookTickets(event: HiveEvent, quantities: Record<string, number>, names: string[], email: string, method: PaymentMethod, isInnerCircle = false) {
  const current = snapshot()
  const tiers = ticketTiers(event, current.tickets, isInnerCircle)
  const count = tiers.reduce((sum, tier) => sum + (quantities[tier.id] ?? 0), 0)
  if (!count || count > maxTicketsForEvent(event) || tiers.some(tier => {
    const quantity = quantities[tier.id] ?? 0
    return !Number.isInteger(quantity) || quantity < 0 || quantity > tier.remaining
  })) {
    return 'Some requested tickets are no longer available. Go back and update your selection.'
  }
  const requested = tiers.flatMap(tier => Array.from({ length: quantities[tier.id] ?? 0 }, () => tier))
  if (requested.length !== names.length || names.some(name => !name.trim())) return 'Add a name for every ticket.'
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return 'Enter a valid email for the tickets.'
  const total = requested.reduce((sum, tier) => sum + tier.price, 0)
  if (method === 'coins' && current.coins < total) return 'You need more coins to complete this booking.'

  const issued: Ticket[] = requested.map((tier, index) => ({
    code: 'HIVE-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
    eventId: event.id,
    tierId: tier.id,
    name: names[index].trim(),
    email: email.trim(),
    paid: tier.price,
    method,
    status: 'active',
  }))
  save({ ...current, tickets: [...current.tickets, ...issued], coins: current.coins - (method === 'coins' ? total : 0) })
  return issued
}

export function canRefund(ticket: Ticket, event: HiveEvent) {
  if (ticket.status !== 'active' || event.refundPolicy === 'none') return false
  const startsAt = new Date(event.date + (/[zZ]|[+-]\d{2}:\d{2}$/.test(event.date) ? '' : '+01:00')).getTime()
  if (Date.now() >= startsAt) return false
  if (event.refundPolicy === 'any') return true
  return Date.now() < startsAt - 48 * 60 * 60 * 1000
}

export function refundTicket(event: HiveEvent, code: string) {
  const current = snapshot()
  const ticket = current.tickets.find(item => item.code === code && item.eventId === event.id)
  if (!ticket || !canRefund(ticket, event)) return false
  save({
    ...current,
    tickets: current.tickets.map(item => item.code === code ? { ...item, status: 'refunded' } : item),
    coins: current.coins + (ticket.method === 'coins' ? ticket.paid : 0),
  })
  return true
}

export function transferTicket(eventId: string, code: string, name: string, email: string) {
  const current = snapshot()
  const ticket = current.tickets.find(item => item.code === code && item.eventId === eventId)
  if (!ticket || ticket.status !== 'active' || !name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return false
  save({
    ...current,
    tickets: current.tickets.map(item => item.code === code ? {
      ...item, status: 'transferred', recipient: name.trim() + ' (' + email.trim() + ')',
    } : item),
  })
  return true
}

export function checkInTicket(eventId: string, code: string) {
  const current = snapshot()
  const ticket = current.tickets.find(item => item.code === code.trim().toUpperCase())
  if (!ticket) return 'Ticket code not found.'
  if (ticket.eventId !== eventId) return 'This ticket is for a different event.'
  if (ticket.status === 'refunded') return 'This ticket was refunded.'
  if (ticket.status === 'transferred') return 'This ticket was transferred.'
  if (ticket.status === 'checked-in') return 'This ticket has already been checked in.'
  save({ ...current, tickets: current.tickets.map(item => item.code === ticket.code ? { ...item, status: 'checked-in' } : item) })
  return ticket.name + ' checked in.'
}
