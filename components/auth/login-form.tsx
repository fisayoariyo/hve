'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { authApi, getApiErrorMessage, type OtpStartResponse } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
import { requestGoogleIdToken } from '@/lib/google-signin'

export function LoginForm({
  googleEnabled,
  redirectTo,
  destination,
  onClose,
}: {
  googleEnabled: boolean
  redirectTo: string
  destination?: string
  onClose?: () => void
}) {
  const { loginWithResponse } = useHiveAuth()
  const [identifier, setIdentifier] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [otpChallenge, setOtpChallenge] = useState<OtpStartResponse | null>(null)
  const [step, setStep] = useState<'identifier' | 'code' | 'password' | 'forgot'>('identifier')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const field =
    'mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent'

  const finishLogin = (target?: string) => {
    onClose?.()
    router.replace(target || destination || redirectTo || '/account/continue')
  }

  const goBack = () => {
    setError('')
    setNotice('')
    if (step !== 'identifier') {
      setStep('identifier')
    } else if (onClose) {
      onClose()
    } else {
      router.push('/welcome')
    }
  }

  const handleGoogleSignIn = async () => {
    setError('')
    setNotice('')
    setLoading(true)
    try {
      const idToken = await requestGoogleIdToken()
      const res = await authApi.loginWithGoogle({ id_token: idToken }, 'web')
      await loginWithResponse(res)
      finishLogin()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not sign in with Google.'))
    } finally {
      setLoading(false)
    }
  }

  const next = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setNotice('')

    if (step === 'identifier') {
      const value = identifier.trim()
      const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
      const isPhone = /^\+?[0-9\s()-]{10,18}$/.test(value)

      if (!isEmail && !isPhone) {
        setError('Enter your phone number (e.g. 0803 123 4567) or email address.')
        return
      }

      if (isEmail) {
        setEmail(value)
        setStep('password')
        return
      }

      setLoading(true)
      try {
        const res = await authApi.startOtp({ phone: value })
        setOtpChallenge(res)
        setCode('')
        setStep('code')
        setNotice(`6-digit code sent via ${res.channel.toUpperCase()}.`)
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not send login code.'))
      } finally {
        setLoading(false)
      }
      return
    }

    if (step === 'code') {
      if (!otpChallenge) {
        setError('Request a verification code first.')
        return
      }
      if (!/^\d{6}$/.test(code)) {
        setError('Enter all 6 digits.')
        return
      }
      setLoading(true)
      try {
        const res = await authApi.verifyOtp(
          { challenge_id: otpChallenge.challenge_id, code },
          'web'
        )
        await loginWithResponse(res)
        finishLogin()
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not verify the code.'))
      } finally {
        setLoading(false)
      }
      return
    }

    if (step === 'forgot') {
      const targetEmail = email.trim()
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(targetEmail)) {
        setError('Enter a valid email address.')
        return
      }
      setLoading(true)
      try {
        await authApi.forgotPassword({ email: targetEmail })
        setNotice('If an account exists with a verified email, a reset link is on its way.')
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not request password reset.'))
      } finally {
        setLoading(false)
      }
      return
    }

    // step === 'password'
    const loginEmail = (email || identifier).trim()
    if (!loginEmail || !password) {
      setError('Enter your email and password.')
      return
    }
    setLoading(true)
    try {
      const res = await authApi.loginWithPassword({ email: loginEmail, password }, 'web')
      await loginWithResponse(res)
      finishLogin()
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <Link href="/" className="mb-7 block text-[21px] font-extrabold tracking-tight sm:hidden">
        <span className="text-[#367bf5]">Nectrr</span>{' '}
        <span className="text-[#9448ca]">Hive</span>
        <span className="text-[#f5a524]">.</span>
      </Link>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back"
          className="grid size-11 place-items-center rounded-full border border-line bg-surface"
        >
          <ChevronLeft size={21} />
        </button>
        <h1 className="text-[21px] font-bold">
          {step === 'code'
            ? 'Enter the code'
            : step === 'forgot'
              ? 'Reset password'
              : 'Log in'}
        </h1>
      </div>
      <p className="text-[16px] leading-6 text-muted">
        {step === 'identifier'
          ? 'Welcome back. Use your phone number for a 6-digit code, or your email and password.'
          : step === 'code'
            ? `Enter the 6-digit code sent to ${identifier}${otpChallenge ? ` via ${otpChallenge.channel.toUpperCase()}` : ''}.`
            : step === 'forgot'
              ? 'Enter your email address and we will send a password reset link.'
              : 'Sign in with your account password.'}
      </p>

      <form onSubmit={event => void next(event)} className="space-y-4">
        {step === 'identifier' && (
          <label className="block font-semibold">
            Phone number or email
            <input
              className={field}
              value={identifier}
              onChange={event => setIdentifier(event.target.value)}
              placeholder="0803 123 4567 or you@email.com"
              autoComplete="username"
            />
          </label>
        )}

        {step === 'code' && (
          <label className="block font-semibold">
            Code
            <input
              className={field}
              value={code}
              onChange={event => setCode(event.target.value.replace(/\D/g, ''))}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
            />
            <span className="mt-2 block text-sm font-normal text-muted">
              Codes expire after 5 minutes.
            </span>
          </label>
        )}

        {step === 'password' && (
          <>
            <label className="block font-semibold">
              Email
              <input
                className={field}
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </label>
            <label className="block font-semibold">
              Password
              <input
                className={field}
                type="password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
          </>
        )}

        {step === 'forgot' && (
          <label className="block font-semibold">
            Email
            <input
              className={field}
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              autoComplete="email"
              placeholder="you@email.com"
              required
            />
          </label>
        )}

        {notice && (
          <p role="status" className="text-sm font-semibold text-good">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm font-semibold text-red">
            {error}
          </p>
        )}

        <HiveButton type="submit" disabled={loading} className="w-full text-base">
          {loading
            ? step === 'identifier'
              ? 'Sending code…'
              : step === 'forgot'
                ? 'Sending link…'
                : 'Signing in…'
            : step === 'identifier'
              ? 'Continue'
              : step === 'forgot'
                ? 'Send reset link'
                : 'Log in'}
        </HiveButton>
      </form>

      {step === 'identifier' && (
        <>
          <HiveButton
            type="button"
            variant="ghost"
            disabled={!googleEnabled || loading}
            className="w-full text-base"
            onClick={() => void handleGoogleSignIn()}
          >
            Continue with Google
          </HiveButton>
          <p className="text-center text-sm text-muted">
            New here?{' '}
            <Link
              href={'/register' + (destination ? '?next=' + encodeURIComponent(destination) : '')}
              onClick={onClose}
              className="font-bold text-accent-deep"
            >
              Create an account
            </Link>
          </p>
          <button
            type="button"
            onClick={() => {
              setStep('password')
              setError('')
              setNotice('')
            }}
            className="block w-full py-2 text-center text-sm font-semibold text-accent-deep"
          >
            Use email &amp; password
          </button>
        </>
      )}

      {step === 'password' && (
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setStep('forgot')
              setError('')
              setNotice('')
            }}
            className="w-full py-1 text-center text-sm font-semibold text-muted hover:text-ink"
          >
            Forgot password?
          </button>
          <button
            type="button"
            onClick={() => {
              setStep('identifier')
              setError('')
              setNotice('')
            }}
            className="w-full text-center text-sm font-semibold text-accent-deep"
          >
            Use phone code instead
          </button>
        </div>
      )}

      {step === 'code' && (
        <button
          type="button"
          onClick={() => {
            setStep('identifier')
            setCode('')
            setError('')
            setNotice('')
          }}
          className="w-full text-center text-sm font-semibold text-accent-deep"
        >
          Back to resend code
        </button>
      )}

      {step === 'forgot' && (
        <button
          type="button"
          onClick={() => {
            setStep('password')
            setError('')
            setNotice('')
          }}
          className="w-full text-center text-sm font-semibold text-accent-deep"
        >
          Back to password login
        </button>
      )}
    </div>
  )
}
