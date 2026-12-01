'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { HiveField } from './HiveField'
import { HiveButton } from './HiveButton'

export function DemoCodeLogin() {
  const router = useRouter()
  const [identifier, setIdentifier] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')

  return <form className="space-y-4" onSubmit={event => {
    event.preventDefault()
    setError('')
    if (!step) {
      const value = identifier.trim()
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value) && !/^\+?[0-9 ]{10,15}$/.test(value)) {
        setError('Enter the phone number or email you signed up with.')
        return
      }
      setStep(1)
      return
    }
    if (!/^\d{6}$/.test(code)) { setError('Enter all 6 digits.'); return }
    if (code === '000000') { setError('That code is wrong. Check the latest text from us, or go back to resend.'); return }
    // The mockup's code flow opens sample screens; it must never create an authenticated session.
    router.push('/home')
  }}>
    <p className="text-sm text-muted">Demo only: no message is sent and no account is signed in.</p>
    {step ? <>
      <button type="button" className="font-semibold text-accent-deep" onClick={() => { setStep(0); setCode(''); setError('') }}>Back / resend code</button>
      <h2 className="text-xl font-bold">Enter the code</h2>
      <p className="text-sm text-muted">Demo code for {identifier}</p>
      <HiveField label="Code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={event => setCode(event.target.value.replace(/\D/g, ''))} autoFocus />
      <p className="text-sm text-muted">Any 6 digits work; 000000 shows a wrong code.</p>
    </> : <HiveField label="Phone number or email" name="identifier" placeholder="0803 412 7789 or you@email.com" value={identifier} onChange={event => setIdentifier(event.target.value)} />}
    {error && <p role="alert" className="text-sm text-red">{error}</p>}
    <HiveButton type="submit" className="w-full">{step ? 'Enter demo' : 'Continue with code'}</HiveButton>
  </form>
}
