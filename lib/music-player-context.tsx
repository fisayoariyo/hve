'use client'

import React, { createContext, useContext, useState, useCallback } from 'react'

export interface Track {
  id: string
  title: string
  artiste: string
  artisteSlug: string
  coverArt: string
  duration: number
  audioUrl?: string
}

interface MusicPlayerState {
  currentTrack: Track | null
  isPlaying: boolean
  progress: number
  volume: number
  queue: Track[]
  playTrack: (track: Track) => void
  togglePlay: () => void
  setProgress: (p: number) => void
  setVolume: (v: number) => void
  nextTrack: () => void
  prevTrack: () => void
}

const MusicPlayerContext = createContext<MusicPlayerState | null>(null)

export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [volume, setVolume] = useState(80)
  const [queue, setQueue] = useState<Track[]>([])

  const playTrack = useCallback((track: Track) => {
    setCurrentTrack(track)
    setIsPlaying(true)
    setProgress(0)
  }, [])

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), [])
  const nextTrack = useCallback(() => {
    if (queue?.length > 0) {
      const idx = queue.findIndex((t: Track) => t?.id === currentTrack?.id)
      if (idx < (queue?.length ?? 0) - 1) {
        setCurrentTrack(queue[idx + 1] ?? null)
        setProgress(0)
      }
    }
  }, [queue, currentTrack])
  const prevTrack = useCallback(() => {
    if (queue?.length > 0) {
      const idx = queue.findIndex((t: Track) => t?.id === currentTrack?.id)
      if (idx > 0) {
        setCurrentTrack(queue[idx - 1] ?? null)
        setProgress(0)
      }
    }
  }, [queue, currentTrack])

  return (
    <MusicPlayerContext.Provider
      value={{ currentTrack, isPlaying, progress, volume, queue, playTrack, togglePlay, setProgress, setVolume, nextTrack, prevTrack }}
    >
      {children}
    </MusicPlayerContext.Provider>
  )
}

export function useMusicPlayer() {
  const ctx = useContext(MusicPlayerContext)
  if (!ctx) throw new Error('useMusicPlayer must be used within MusicPlayerProvider')
  return ctx
}
