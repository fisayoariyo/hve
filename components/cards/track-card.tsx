'use client'

import Image from 'next/image'
import { Play, Lock } from 'lucide-react'
import { useMusicPlayer } from '@/lib/music-player-context'
import { formatDuration, formatNumber } from '@/lib/mock-data'

interface TrackCardProps {
  track: { id: string; title: string; artiste: string; artisteSlug: string; coverArt: string; duration: number; plays?: number; accessLevel?: string }
  showArtiste?: boolean
  compact?: boolean
  artwork?: boolean
}

export function TrackCard({ track, showArtiste = true, compact = false, artwork = false }: TrackCardProps) {
  const { playTrack, currentTrack } = useMusicPlayer()
  const isActive = currentTrack?.id === track?.id

  const play = () => playTrack({ id: track?.id ?? '', title: track?.title ?? '', artiste: track?.artiste ?? '', artisteSlug: track?.artisteSlug ?? '', coverArt: track?.coverArt ?? '', duration: track?.duration ?? 0 })

  if (artwork) {
    return (
      <button type="button" onClick={play} className="group block w-full space-y-1 text-left hover:text-primary" aria-label={`Play ${track.title}`}>
        <span className="relative block aspect-square overflow-hidden rounded-xl bg-muted">
          <Image src={track.coverArt} alt="" fill sizes="144px" className="object-cover" />
          <span className="absolute bottom-2 right-2 grid size-8 place-items-center rounded-full bg-black/70 text-white">
            <Play size={14} aria-hidden="true" />
          </span>
        </span>
        <span className="block text-sm font-bold">{track.title}</span>
        <span className="block text-xs text-muted-foreground">{track.artiste}</span>
      </button>
    )
  }

  return (
    <div onClick={play} className={`group flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${isActive ? 'bg-primary/10' : 'hover:bg-accent'}`}>
      <div className="relative w-10 h-10 rounded overflow-hidden flex-shrink-0 bg-muted">
        <Image src={track?.coverArt ?? ''} alt={track?.title ?? 'Track'} fill className="object-cover" />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Play size={14} className="text-white" />
        </div>
        {track?.accessLevel && track.accessLevel !== 'public' && (
          <div className="absolute top-0.5 right-0.5"><Lock size={8} className="text-primary" /></div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${isActive ? 'text-primary' : ''}`}>{track?.title ?? 'Unknown'}</p>
        {showArtiste && <p className="text-xs text-muted-foreground truncate">{track?.artiste ?? ''}</p>}
      </div>
      {!compact && <span className="text-xs text-muted-foreground hidden sm:block">{formatNumber(track?.plays ?? 0)} plays</span>}
      <span className="text-xs text-muted-foreground font-mono">{formatDuration(track?.duration ?? 0)}</span>
    </div>
  )
}
