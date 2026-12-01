'use client'

import { useDemoList } from '@/lib/use-demo-records'
import { useRouter } from 'next/navigation'
import { usePrototype } from '@/lib/prototype-state'
import { HexAvatar } from './PrototypeSVGs'

export function AdminBackOffice({ initialTab = 'overview' }: { initialTab?: 'overview' | 'kyc' | 'payouts' | 'disputes' | 'reports' }) {
  const { showToast, state, openModal } = usePrototype()
  const router = useRouter()
  const act = (action: () => void) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Try again when online.')
    action()
  }
  const activeTab = initialTab
  const tabLabels = { overview: 'Platform overview', kyc: 'Creator verification', payouts: 'Payouts', disputes: 'Refunds & disputes', reports: 'Moderation reports' }

  const [kycList, setKycList] = useDemoList('overview-kyc', [
    { id: 1, name: 'Funmi Laughs', category: 'Comedian', match: 'NIN match · Bank name match', status: 'Pending' },
    { id: 2, name: 'DJ Kilo', category: 'DJ & Music', match: 'BVN match · Bank name mismatch', status: 'Flagged' },
    { id: 3, name: 'Coach Remi', category: 'Fitness', match: 'NIN match · Bank name match', status: 'Pending' },
  ])

  const [payouts, setPayouts] = useDemoList('overview-payouts', [
    { name: 'Halo House', amount: '₦758,250', date: 'Fri 7 Nov', status: 'Ready' },
    { name: 'Funmi Laughs', amount: '₦549,900', date: 'Fri 7 Nov', status: 'Ready' },
    { name: 'DJ Kilo', amount: '₦212,000', date: 'Held (Bank Mismatch)', status: 'Held' },
  ])

  const [disputes, setDisputes] = useDemoList('overview-disputes', [
    { id: 'D-2041', title: 'Refund request', user: 'Tobi Adeyemi', product: 'Drum Mixing Masterclass (₦25,000)', reason: 'Lesson 4 video would not play on mobile', status: 'Pending' },
    { id: 'D-2042', title: 'Chargeback claim', user: 'Card holder', product: '3,000 coins (₦26,000)', reason: 'Bank says card used without consent', status: 'Evidence needed' },
  ])

  const [reports, setReports] = useDemoList('overview-reports-v2', [
    { community: 'Halo House', comment: '"Buy followers at cheap-likes dot ng"', type: 'Spam · 4 reports', status: 'Pending' },
    { community: 'Vibe Lab', comment: 'Uploaded beat matches a released song', type: 'Copyright · 1 report', status: 'Pending' },
    { community: 'Live Chat (Funmi Laughs)', comment: 'Repeated offensive messages directed at creator', type: 'Harassment · 2 reports', status: 'Pending' },
  ])
  const pendingKyc = kycList.filter(item => item.status === 'Pending' || item.status === 'Flagged').length
  const heldPayouts = payouts.filter(item => item.status === 'Held').length
  const pendingDisputes = disputes.filter(item => item.status === 'Pending' || item.status === 'Evidence needed').length
  const pendingReports = reports.filter(item => item.status === 'Pending').length
  const attentionItems = [
    { label: 'Creators to verify', count: pendingKyc, href: '/admin/verification' },
    { label: 'Refunds and disputes', count: pendingDisputes, href: '/admin/disputes' },
    { label: 'Moderation reports', count: pendingReports, href: '/admin/reports' },
    { label: 'Payouts on hold', count: heldPayouts, href: '/admin/payouts' },
  ]

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold text-muted">Nectrr Hive admin</p>
        <h1 className="text-xl font-extrabold leading-tight text-ink">{tabLabels[activeTab]}</h1>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-surface p-3 border border-line space-y-2">
            <span className="text-xs text-muted font-bold block uppercase tracking-wider">Gross Sales (GMV) This Month</span>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-mono font-extrabold text-ink">₦93.4m</span>
              <span className="text-xs font-extrabold text-good">+15% vs last month</span>
            </div>
            <svg viewBox="0 0 320 100" role="img" aria-label="Weekly GMV rising from 38 to 93 million naira" className="h-52 w-full">
              <polyline points="10,75 53,69 96,61 139,64 182,50 225,40 268,27 310,13" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />
              <line x1="10" y1="90" x2="310" y2="90" stroke="var(--line)" />
            </svg>
            <p className="text-xs text-muted">Weekly GMV, last 8 weeks (₦ millions, example data)</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-surface p-3.5 border border-line space-y-1">
              <span className="text-[11px] text-muted font-bold block">Nectrr Hive revenue</span>
              <span className="text-xl font-mono font-bold text-ink">₦7.1m</span>
              <span className="text-[10px] text-good font-bold block">+13%</span>
            </div>
            <div className="rounded-2xl bg-surface p-3.5 border border-line space-y-1">
              <span className="text-[11px] text-muted font-bold block">Active communities</span>
              <span className="text-xl font-mono font-bold text-ink">312</span>
              <span className="text-[10px] text-accent font-bold block">+41</span>
            </div>
            <div className="rounded-2xl bg-surface p-3.5 border border-line space-y-1">
              <span className="text-[11px] text-muted font-bold block">Paying fans</span>
              <span className="text-xl font-mono font-bold text-ink">18,940</span>
              <span className="text-[10px] text-accent font-bold block">+2,210</span>
            </div>
            <div className="rounded-2xl bg-surface p-3.5 border border-line space-y-1">
              <span className="text-[11px] text-muted font-bold block">Pro and Label</span>
              <span className="text-xl font-mono font-bold text-ink">87</span>
              <span className="text-[10px] text-muted font-bold block">28% of communities</span>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="mb-2 flex items-center justify-between"><b>Needs attention</b><span className="rounded-full bg-red/10 px-2.5 py-1 text-[10px] font-bold text-red">{pendingKyc + pendingDisputes + pendingReports} open</span></div>
            <div className="divide-y divide-line">
              {attentionItems.map(({ label, count, href }) => <button key={href} type="button" onClick={() => router.push(href)} className="flex min-h-11 w-full items-center justify-between text-left text-sm">
                <span>{label}</span><b className="tabular-nums">{count}</b>
              </button>)}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4">
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted">Top communities this month</h3>
            <div className="divide-y divide-line">
              {[
                ['Halo House', 'Producer', '₦842k'],
                ['Funmi Laughs', 'Comedian', '₦611k'],
                ['Coach Remi', 'Fitness', '₦455k'],
              ].map(([name, category, amount]) => <div key={name} className="flex min-h-12 items-center justify-between gap-3">
                <span><b className="block text-sm">{name}</b><span className="text-xs text-muted">{category}</span></span><b className="text-sm tabular-nums">{amount}</b>
              </div>)}
            </div>
          </div>
        </div>
      )}

      {/* KYC TAB */}
      {activeTab === 'kyc' && (
        <div className="space-y-3">
          <p className="text-xs text-muted">Creators must pass national identity and banking verification before payout release:</p>
          {(state.x.empty ? [] : kycList).map((item, idx) => (
            <div key={item.id} className="rounded-2xl bg-surface p-4 border border-line space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HexAvatar size={34} skin="#5A3A22" bg="#FDE7B8" />
                  <div>
                    <h4 className="text-xs font-bold text-ink">{item.name}</h4>
                    <span className="text-[10px] text-muted">{item.category}</span>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                    item.status === 'Approved'
                      ? 'bg-good/15 text-good'
                      : item.status === 'Flagged'
                      ? 'bg-red/15 text-red'
                      : 'bg-honey/15 text-honey'
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <p className="text-xs text-muted font-mono">{item.match}</p>
              {(item.status === 'Pending' || item.status === 'Flagged') && (
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => act(() => {
                      const updated = [...kycList]
                      updated[idx].status = 'Approved'
                      setKycList(updated)
                      showToast(`Approved KYC for ${item.name}!`)
                    })}
                    className="flex-1 h-9 rounded-xl bg-good text-white text-xs font-bold hover:bg-good/90"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => act(() => {
                      const updated = [...kycList]
                      updated[idx].status = 'More info requested'
                      setKycList(updated)
                      showToast(`Requested identity document update from ${item.name}`)
                    })}
                    className="flex-1 h-9 rounded-xl bg-surface border border-line text-xs font-bold text-muted hover:text-ink"
                  >
                    Ask for more
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* PAYOUTS TAB */}
      {activeTab === 'payouts' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-surface p-4 border border-line space-y-1">
              <span className="text-xs text-muted font-bold block">Due Friday</span>
              <span className="text-2xl font-mono font-extrabold text-ink">₦4.82m</span>
              <span className="text-[11px] text-muted">164 creators</span>
            </div>
            <div className="rounded-2xl bg-surface p-4 border border-line space-y-1">
              <span className="text-xs text-muted font-bold block">On hold</span>
              <span className="text-2xl font-mono font-extrabold text-ink">{heldPayouts}</span>
              <span className="text-[11px] text-muted">KYC or new creator</span>
            </div>
          </div>

          <div className="space-y-2">
            {(state.x.empty ? [] : payouts).map((p, idx) => (
              <div key={p.name} className="flex items-center justify-between p-3.5 rounded-2xl border border-line bg-surface">
                <div>
                  <h4 className="text-xs font-bold text-ink">{p.name}</h4>
                  <span className="text-[11px] text-muted">{p.status === 'Held' ? 'Held: bank name mismatch' : p.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-extrabold text-ink">{p.amount}</span>
                  {p.status === 'Held' && (
                    <button
                      onClick={() => act(() => {
                        const updated = [...payouts]
                        updated[idx].status = 'Released'
                        updated[idx].date = 'Released for Friday'
                        setPayouts(updated)
                        showToast(`Released payout for ${p.name}!`)
                      })}
                      className="px-2.5 py-1 rounded-lg bg-accent text-white text-[11px] font-bold hover:bg-accent-deep"
                    >
                      Release
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DISPUTES TAB */}
      {activeTab === 'disputes' && (
        <div className="space-y-3">
          {(state.x.empty ? [] : disputes).map((d) => (
            <div key={d.id} className="rounded-2xl bg-surface p-4 border border-line space-y-2">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-soft px-2.5 py-0.5 text-[10px] font-mono font-bold text-accent-deep">
                  {d.id} · {d.title}
                </span>
                <span className="text-[11px] font-extrabold text-honey">{d.status}</span>
              </div>
              <p className="text-xs font-bold text-ink">{d.product}</p>
              <p className="text-xs text-muted italic">"{d.reason}"</p>
              {(d.status === 'Pending' || d.status === 'Evidence needed') && <div className="flex gap-2 pt-2">
                <button
                  onClick={() => act(() => {
                    const chargeback = /chargeback/i.test(d.title)
                    const decision = chargeback ? 'Won · evidence sent' : 'Refunded'
                    setDisputes(disputes.map(item => item.id === d.id ? { ...item, status: decision } : item))
                    showToast(chargeback ? `Evidence sent for dispute ${d.id}` : `Dispute ${d.id} refunded`)
                  })}
                  className="flex-1 h-9 rounded-xl bg-good text-white text-xs font-bold hover:bg-good/90"
                >
                  {/chargeback/i.test(d.title) ? 'Send evidence' : 'Refund fan'}
                </button>
                <button
                  onClick={() => act(() => {
                    setDisputes(disputes.map(item => item.id === d.id ? { ...item, status: 'Declined' } : item))
                    showToast(`Dispute ${d.id} declined`)
                  })}
                  className="flex-1 h-9 rounded-xl bg-surface border border-line text-xs font-bold text-muted hover:text-ink"
                >
                  Decline
                </button>
              </div>}
            </div>
          ))}
        </div>
      )}

      {/* REPORTS TAB */}
      {activeTab === 'reports' && (
        <div className="space-y-3">
          {(state.x.empty ? [] : reports).map((r, idx) => (
            <div key={idx} className="rounded-2xl bg-surface p-4 border border-line space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink">{r.community}</span>
                <span className="rounded-full bg-red/10 px-2 py-0.5 text-[10px] font-bold text-red">{r.type}</span>
              </div>
              <p className="text-xs bg-page p-2.5 rounded-xl border border-line font-mono">{r.comment}</p>
              {r.status !== 'Pending' && <span className="inline-flex rounded-full bg-good/10 px-2.5 py-1 text-[10px] font-bold text-good">{r.status}</span>}
              {r.status === 'Pending' && <div className="flex gap-2">
                <button
                  onClick={() => act(() => {
                    setReports(reports.map((item, i) => i === idx ? { ...item, status: 'Removed' } : item))
                    showToast('Report resolved: content removed & user flagged')
                  })}
                  className="flex-1 h-9 rounded-xl bg-red text-white text-xs font-bold hover:bg-red/90"
                >
                  Remove Content
                </button>
                <button
                  onClick={() => act(() => {
                    setReports(reports.map((item, i) => i === idx ? { ...item, status: 'Kept' } : item))
                    showToast('Report dismissed')
                  })}
                  className="flex-1 h-9 rounded-xl bg-surface border border-line text-xs font-bold text-muted hover:text-ink"
                >
                  Keep
                </button>
                <button
                  onClick={() => act(() => {
                    setReports(reports.map((item, i) => i === idx ? { ...item, status: 'Warned' } : item))
                    showToast('Member warned; report resolved.')
                  })}
                  className="flex-1 h-9 rounded-xl bg-surface border border-line text-xs font-bold text-muted hover:text-ink"
                >
                  Warn
                </button>
              </div>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
