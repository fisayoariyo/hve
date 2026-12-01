'use client'

import { useState, type FormEvent } from 'react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveField } from '@/components/hive/HiveField'

type ScanResult = { valid: boolean; title: string; message: string }
type RecentCheckIn = { name: string; detail: string; valid: boolean }

export function CreatorCheckIn({ onBack }: { onBack: () => void }) {
  const [checkedIn, setCheckedIn] = useState(3)
  const [code, setCode] = useState('')
  const [result, setResult] = useState<ScanResult | null>(null)
  const [validCodeUsed, setValidCodeUsed] = useState(false)
  const [recent, setRecent] = useState<RecentCheckIn[]>([])

  const checkCode = (value: string) => {
    const ticketCode = value.trim().toUpperCase()
    if (!ticketCode) {
      setResult({ valid: false, title: 'No code', message: 'Type the code under the QR.' })
    } else if (ticketCode === 'SEL-EV3-1037' && !validCodeUsed) {
      setValidCodeUsed(true)
      setCheckedIn(count => count + 1)
      setRecent(entries => [{ name: 'Kemi Bello', detail: 'Regular', valid: true }, ...entries])
      setResult({ valid: true, title: 'Valid ticket', message: 'Kemi Bello · Regular' })
    } else if (ticketCode === 'SEL-EV3-1037' || ticketCode === 'SEL-EV3-1000') {
      setRecent(entries => [{ name: 'Kay Martins', detail: 'Already used', valid: false }, ...entries])
      setResult({ valid: false, title: 'Already used', message: 'This ticket was checked in earlier.' })
    } else if (/^SEL-EV[124]-/.test(ticketCode)) {
      setRecent(entries => [{ name: ticketCode, detail: 'Not for this event', valid: false }, ...entries])
      setResult({ valid: false, title: 'Not for this event', message: 'This ticket is for a different event.' })
    } else {
      setRecent(entries => [{ name: ticketCode, detail: 'Not found', valid: false }, ...entries])
      setResult({ valid: false, title: 'Not found', message: 'No ticket with this code. Check for typos.' })
    }
    setCode('')
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    checkCode(code)
  }

  const simulate = (scenario: 'valid' | 'used' | 'wrong') => {
    if (scenario === 'valid') checkCode('SEL-EV3-1037')
    else if (scenario === 'used') checkCode('SEL-EV3-1000')
    else checkCode('SEL-EV1-4321')
  }

  return (
    <div className="space-y-4 py-6">
      <header className="flex items-center gap-3">
        <HiveButton variant="ghost" className="h-btn-sm shrink-0" onClick={onBack}>Back</HiveButton>
        <div className="min-w-0">
          <h1 className="text-xl font-bold">Check in</h1>
          <p className="truncate text-sm text-muted">Studio day in Surulere · 22 Nov</p>
        </div>
      </header>

      <HiveCard className="space-y-3 bg-ink p-5 text-white">
        <p><b className="text-2xl tabular-nums">{checkedIn}</b>{' '}<span className="text-sm text-white/75">of 42 checked in</span></p>
        <div
          role="progressbar"
          aria-label="Guests checked in"
          aria-valuemin={0}
          aria-valuemax={42}
          aria-valuenow={checkedIn}
          className="h-2 overflow-hidden rounded-full bg-white/20"
        ><div className="h-full rounded-full bg-good" style={{ width: `${checkedIn / 42 * 100}%` }} /></div>
      </HiveCard>

      {result
        ? <HiveCard role="status" className={`space-y-1 p-4 ${result.valid ? 'border-good bg-good/10' : 'border-red bg-red/10'}`}>
          <b className="text-lg">{result.valid ? '✓ ' : '✕ '}{result.title}</b>
          <p className="text-sm">{result.message}</p>
        </HiveCard>
        : <HiveCard className="space-y-2 p-5 text-center">
          <b>Point the camera at a ticket</b>
          <p className="text-sm text-muted">The prototype can&apos;t open the camera. Use the sample scans or type a code.</p>
        </HiveCard>}

      <form onSubmit={submit} className="flex items-end gap-2">
        <HiveField label="Ticket code" value={code} onChange={event => setCode(event.target.value)} placeholder="Type a ticket code" className="min-w-0 flex-1" />
        <HiveButton type="submit" className="shrink-0">Check in</HiveButton>
      </form>

      <section className="space-y-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">Try a sample scan</h2>
        <div className="flex flex-wrap gap-2">
          <HiveButton variant="ghost" className="h-btn-sm" onClick={() => simulate('valid')}>Valid ticket</HiveButton>
          <HiveButton variant="ghost" className="h-btn-sm" onClick={() => simulate('used')}>Already used</HiveButton>
          <HiveButton variant="ghost" className="h-btn-sm" onClick={() => simulate('wrong')}>Wrong event</HiveButton>
        </div>
      </section>

      <HiveCard className="space-y-2 p-4">
        <h2 className="font-bold">Recent</h2>
        {recent.length
          ? <div className="divide-y divide-line">{recent.slice(0, 6).map((entry, index) => <div key={`${entry.name}-${index}`} className="flex min-h-12 items-center gap-3 py-2">
            <span className="min-w-0 flex-1"><b className="block truncate text-sm">{entry.name}</b><span className="text-xs text-muted">{entry.detail}</span></span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${entry.valid ? 'bg-good/10 text-good' : 'bg-red/10 text-red'}`}>{entry.valid ? 'In' : 'Refused'}</span>
          </div>)}</div>
          : <p className="text-sm text-muted">Nobody checked in yet on this phone.</p>}
      </HiveCard>

      <p className="text-xs text-muted">Works with bad signal. Check-ins sync when you&apos;re back online, so two doors can scan at once.</p>
    </div>
  )
}
