'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { ShieldCheck } from 'lucide-react'
import { authApi, getApiErrorMessage, type OtpStartResponse } from '@/lib/api'
import { HiveButton } from '@/components/hive/HiveButton'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

function StepUpDialogInner({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void
  onCancel: () => void
}) {
  const [challenge, setChallenge] = useState<OtpStartResponse | null>(null)
  const [code, setCode] = useState('')
  const [starting, setStarting] = useState(true)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState('')

  const startChallenge = async () => {
    setStarting(true)
    setError('')
    try {
      const res = await authApi.startStepUp()
      setChallenge(res)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not send a verification code.'))
    } finally {
      setStarting(false)
    }
  }

  useEffect(() => {
    let active = true
    authApi
      .startStepUp()
      .then(res => {
        if (active) setChallenge(res)
      })
      .catch(err => {
        if (active) setError(getApiErrorMessage(err, 'Could not send a verification code.'))
      })
      .finally(() => {
        if (active) setStarting(false)
      })
    return () => {
      active = false
    }
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!challenge) return
    if (!/^\d{6}$/.test(code)) {
      setError('Enter the 6-digit verification code.')
      return
    }
    setVerifying(true)
    setError('')
    try {
      await authApi.verifyStepUp({ challenge_id: challenge.challenge_id, code })
      onSuccess()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Verification failed.'))
    } finally {
      setVerifying(false)
    }
  }

  return (
    <Dialog open onOpenChange={next => { if (!next) onCancel() }}>
      <DialogContent className="w-[calc(100vw-32px)] max-w-[420px] rounded-[22px] border border-line bg-surface p-6 text-ink">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-full bg-soft text-accent-deep">
            <ShieldCheck size={20} />
          </span>
          <div>
            <DialogTitle className="text-lg font-bold">Confirm your identity</DialogTitle>
            <DialogDescription className="text-xs text-muted">
              {challenge
                ? `Enter the 6-digit code sent via ${challenge.channel.toUpperCase()}.`
                : 'A quick security check is required for payout changes.'}
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={e => void submit(e)} className="mt-2 space-y-3">
          <label className="block text-sm font-semibold">
            6-digit code
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              disabled={starting || verifying}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-page px-3 text-base tracking-widest outline-none focus:border-accent"
            />
          </label>
          {error && <p role="alert" className="text-sm font-semibold text-red">{error}</p>}
          <div className="flex gap-2">
            <HiveButton type="button" variant="ghost" className="flex-1" onClick={onCancel}>
              Cancel
            </HiveButton>
            <HiveButton type="submit" className="flex-1" disabled={starting || verifying || !challenge}>
              {verifying ? 'Verifying…' : 'Confirm'}
            </HiveButton>
          </div>
          <button
            type="button"
            disabled={starting}
            onClick={() => void startChallenge()}
            className="w-full py-1 text-center text-xs font-semibold text-accent-deep disabled:opacity-50"
          >
            {starting ? 'Sending code…' : 'Resend code'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function StepUpModal({
  open,
  onSuccess,
  onCancel,
}: {
  open: boolean
  onSuccess: () => void
  onCancel: () => void
}) {
  if (!open) return null
  return <StepUpDialogInner onSuccess={onSuccess} onCancel={onCancel} />
}
