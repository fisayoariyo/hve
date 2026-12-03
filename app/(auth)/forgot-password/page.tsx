'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { authApi, getApiErrorMessage } from '@/lib/api'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.forgotPassword({ email: email.trim() })
      setSent(true)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not send reset link.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/login" aria-label="Back to login" className="grid size-11 place-items-center rounded-full border border-line bg-surface">
          <ChevronLeft size={21} />
        </Link>
        <h1 className="text-[21px] font-bold">Forgot password</h1>
      </div>
      <p className="text-[15px] leading-6 text-muted">
        Enter the verified email on your account and we&apos;ll send a reset link (valid for 30 minutes).
      </p>
      <form onSubmit={e => void submit(e)} className="space-y-4">
        <label className="block font-semibold">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
          />
        </label>
        {sent && (
          <p role="status" className="text-sm font-semibold text-good">
            If the account exists and has a verified email, a reset link is on its way.
          </p>
        )}
        {error && <p role="alert" className="text-sm font-semibold text-red">{error}</p>}
        <HiveButton type="submit" disabled={loading} className="w-full text-base">
          {loading ? 'Sending…' : 'Send reset link'}
        </HiveButton>
      </form>
      <p className="text-center text-sm text-muted">
        Remembered it? <Link href="/login" className="font-bold text-accent-deep">Log in</Link>
      </p>
    </div>
  )
}
