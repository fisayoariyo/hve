import Link from 'next/link'
import type { EVENTS } from '@/lib/mock-data'
import { formatNumber } from '@/lib/mock-data'
import { HiveButton } from './HiveButton'
import { HiveCard } from './HiveCard'
import { HivePill } from './HivePill'

export function LiveCard({ event, featured = false }: { event: (typeof EVENTS)[number]; featured?: boolean }) {
  return (
    <HiveCard className={featured ? 'flex h-[200px] flex-col justify-between border-0 bg-gradient-to-br from-accent to-media-dark text-on-color' : 'flex h-[150px] w-[250px] shrink-0 snap-start flex-col justify-between border-0 bg-gradient-to-br from-accent to-media-dark text-on-color'}>
      <div className="flex items-center gap-2"><HivePill variant={featured ? 'red' : 'honey'}>Live</HivePill><span className="text-xs">{formatNumber(event.attendees)} watching</span></div>
      <div className="flex items-end justify-between gap-2">
        <div><p className="text-lg font-semibold">{event.artiste}</p><p className="text-sm opacity-80">{event.title}</p></div>
        <HiveButton asChild variant="sm"><Link href={'/events/' + event.id}>Join</Link></HiveButton>
      </div>
    </HiveCard>
  )
}
