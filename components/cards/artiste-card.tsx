'use client'

import Image from 'next/image'
import Link from 'next/link'
import { BadgeCheck, Users } from 'lucide-react'
import { formatNumber } from '@/lib/mock-data'

interface ArtisteCardProps {
  artiste: { slug: string; name: string; genre: string; image: string; coverImage: string; verified?: boolean; followers: number }
}

export function ArtisteCard({ artiste }: ArtisteCardProps) {
  return (
    <Link href={`/${artiste?.slug ?? ''}`} className="group block">
      <div className="bg-card rounded-xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all hover:shadow-lg hover:shadow-primary/5">
        <div className="relative aspect-[2/1] bg-muted">
          <Image src={artiste?.coverImage ?? ''} alt={artiste?.name ?? ''} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent" />
          <div className="absolute bottom-3 left-3 right-3">
            <div className="flex items-center gap-2">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-primary bg-muted">
                <Image src={artiste?.image ?? ''} alt={artiste?.name ?? ''} fill className="object-cover" />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-semibold text-white">{artiste?.name ?? ''}</span>
                  {artiste?.verified && <BadgeCheck size={14} className="text-primary" />}
                </div>
                <span className="text-xs text-gray-300">{artiste?.genre ?? ''}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="p-3 flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users size={12} />
            <span>{formatNumber(artiste?.followers ?? 0)} followers</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
