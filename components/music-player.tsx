'use client'

import { useMusicPlayer } from '@/lib/music-player-context'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, ChevronUp } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { formatDuration } from '@/lib/mock-data'

export function MusicPlayer({ className }: { className?: string } = {}) {
  const { currentTrack, isPlaying, progress, volume, togglePlay, setProgress, setVolume, nextTrack, prevTrack } = useMusicPlayer()
  const [expanded, setExpanded] = useState(false)

  if (!currentTrack) return null

  return (
    <div className={cn('fixed bottom-0 left-0 right-0 z-50 border-t border-line bg-surface text-ink', className)}>
      <div className="max-w-screen-xl mx-auto px-4 py-2 flex items-center gap-4">
        <div className="flex items-center gap-3 min-w-0 w-[30%]">
          <div className="relative w-10 h-10 rounded overflow-hidden flex-shrink-0 bg-muted">
            <Image src={currentTrack?.coverArt ?? ''} alt={currentTrack?.title ?? 'Track'} fill className="object-cover" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{currentTrack?.title ?? 'Unknown'}</p>
            <p className="text-xs text-muted-foreground truncate">{currentTrack?.artiste ?? 'Unknown'}</p>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 flex-1">
          <div className="flex items-center gap-4">
            <button onClick={prevTrack} className="text-muted-foreground hover:text-foreground transition-colors"><SkipBack size={18} /></button>
            <button onClick={togglePlay} className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:scale-105 transition-transform">
              {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
            </button>
            <button onClick={nextTrack} className="text-muted-foreground hover:text-foreground transition-colors"><SkipForward size={18} /></button>
          </div>
          <div className="flex items-center gap-2 w-full max-w-md">
            <span className="text-[10px] text-muted-foreground font-mono">{formatDuration(Math.floor((progress / 100) * (currentTrack?.duration ?? 0)))}</span>
            <input type="range" min={0} max={100} value={progress} onChange={(e: any) => setProgress(Number(e.target.value))} className="flex-1 h-1 rounded-full appearance-none bg-muted cursor-pointer progress-bar [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary" />
            <span className="text-[10px] text-muted-foreground font-mono">{formatDuration(currentTrack?.duration ?? 0)}</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 w-[20%] justify-end">
          <button onClick={() => setVolume(volume > 0 ? 0 : 80)} className="text-muted-foreground hover:text-foreground">
            {volume > 0 ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <input type="range" min={0} max={100} value={volume} onChange={(e: any) => setVolume(Number(e.target.value))} className="w-24 h-1 rounded-full appearance-none bg-muted cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary" />
        </div>
      </div>
    </div>
  )
}
