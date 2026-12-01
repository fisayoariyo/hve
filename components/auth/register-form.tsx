'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AuthPanel } from '@/components/hive/AuthPanel'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveField } from '@/components/hive/HiveField'
import { HiveChip } from '@/components/hive/HiveChip'
import { useLoginDialog } from '@/components/nav/account-prompt'
import { useDemoSession } from '@/lib/demo-session'

export function RegisterForm({ googleEnabled, initialRole, destination }: { googleEnabled: boolean; initialRole: 'fan' | 'artiste'; destination?: string }) {
  const demo = useDemoSession()
  const mockAuthEnabled = demo.enabled
  const [role, setRole] = useState<'fan' | 'artiste'>(initialRole)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const router = useRouter()
  const openLoginDialog = useLoginDialog()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (mockAuthEnabled) {
        demo.start({ name, role: role === 'artiste' ? 'ARTISTE' : 'FAN' })
        router.replace(role === 'artiste' ? '/onboarding/artiste' : destination || '/home')
        return
      }

      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data?.error ?? 'Failed to create account'); setLoading(false); return }
      const signInRes = await signIn('credentials', { email, password, redirect: false })
      if (!signInRes?.ok || signInRes.error) { setError('Account created but login failed. Please try logging in.'); setLoading(false); return }
      router.replace(role === 'artiste' ? '/onboarding/artiste' : destination || '/home')
    } catch {
      setError(mockAuthEnabled ? 'Could not start a demo session. Check your browser storage settings.' : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (!showForm) {
    return (
      <div className="mx-auto flex min-h-[calc(100dvh-120px)] w-full max-w-[640px] flex-col px-4 py-8 md:min-h-[calc(100dvh-56px)] md:px-0 md:py-8">
        <div className="flex flex-1 flex-col items-center justify-center gap-5 py-8 text-center">
          <svg width="112" height="112" viewBox="0 0 160 160" aria-hidden="true">
            <polygon points="80,16 136,48 136,112 80,144 24,112 24,48" fill="var(--accent)" />
            <path d="M30 100 L130 100" stroke="var(--honey)" strokeWidth="10" />
            <circle cx="62" cy="68" r="14" fill="var(--surface)" />
            <circle cx="98" cy="68" r="14" fill="var(--surface)" />
            <circle cx="65" cy="70" r="7" fill="var(--ink)" />
            <circle cx="101" cy="70" r="7" fill="var(--ink)" />
            <path d="M68 86 Q80 96 92 86" stroke="var(--surface)" strokeWidth="4" fill="none" strokeLinecap="round" />
          </svg>
          <h1 className="text-[28px] font-medium leading-tight text-muted">
            Find your <em className="font-serif font-bold text-accent">community</em>
          </h1>
          <p className="max-w-[300px] text-[14px] leading-5 text-muted">
            Join your favourite creators, get their drops first, and level up as a fan.
          </p>
        </div>
        <div className="space-y-3">
          <HiveButton type="button" onClick={() => setShowForm(true)} className="h-[52px] w-full text-[15px]">
            Create account
          </HiveButton>
          <HiveButton
            type="button"
            variant="ghost"
            onClick={() => openLoginDialog?.()}
            className="h-[52px] w-full text-[15px] shadow-[0_4px_0_var(--ink)] active:translate-y-[2px] active:shadow-[0_2px_0_var(--ink)]"
          >
            I have an account
          </HiveButton>
          <p className="pt-1 text-center text-[12px] text-muted">
            By continuing you agree to the Terms and Privacy Policy
          </p>
        </div>
      </div>
    )
  }

  return (
    <AuthPanel title="Create your account" googleEnabled={googleEnabled} googleRedirectTo={'/account/continue' + (destination ? '?next=' + encodeURIComponent(destination) : '')} previewScreen="auth">
      <HiveCard><form onSubmit={handleSubmit} className="space-y-4">
        {error && <p role="alert" className="rounded-input border border-red p-3 text-sm text-red">{error}</p>}
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Account type</legend>
          <div className="grid grid-cols-2 gap-2">
            {(['fan', 'artiste'] as const).map(value => (
              <label key={value} className="relative">
                {/* Native radios preserve arrow-key navigation while the chip handles styling. */}
                <input className="peer sr-only" type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} />
                <HiveChip asChild active={role === value} className="w-full cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-accent">
                  <span aria-pressed={undefined}>{value === 'fan' ? 'Fan' : 'Artiste'}</span>
                </HiveChip>
              </label>
            ))}
          </div>
        </fieldset>
        <HiveField label={role === 'artiste' ? 'Stage name' : 'Full name'} name="name" autoComplete="name" value={name} onChange={event => setName(event.target.value)} required />
        <HiveField label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} required />
        <HiveField label="Password" name="password" type="password" autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} required minLength={6} />
        {mockAuthEnabled && <p className="text-sm text-muted">Preview signup creates a temporary session in this tab. It is not saved as an account.</p>}
        <HiveButton type="submit" disabled={loading} className="w-full">{loading ? 'Creating account…' : 'Create account'}</HiveButton>
        <p className="text-center text-sm text-muted"><Link href={'/login' + (destination ? '?next=' + encodeURIComponent(destination) : '')} className="font-bold text-accent-deep hover:underline">Log in</Link></p>
      </form></HiveCard>
    </AuthPanel>
  )
}
