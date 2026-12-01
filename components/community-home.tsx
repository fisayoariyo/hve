import Image from 'next/image'
import Link from 'next/link'
import { EVENTS, formatNumber } from '@/lib/mock-data'

export function CommunityAvatar({ image }: { image: string }) {
  return (
    <span className="relative block size-11 shrink-0 overflow-hidden rounded-full bg-muted">
      <Image src={image} alt="" fill sizes="44px" className="object-cover" />
    </span>
  )
}

export function LiveCommunities() {
  const liveEvents = EVENTS.filter(event => event.status === 'live')

  if (!liveEvents.length) return null

  return (
    <section className="space-y-3" aria-label="Live now">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg font-bold">Live now</h2>
        <Link href="/live" className="inline-flex min-h-11 items-center text-sm font-bold text-primary">Watch</Link>
      </div>
      <div className="flex snap-x gap-3 overflow-x-auto pb-1">
        {liveEvents.map(event => (
          <Link key={event.id} href={`/events/${event.id}`} className="flex min-h-36 w-64 shrink-0 snap-start flex-col justify-between gap-5 rounded-2xl bg-gradient-to-br from-[#3a7df6] to-[#14203a] p-4 text-white sm:w-80">
            <span className="self-start rounded-full bg-black/50 px-2.5 py-1 text-xs font-bold">
              LIVE · {formatNumber(event.attendees)} watching
            </span>
            <div>
              <p className="font-bold">{event.title}</p>
              <p className="text-sm text-white/90">{event.artiste}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
