'use client'

import Image from 'next/image'
import { Play, Pause } from 'lucide-react'
import { useMusicPlayer } from '@/lib/music-player-context'
import type { TRACKS } from '@/lib/mock-data'
import { HiveCard } from './HiveCard'
import { HivePill } from './HivePill'
import { HiveButton } from './HiveButton'

type Track = (typeof TRACKS)[number]
const tiers: Record<string, string> = { public: 'Public', 'fan-club': 'Fan Club', 'inner-circle': 'Inner Circle' }

export function TrackRow({ track }: { track: Track }) {
  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusicPlayer()
  const current = currentTrack?.id === track.id
  const playing = current && isPlaying
  return (
    <HiveCard className="flex items-center gap-3 p-2.5">
      <span className="relative size-12 shrink-0 overflow-hidden rounded-avatar bg-line"><Image src={track.coverArt} alt="" fill sizes="48px" className="object-cover" /></span>
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{track.title}</p><p className="truncate text-xs text-muted">{track.artiste}</p></div>
      <HivePill variant={track.accessLevel === 'inner-circle' ? 'honey' : 'default'}>{tiers[track.accessLevel]}</HivePill>
      <HiveButton type="button" variant="icon" aria-label={(playing ? 'Pause ' : 'Play ') + track.title} onClick={() => current ? togglePlay() : playTrack(track)}>{playing ? <Pause size={17} /> : <Play size={17} />}</HiveButton>
    </HiveCard>
  )
}
