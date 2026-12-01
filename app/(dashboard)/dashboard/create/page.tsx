'use client'
import { HiveCard } from '@/components/hive/HiveCard'

import Link from 'next/link'
import { BarChart3, BookOpen, Mail, MessageSquare, Radio, Shirt, ShoppingBag } from 'lucide-react'

const CREATE_ITEMS = [
  { label: 'Post', desc: 'Text, audio, video or images', icon: MessageSquare, href: '/dashboard/community?tab=posts', color: 'text-primary' },
  { label: 'Poll', desc: 'Let fans vote on what you make', icon: BarChart3, href: '/dashboard/community?tab=polls', color: 'text-honey' },
  { label: 'Product', desc: 'Music, kits, presets, tickets', icon: ShoppingBag, href: '/dashboard/store?new=product', color: 'text-accent-deep' },
  { label: 'Masterclass', desc: 'Lessons with drip release', icon: BookOpen, href: '/dashboard/store?new=masterclass', color: 'text-good' },
  { label: 'Go live', desc: 'Live session with gifting', icon: Radio, href: '/dashboard/live', color: 'text-red' },
  { label: 'Merch', desc: 'Printed and shipped by Shipbubble', icon: Shirt, href: '/dashboard/store?new=merch', color: 'text-accent' },
  { label: 'Email', desc: 'Send a broadcast to your fans', icon: Mail, href: '/dashboard/marketing', color: 'text-accent-deep' },
]

export default function CreateHubPage() {
  return (
    <div className="py-6">
      <h1 className="font-display text-2xl font-bold mb-1">Create</h1>
      <p className="text-sm text-muted mb-6">What would you like to create?</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {CREATE_ITEMS.map((item: any) => (
          <Link key={item.label} href={item.href} className="block group">
            <HiveCard className="p-5 hover:border-primary/30 transition-all h-full">
              <item.icon className={`size-10 rounded-full bg-soft p-2 mb-3 ${item.color}`} />
              <h3 className="font-semibold">{item.label}</h3>
              <p className="text-xs text-muted mt-1">{item.desc}</p>
            </HiveCard>
          </Link>
        ))}
      </div>
      <HiveCard className="mt-4 p-4">
        <h2 className="mb-2 font-semibold">Scheduled</h2>
        <div className="divide-y divide-line text-sm">
          <div className="flex min-h-11 items-center gap-3"><span className="rounded-full bg-soft px-3 py-1 text-xs font-bold">Fri 6pm</span><span>Making of the album · part 4</span></div>
          <div className="flex min-h-11 items-center gap-3"><span className="rounded-full bg-soft px-3 py-1 text-xs font-bold">Sat 8pm</span><span>Listening party (live)</span></div>
        </div>
      </HiveCard>
    </div>
  )
}
