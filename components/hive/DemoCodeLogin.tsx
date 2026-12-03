'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { HiveField } from './HiveField'
import { HiveButton } from './HiveButton'
import { authApi, getApiErrorMessage, type OtpStartResponse } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'

export function DemoCodeLogin() {
  const router = useRouter()
  const { loginWithResponse } = useHiveAuth()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [challenge, setChallenge] = useState<OtpStartResponse | null>(null)
  const [step, setStep] = useState<0 | 1>(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (step === 0) {
      const value = phone.trim()
      if (!/^\+?[0-9\s()-]{10,18}$/.test(value)) {
        setError('Enter the phone number you signed up with.')
        return
      }
      setLoading(true)
      try {
        const res = await authApi.startOtp({ phone: value })
        setChallenge(res)
        setStep(1)
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not send verification code.'))
      } finally {
        setLoading(false)
      }
      return
    }

    if (!challenge) {
      setError('Request a verification code first.')
      return
    }
    if (!/^\d{6}$/.test(code)) {
      setError('Enter all 6 digits.')
      return
    }
    setLoading(true)
    try {
      const res = await authApi.verifyOtp({ challenge_id: challenge.challenge_id, code }, 'web')
      await loginWithResponse(res)
      router.push('/home')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Verification failed.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="space-y-4" onSubmit={e => void handleSubmit(e)}>
      {step ? (
        <>
          <button
            type="button"
            className="font-semibold text-accent-deep"
            onClick={() => {
              setStep(0)
              setCode('')
              setError('')
            }}
          >
            Back / resend code
          </button>
          <h2 className="text-xl font-bold">Enter the code</h2>
          <p className="text-sm text-muted">
            Code sent to {phone} via {challenge?.channel.toUpperCase() || 'SMS'}
          </p>
          <HiveField
            label="Code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={event => setCode(event.target.value.replace(/\D/g, ''))}
            autoFocus
          />
        </>
      ) : (
        <HiveField
          label="Phone number"
          name="phone"
          placeholder="0803 123 4567"
          value={phone}
          onChange={event => setPhone(event.target.value)}
        />
      )}
      {error && (
        <p role="alert" className="text-sm text-red">
          {error}
        </p>
      )}
      <HiveButton type="submit" className="w-full" disabled={loading}>
        {loading ? 'Please wait…' : step ? 'Verify & sign in' : 'Send login code'}
      </HiveButton>
    </form>
  )
}
