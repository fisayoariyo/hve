'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { HiveButton } from '@/components/hive/HiveButton'
import { authApi, getApiErrorMessage } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const { setUser } = useHiveAuth()
  const token = searchParams.get('token') ?? ''
  const [status, setStatus] = useState<'idle' | 'verifying' | 'verified' | 'error'>(
    token ? 'verifying' : 'idle'
  )
  const [manualToken, setManualToken] = useState(token)
  const [error, setError] = useState('')

  const verify = async (tok: string) => {
    setStatus('verifying')
    setError('')
    try {
      const updated = await authApi.verifyEmail({ token: tok.trim() })
      setUser(updated)
      setStatus('verified')
    } catch (err) {
      setStatus('error')
      setError(getApiErrorMessage(err, 'Verification link is invalid or expired.'))
    }
  }

  useEffect(() => {
    if (!token) return
    let active = true
    authApi
      .verifyEmail({ token: token.trim() })
      .then(updated => {
        if (!active) return
        setUser(updated)
        setStatus('verified')
      })
      .catch(err => {
        if (!active) return
        setStatus('error')
        setError(getApiErrorMessage(err, 'Verification link is invalid or expired.'))
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  return (
    <div className="space-y-4">
      <h1 className="text-[21px] font-bold">Verify your email</h1>
      {status === 'verifying' && <p className="text-sm text-muted">Confirming your email address…</p>}
      {status === 'verified' && (
        <div className="space-y-4">
          <p role="status" className="text-sm font-semibold text-good">
            Your email address has been verified.
          </p>
          <HiveButton asChild className="w-full">
            <Link href="/account/continue">Continue</Link>
          </HiveButton>
        </div>
      )}
      {(status === 'idle' || status === 'error') && (
        <form
          onSubmit={e => {
            e.preventDefault()
            void verify(manualToken)
          }}
          className="space-y-4"
        >
          <label className="block font-semibold">
            Verification token
            <input
              type="text"
              required
              value={manualToken}
              onChange={e => setManualToken(e.target.value)}
              placeholder="Paste token from verification email"
              className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent"
            />
          </label>
          {error && <p role="alert" className="text-sm font-semibold text-red">{error}</p>}
          <HiveButton type="submit" className="w-full">Verify email</HiveButton>
        </form>
      )}
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="py-8 text-center text-sm text-muted">Loading…</div>}>
      <VerifyEmailContent />
    </Suspense>
  )
}
