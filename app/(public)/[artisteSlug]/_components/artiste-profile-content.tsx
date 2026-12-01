'use client'

import Image from 'next/image'
import Link from 'next/link'
import { BadgeCheck, Users, Disc3, Crown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ARTISTES, TRACKS, EVENTS, formatNumber } from '@/lib/mock-data'
import { TrackCard } from '@/components/cards/track-card'
import { EventCard } from '@/components/cards/event-card'

export function ArtisteProfileContent({ slug }: { slug: string }) {
  const artiste = ARTISTES.find((a: any) => a?.slug === slug) ?? ARTISTES[0]
  const tracks = TRACKS.filter((t: any) => t?.artisteSlug === slug)
  const events = EVENTS.filter((e: any) => e?.artisteSlug === slug)
  const displayTracks = tracks?.length > 0 ? tracks : TRACKS.slice(0, 4)

  return (
    <div>
      <div className="relative h-64 sm:h-80 bg-muted">
        <Image src={artiste?.coverImage ?? ''} alt={artiste?.name ?? ''} fill className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      </div>
      <div className="max-w-[1200px] mx-auto px-4 -mt-20 relative">
        <div className="flex flex-col sm:flex-row items-start gap-6 mb-8">
          <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-background bg-muted">
            <Image src={artiste?.image ?? ''} alt={artiste?.name ?? ''} fill className="object-cover" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-3xl font-bold">{artiste?.name ?? ''}</h1>
              {artiste?.verified && <BadgeCheck size={22} className="text-primary" />}
            </div>
            <p className="text-primary text-sm mt-1">{artiste?.genre ?? ''}</p>
            <p className="text-sm text-muted-foreground mt-2 max-w-lg">{artiste?.bio ?? ''}</p>
            <div className="flex items-center gap-6 mt-4 text-sm">
              <span className="flex items-center gap-1"><Users size={14} className="text-muted-foreground" /> {formatNumber(artiste?.followers ?? 0)} followers</span>
              <span className="flex items-center gap-1"><Disc3 size={14} className="text-muted-foreground" /> {formatNumber(artiste?.totalPlays ?? 0)} plays</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild><Link href={'/login?next=' + encodeURIComponent('/' + slug + '/hive')}>Join community</Link></Button>
            <Button asChild variant="outline"><Link href={`/${slug}/community`}><Crown size={14} className="mr-2" /> View membership</Link></Button>
          </div>
        </div>
        <div className="mb-8">
          <h2 className="font-display text-xl font-bold mb-4">Music</h2>
          <div className="bg-card rounded-xl border border-border/50 divide-y divide-border/50">
            {displayTracks.map((t: any) => <TrackCard key={t.id} track={t} showArtiste={tracks?.length === 0} />)}
          </div>
        </div>
        {(events?.length ?? 0) > 0 && (
          <div className="mb-8">
            <h2 className="font-display text-xl font-bold mb-4">Upcoming Events</h2>
            <div className="grid sm:grid-cols-2 gap-4">{events.map((e: any) => <EventCard key={e.id} event={e} />)}</div>
          </div>
        )}
        <div className="bg-card rounded-xl border border-border/50 p-8 text-center mb-12">
          <Crown className="w-10 h-10 text-primary mx-auto mb-3" />
          <h3 className="font-display text-xl font-bold">Join {artiste?.name ?? ''}&apos;s Hive</h3>
          <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">Get exclusive releases, join listening parties, and connect with other fans.</p>
          <Button asChild className="mt-4"><Link href={`/${slug}/community`}>View Community</Link></Button>
        </div>
      </div>
    </div>
  )
}
