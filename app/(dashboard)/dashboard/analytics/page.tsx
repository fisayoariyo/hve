'use client'

import { useState } from 'react'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveChip } from '@/components/hive/HiveChip'

const ranges = ['30d', '6m', '12m'] as const
type Range = (typeof ranges)[number]

const revenue: Record<Range, { labels: string[]; values: number[] }> = {
  '30d': { labels: ['W1', 'W2', 'W3', 'W4'], values: [180, 195, 210, 258] },
  '6m': { labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'], values: [0.52, 0.58, 0.63, 0.69, 0.71, 0.84] },
  '12m': { labels: ['D', 'J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N'], values: [0.28, 0.31, 0.34, 0.38, 0.42, 0.47, 0.52, 0.58, 0.63, 0.69, 0.71, 0.84] },
}

const retention = [
  ['Jun', [100, 82, 74, 70, 68, 66]],
  ['Jul', [100, 85, 77, 73, 71]],
  ['Aug', [100, 84, 79, 75]],
  ['Sep', [100, 88, 81]],
  ['Oct', [100, 87]],
  ['Nov', [100]],
] as const

const funnel = [
  ['Saw your join page', 31200],
  ['Started joining', 2480],
  ['Joined', 1284],
  ['Upgraded to Inner Circle', 411],
] as const

const sources = [
  ['Instagram bio link', 44],
  ['WhatsApp shares', 27],
  ['X (Twitter)', 12],
  ['Selar store', 10],
  ['Direct', 7],
] as const

const topPosts = [
  ['Lagos Light demo v3', 'Inner Circle drop', '214 likes · 38 replies'],
  ['Beat battle results', 'Wins', '180 likes · 64 replies'],
  ['How I mix 808s', 'Studio Q&A', '151 likes · 22 replies'],
] as const

const naira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`

export default function AnalyticsPage() {
  const [range, setRange] = useState<Range>('30d')
  const chart = revenue[range]
  const maxRevenue = Math.max(...chart.values)

  return (
    <div className="space-y-4 py-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Analytics</h1>
        <div className="mt-3 flex gap-2" role="group" aria-label="Analytics reporting period">
          {ranges.map(option => <HiveChip key={option} active={range === option} onClick={() => setRange(option)}>{option === '30d' ? '30 days' : option === '6m' ? '6 months' : '12 months'}</HiveChip>)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <HiveCard><p className="text-xs text-muted">Earnings this month</p><p className="mt-1 text-xl font-bold tabular-nums">{naira(842500)}</p><p className="mt-1 text-xs font-semibold text-good">+18% vs last month</p></HiveCard>
        <HiveCard><p className="text-xs text-muted">Paid members</p><p className="mt-1 text-xl font-bold tabular-nums">411</p><p className="mt-1 text-xs font-semibold text-good">+37 this month</p></HiveCard>
        <HiveCard><p className="text-xs text-muted">New members</p><p className="mt-1 text-xl font-bold tabular-nums">86</p><p className="mt-1 text-xs font-semibold text-good">+14 vs last month</p></HiveCard>
        <HiveCard><p className="text-xs text-muted">Join page conversion</p><p className="mt-1 text-xl font-bold tabular-nums">4.1%</p><p className="mt-1 text-xs font-semibold text-red">−0.2 pts</p></HiveCard>
      </div>

      <HiveCard>
        <h2 className="font-semibold">{range === '30d' ? 'Revenue by week' : 'Monthly revenue'}</h2>
        <div role="img" aria-label={`${range === '30d' ? 'Weekly' : 'Monthly'} revenue chart`} className="mt-4 flex h-48 items-end justify-around gap-2 border-b border-line px-1">
          {chart.values.map((amount, index) => {
            const height = Math.max(12, Math.round(amount / maxRevenue * 140))
            const value = range === '30d' ? `₦${amount}k` : `₦${amount.toFixed(2)}m`
            return <div key={`${chart.labels[index]}-${index}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] text-muted">{value}</span>
              <div className="w-full max-w-10 rounded-t-md bg-accent" style={{ height }} />
              <span className="text-[10px] text-muted">{chart.labels[index]}</span>
            </div>
          })}
        </div>
      </HiveCard>

      <HiveCard>
        <h2 className="font-semibold">How many stay</h2>
        <p className="mt-1 text-xs text-muted">% of each month&apos;s new paying members still paying</p>
        <div className="mt-3 grid grid-cols-[36px_repeat(6,minmax(0,1fr))] gap-1 text-center text-[10px] sm:gap-2">
          <span />
          {['M0', 'M1', 'M2', 'M3', 'M4', 'M5'].map(month => <span key={month} className="text-muted">{month}</span>)}
          {retention.map(([month, values]) => <div key={month} className="contents">
            <span className="self-center text-muted">{month}</span>
            {Array.from({ length: 6 }, (_, index) => {
              const value = values[index]
              return value === undefined
                ? <span key={index} className="h-8 rounded-md bg-page" />
                : <span key={index} className="grid h-8 place-items-center rounded-md" style={{ backgroundColor: `color-mix(in srgb, var(--accent) ${Math.round((value - 55) * 2)}%, var(--surface))` }}>{value}%</span>
            })}
          </div>)}
        </div>
      </HiveCard>

      <HiveCard className="space-y-4">
        <div><h2 className="font-semibold">From visit to paying member</h2><p className="mt-1 text-xs text-muted">Follow the path from your join page to a paid membership.</p></div>
        {funnel.map(([label, count], index) => <div key={label}>
          <div className="flex items-center gap-2 text-sm"><span className="flex-1">{label}</span><strong className="tabular-nums">{count.toLocaleString('en-NG')}</strong>{index > 0 && <span className="w-10 text-right text-xs text-muted">{Math.round(count / funnel[index - 1][1] * 100)}%</span>}</div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-page"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(2, count / funnel[0][1] * 100)}%` }} /></div>
        </div>)}
        <p className="text-xs text-muted">Biggest drop: page to checkout. Try a shorter join page or a free trial.</p>
      </HiveCard>

      <HiveCard className="space-y-3">
        <h2 className="font-semibold">Where new members come from</h2>
        {sources.map(([label, percent]) => <div key={label} className="flex items-center gap-3 text-sm">
          <span className="flex-1">{label}</span><div className="h-2 w-24 overflow-hidden rounded-full bg-page"><div className="h-full rounded-full bg-accent" style={{ width: `${percent * 2}%` }} /></div><strong className="w-10 text-right tabular-nums">{percent}%</strong>
        </div>)}
      </HiveCard>

      <HiveCard>
        <h2 className="font-semibold">Posts that worked</h2>
        <div className="mt-2 divide-y divide-line">
          {topPosts.map(([title, space, stats]) => <div key={title} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{title}</p><p className="text-xs text-muted">{space}</p></div><span className="shrink-0 text-right text-xs text-muted">{stats}</span>
          </div>)}
        </div>
      </HiveCard>
    </div>
  )
}
