'use client'

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts'
import { FAN_GROWTH_DATA } from '@/lib/mock-data'

export default function GrowthChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={FAN_GROWTH_DATA} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
        <XAxis dataKey="month" tickLine={false} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
        <YAxis tickLine={false} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v: number) => `${(v / 1000).toFixed(1)}K`} />
        <Tooltip contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12, color: 'var(--ink)' }} />
        <Line type="monotone" dataKey="followers" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
        <Line type="monotone" dataKey="members" stroke="var(--honey)" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
