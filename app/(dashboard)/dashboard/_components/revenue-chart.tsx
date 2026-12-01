'use client'

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts'
import { REVENUE_DATA } from '@/lib/mock-data'

export default function RevenueChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={REVENUE_DATA} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
        <XAxis dataKey="month" tickLine={false} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
        <YAxis tickLine={false} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`} />
        <Tooltip formatter={(value: number) => [`\u20A6${(value ?? 0).toLocaleString('en-NG')}`, '']} contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, fontSize: 12, color: 'var(--ink)' }} />
        <Area type="monotone" dataKey="memberships" stackId="1" fill="var(--honey)" stroke="var(--honey)" fillOpacity={0.3} />
        <Area type="monotone" dataKey="music" stackId="1" fill="var(--accent)" stroke="var(--accent)" fillOpacity={0.3} />
        <Area type="monotone" dataKey="merch" stackId="1" fill="var(--good)" stroke="var(--good)" fillOpacity={0.3} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
