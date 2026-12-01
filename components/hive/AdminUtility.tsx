'use client'

import { useEffect, useState } from 'react'
import { useDemoList } from '@/lib/use-demo-records'
import { usePrototype } from '@/lib/prototype-state'

type UtilityView = 'search' | 'fraud' | 'audit' | 'settings'
type FraudFlag = { id: string; who: string; details: string; risk: 'High' | 'Medium'; status: string | null }
type AuditEntry = { time: string; actor: string; action: string }
type AdminSettings = {
  fees: { starter: number; pro: number; label: number }
  schedule: string
  minimum: number
  requireId: boolean
  flags: { lives: boolean; coins: boolean; merch: boolean; buzz: boolean; imports: boolean }
}

const INITIAL_FRAUD: FraudFlag[] = [
  { id: 'F-311', who: 'Card ending 4417', details: 'Bought 3,000 coins on 6 accounts in 20 minutes', risk: 'High', status: null },
  { id: 'F-312', who: 'DJ Kilo (creator)', details: 'Bank name doesn’t match ID · 14 refunds this week', risk: 'High', status: null },
  { id: 'F-313', who: 'Account @bigspender22', details: 'Gifts sent only to one creator from new cards', risk: 'Medium', status: null },
]

const INITIAL_AUDIT: AuditEntry[] = [
  { time: '18:02', actor: 'Ada (support)', action: 'Refunded D-2041 · ₦25,000' },
  { time: '17:40', actor: 'System', action: 'Held payout for DJ Kilo · KYC mismatch' },
  { time: '16:15', actor: 'Seun (admin)', action: 'Approved Coach Remi' },
  { time: '14:03', actor: 'Ada (support)', action: 'Removed comment in Halo House' },
  { time: '11:20', actor: 'Seun (admin)', action: 'Changed Pro fee from 8% to 7%' },
  { time: '09:12', actor: 'System', action: 'Daily payouts sent · ₦18.4m' },
]

const INITIAL_SETTINGS: AdminSettings = {
  fees: { starter: 10, pro: 7, label: 5 },
  schedule: 'Weekly (Fridays)',
  minimum: 5000,
  requireId: true,
  flags: { lives: true, coins: true, merch: true, buzz: true, imports: false },
}

const SEARCH_RECORDS = [
  { kind: 'Creator', name: 'Ayo Halo', details: 'Halo House · Label plan · KYC verified', status: 'Verified' },
  { kind: 'Creator', name: 'DJ Kilo', details: 'Kilo Sessions · Pro · payout held', status: 'Needs action' },
  { kind: 'Creator', name: 'Funmi Laughs', details: 'Funmi Laughs · Pro · KYC pending', status: 'Needs action' },
  { kind: 'Community', name: 'Halo House', details: '1,284 members · ₦2.06m/month', status: '' },
  { kind: 'Community', name: 'Coach Remi', details: '2,410 members · ₦1.1m/month', status: '' },
  { kind: 'Fan', name: 'Tobi Adeyemi', details: '@tobi · 6 communities · ₦74,500 spent', status: '' },
  { kind: 'Fan', name: '@bigspender22', details: 'Flagged for review', status: 'Flagged' },
  { kind: 'Order', name: 'SEL-48214', details: 'Halo Drum Kit · ₦12,000 · paid', status: 'Paid' },
]

const TITLES: Record<UtilityView, string> = {
  search: 'Search',
  fraud: 'Fraud flags',
  audit: 'Audit log',
  settings: 'Platform settings',
}

function isAdminSettings(value: unknown): value is AdminSettings {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  const fees = record.fees as Record<string, unknown> | undefined
  const flags = record.flags as Record<string, unknown> | undefined
  return !!fees && !!flags &&
    ['starter', 'pro', 'label'].every(key => typeof fees[key] === 'number' && Number.isFinite(fees[key])) &&
    typeof record.schedule === 'string' &&
    typeof record.minimum === 'number' && Number.isFinite(record.minimum) &&
    typeof record.requireId === 'boolean' &&
    ['lives', 'coins', 'merch', 'buzz', 'imports'].every(key => typeof flags[key] === 'boolean')
}

function readSettings(): AdminSettings {
  if (typeof window === 'undefined') return INITIAL_SETTINGS
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('nectrr-hive.admin.platform-settings.v1') || 'null')
    return isAdminSettings(saved) ? saved : INITIAL_SETTINGS
  } catch (error) {
    console.error('Unable to load saved platform settings.', error)
    return INITIAL_SETTINGS
  }
}

export function AdminUtility({ view }: { view: UtilityView }) {
  const { showToast, state, openModal } = usePrototype()
  const [query, setQuery] = useState('')
  const [fraudFlags, setFraudFlags] = useDemoList('platform-fraud-v1', INITIAL_FRAUD)
  const [auditEntries, setAuditEntries] = useDemoList('platform-audit-v1', INITIAL_AUDIT)
  const [settings, setSettings] = useState<AdminSettings>(INITIAL_SETTINGS)
  useEffect(() => {
    // Load persisted demo settings after hydration to keep server and client markup consistent.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings(readSettings())
  }, [])

  const act = (action: () => void) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Try again when online.')
    action()
  }
  const addAuditEntry = (action: string) => {
    const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())
    setAuditEntries(current => [{ time, actor: 'Seun (admin)', action }, ...current].slice(0, 30))
  }
  const results = (state.x.empty ? [] : SEARCH_RECORDS).filter(record =>
    !query || `${record.kind} ${record.name} ${record.details}`.toLowerCase().includes(query.toLowerCase())
  )

  const updateFee = (key: keyof AdminSettings['fees'], value: number) => {
    setSettings(current => ({ ...current, fees: { ...current.fees, [key]: value } }))
  }
  const updateFlag = (key: keyof AdminSettings['flags'], value: boolean) => {
    setSettings(current => ({ ...current, flags: { ...current.flags, [key]: value } }))
  }
  const saveSettings = () => act(() => {
    const feeValues = Object.values(settings.fees)
    if (feeValues.some(value => !Number.isFinite(value) || value < 0 || value > 30) ||
      !Number.isFinite(settings.minimum) || settings.minimum < 0) {
      showToast('Enter fees from 0–30% and a non-negative minimum payout.')
      return
    }
    try {
      localStorage.setItem('nectrr-hive.admin.platform-settings.v1', JSON.stringify(settings))
    } catch (error) {
      console.error('Unable to save platform settings.', error)
      showToast('Could not save platform settings. Try again.')
      return
    }
    addAuditEntry('Updated platform settings')
    showToast('Platform settings saved · logged to audit')
  })

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold text-muted">Nectrr Hive admin</p>
        <h1 className="text-xl font-extrabold leading-tight text-ink">{TITLES[view]}</h1>
      </div>

      {view === 'search' && (
        <>
          <label className="block">
            <span className="sr-only">Search creators, communities, fans, and orders</span>
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Creators, communities, fans, orders"
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </label>
          {results.length ? (
            <div className="divide-y divide-line rounded-2xl border border-line bg-surface px-3">
              {results.map(record => (
                <button key={`${record.kind}-${record.name}`} type="button" onClick={() => showToast(`Opens ${record.name}`)} className="flex min-h-[62px] w-full items-center gap-2 text-left">
                  <span className="shrink-0 rounded-full bg-soft px-2 py-1 text-[10px] font-semibold text-accent-deep">{record.kind}</span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm text-ink">{record.name}</b>
                    <span className="block truncate text-xs text-muted">{record.details}</span>
                  </span>
                  {record.status && <span className="shrink-0 text-[10px] font-semibold text-muted">{record.status}</span>}
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-5 text-center">
              <b className="text-sm text-ink">No results</b>
              <p className="mt-1 text-xs text-muted">Try a name, @handle, email or order number.</p>
            </div>
          )}
        </>
      )}

      {view === 'fraud' && (
        <div className="space-y-2">
          {(state.x.empty ? [] : fraudFlags).map((flag, index) => (
            <section key={flag.id} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold text-ink">{flag.id} · {flag.who}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{flag.details}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${flag.risk === 'High' ? 'bg-red/10 text-red' : 'bg-honey/15 text-honey'}`}>
                  {flag.risk} risk
                </span>
              </div>
              {flag.status ? (
                <span className="inline-flex rounded-full bg-good/10 px-2.5 py-1 text-[10px] font-bold text-good">{flag.status}</span>
              ) : (
                <div className="flex gap-2">
                  <button type="button" onClick={() => act(() => {
                    setFraudFlags(current => current.map((item, itemIndex) => itemIndex === index ? { ...item, status: 'Frozen and refunded' } : item))
                    addAuditEntry(`Froze account flagged ${flag.id}`)
                    showToast(`${flag.who} frozen and refunded`)
                  })} className="min-h-9 flex-1 rounded-xl bg-accent px-3 text-xs font-bold text-white hover:bg-accent-deep">
                    Freeze
                  </button>
                  <button type="button" onClick={() => act(() => {
                    setFraudFlags(current => current.map((item, itemIndex) => itemIndex === index ? { ...item, status: 'Cleared' } : item))
                    addAuditEntry(`Cleared fraud flag ${flag.id}`)
                    showToast(`${flag.id} cleared`)
                  })} className="min-h-9 flex-1 rounded-xl border border-line bg-surface px-3 text-xs font-bold text-ink hover:bg-soft">
                    Clear
                  </button>
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {view === 'audit' && (
        <>
          <p className="text-xs text-muted">Every staff and system action, newest first.</p>
          <div className="divide-y divide-line rounded-2xl border border-line bg-surface px-3">
            {(state.x.empty ? [] : auditEntries).map((entry, index) => (
              <div key={`${entry.time}-${entry.actor}-${index}`} className="flex min-h-[58px] items-start gap-2 py-3">
                <span className="w-10 shrink-0 pt-0.5 font-mono text-[11px] text-muted">{entry.time}</span>
                <span className="min-w-0">
                  <b className="block text-xs text-ink">{entry.actor}</b>
                  <span className="text-xs text-muted">{entry.action}</span>
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {view === 'settings' && (
        <>
          <section className="space-y-2 rounded-2xl border border-line bg-surface p-4">
            <h2 className="text-sm font-bold text-ink">Fees by plan</h2>
            {(['starter', 'pro', 'label'] as const).map(plan => (
              <label key={plan} className="flex min-h-10 items-center gap-3 text-sm capitalize text-ink">
                <span className="flex-1">{plan}</span>
                <input type="number" min="0" max="30" value={settings.fees[plan]} onChange={event => updateFee(plan, Number(event.target.value))} aria-label={`${plan} fee percentage`} className="h-9 w-20 rounded-lg border border-line bg-surface px-2 text-right text-sm text-ink" />
                <span className="text-muted">%</span>
              </label>
            ))}
          </section>

          <section className="space-y-3 rounded-2xl border border-line bg-surface p-4">
            <h2 className="text-sm font-bold text-ink">Payouts</h2>
            <label className="block text-xs font-medium text-muted">
              Schedule
              <select value={settings.schedule} onChange={event => setSettings(current => ({ ...current, schedule: event.target.value }))} className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink">
                <option>Daily</option>
                <option>Weekly (Fridays)</option>
                <option>Monthly</option>
              </select>
            </label>
            <label className="block text-xs font-medium text-muted">
              Minimum payout (₦)
              <input type="number" min="0" value={settings.minimum} onChange={event => setSettings(current => ({ ...current, minimum: Number(event.target.value) }))} className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink" />
            </label>
            <ToggleRow label="Require ID check before first payout" checked={settings.requireId} onChange={value => setSettings(current => ({ ...current, requireId: value }))} />
          </section>

          <section className="space-y-1 rounded-2xl border border-line bg-surface p-4">
            <h2 className="mb-2 text-sm font-bold text-ink">Features</h2>
            {([
              ['lives', 'Live streams'],
              ['coins', 'Coins and gifts'],
              ['merch', 'Merch'],
              ['buzz', 'Jenny AI coach'],
              ['imports', 'WhatsApp and Telegram import'],
            ] as const).map(([key, label]) => (
              <ToggleRow key={key} label={label} checked={settings.flags[key]} onChange={value => updateFlag(key, value)} />
            ))}
          </section>
          <button type="button" onClick={saveSettings} className="min-h-11 w-full rounded-full bg-accent px-4 text-sm font-bold text-white hover:bg-accent-deep">
            Save · logged to audit
          </button>
        </>
      )}
    </div>
  )
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm text-ink">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} className="size-4 accent-[var(--accent)]" />
    </label>
  )
}
