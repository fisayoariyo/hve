'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { authApi, getApiErrorMessage } from '@/lib/api'

function ResetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [token, setToken] = useState(searchParams.get('token') ?? '')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.resetPassword({ token: token.trim(), new_password: newPassword })
      setDone(true)
      setTimeout(() => router.replace('/login'), 1500)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not reset password.'))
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
        <h1 className="text-[21px] font-bold">Set a new password</h1>
      </div>
      <p className="text-[15px] leading-6 text-muted">
        Choose a new password (8–128 characters). Every device will be signed out.
      </p>
      <form onSubmit={e => void submit(e)} className="space-y-4">
        {!searchParams.get('token') && (
          <label className="block font-semibold">
            Reset token
            <input
              type="text"
              required
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="Paste token from email"
              className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
            />
          </label>
        )}
        <label className="block font-semibold">
          New password
          <input
            type="password"
            required
            minLength={8}
            maxLength={128}
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            autoComplete="new-password"
            className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
          />
        </label>
        {done && (
          <p role="status" className="text-sm font-semibold text-good">
            Password changed! Redirecting to log in…
          </p>
        )}
        {error && <p role="alert" className="text-sm font-semibold text-red">{error}</p>}
        <HiveButton type="submit" disabled={loading || done} className="w-full text-base">
          {loading ? 'Updating…' : 'Update password'}
        </HiveButton>
      </form>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-sm text-muted">Loading…</div>}>
      <ResetPasswordContent />
    </Suspense>
  )
}
