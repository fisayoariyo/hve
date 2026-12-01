'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { useDemoSession } from '@/lib/demo-session'

export function LoginForm({ googleEnabled, redirectTo, destination, onClose }: { googleEnabled: boolean; redirectTo: string; destination?: string; onClose?: () => void }) {
  const demo = useDemoSession()
  const mockAuthEnabled = demo.enabled
  const [identifier,setIdentifier] = useState('')
  const [code,setCode] = useState('')
  const [password,setPassword] = useState('')
  const [step,setStep] = useState<'identifier'|'code'|'password'>('identifier')
  const [error,setError] = useState('')
  const [loading,setLoading] = useState(false)
  const router = useRouter()
  const field = 'mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-ink outline-none focus:border-accent'
  const goBack = () => {
    if (step !== 'identifier') {
      setStep('identifier')
      setError('')
    } else if (onClose) {
      onClose()
    } else {
      router.push('/welcome')
    }
  }
  const next = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    if(step==='identifier') {
      const value=identifier.trim()
      const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
      const isPhone = mockAuthEnabled && /^\+?[0-9 ]{10,15}$/.test(value)
      if(!isEmail&&!isPhone){setError(mockAuthEnabled?'Enter the phone number or email you signed up with.':'Enter the email address you signed up with.');return}
      setStep(mockAuthEnabled ? 'code' : 'password');return
    }
    if(step==='code') {
      if (!mockAuthEnabled) { setError('Demo code sign-in is unavailable in this deployment.');return }
      if(!/^\d{6}$/.test(code)){setError('Enter all 6 digits.');return}
      let response: Response
      try {
        response = await fetch('/api/mock-auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, code }),
        })
      } catch {
        setError('Could not reach demo sign-in. Please try again.')
        return
      }
      const result: unknown = await response.json().catch(() => null)
      if (!response.ok) {
        const message = result !== null && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
          ? result.error
          : 'Could not verify the demo code.'
        setError(message)
        return
      }
      try {
        demo.start()
      } catch {
        setError('Could not start the demo session. Check your browser storage settings.')
        return
      }
      onClose?.()
      router.push(destination || '/home');return
    }
    setLoading(true)
    try {
      const res=await signIn('credentials',{email:identifier,password,redirect:false})
      if(!res?.ok||res.error)setError('Invalid email or password')
      else router.replace(redirectTo)
    } catch {setError('Something went wrong')} finally {setLoading(false)}
  }
  return <div className="space-y-4"><Link href="/" className="mb-7 block text-[21px] font-extrabold tracking-tight sm:hidden"><span className="text-[#367bf5]">Nectrr</span> <span className="text-[#9448ca]">Hive</span><span className="text-[#f5a524]">.</span></Link>
    <div className="flex items-center gap-3"><button type="button" onClick={goBack} aria-label="Back" className="grid size-11 place-items-center rounded-full border border-line bg-surface"><ChevronLeft size={21}/></button><h1 className="text-[21px] font-bold">{step==='code'?'Enter the code':'Log in'}</h1></div>
    <p className="text-[16px] leading-6 text-muted">{step==='identifier'?'Welcome back. Use the phone number or email you signed up with.':step==='code'?`Enter a 6-digit demo code for ${identifier}. No message was sent.`:'Sign in with your account password.'}</p>
    <form onSubmit={event=>void next(event)} className="space-y-4">
      {step==='identifier'?<label className="block font-semibold">{mockAuthEnabled?'Phone number or email':'Email'}<input className={field} value={identifier} onChange={event=>setIdentifier(event.target.value)} placeholder={mockAuthEnabled?'0803 412 7789 or you@email.com':'you@email.com'} autoComplete="username"/></label>:step==='code'?<label className="block font-semibold">Code<input className={field} value={code} onChange={event=>setCode(event.target.value.replace(/\D/g,''))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456"/><span className="mt-2 block text-sm font-normal text-muted">Demo only: any 6 digits work; 000000 shows a wrong code. This session is temporary.</span></label>:<><label className="block font-semibold">Email<input className={field} type="email" value={identifier} onChange={event=>setIdentifier(event.target.value)} autoComplete="email" required/></label><label className="block font-semibold">Password<input className={field} type="password" value={password} onChange={event=>setPassword(event.target.value)} autoComplete="current-password" required/></label>{mockAuthEnabled&&<p className="text-sm text-muted">Password sign-in checks saved accounts. For a temporary preview, use the demo code instead.</p>}</>}
      {error&&<p role="alert" className="text-sm font-semibold text-red">{error}</p>}
      <HiveButton type="submit" disabled={loading} className="w-full text-base">{loading?'Signing in…':step==='identifier'?(mockAuthEnabled?'Send code':'Continue'):'Log in'}</HiveButton>
    </form>
    {step==='identifier'&&<><HiveButton type="button" variant="ghost" disabled={!googleEnabled} className="w-full text-base" onClick={()=>void signIn('google',{redirectTo})}>Continue with Google</HiveButton><p className="text-center text-sm text-muted">New here? <Link href={'/register'+(destination?'?next='+encodeURIComponent(destination):'')} onClick={onClose} className="font-bold text-accent-deep">Create an account</Link></p>{mockAuthEnabled&&<button type="button" onClick={()=>{setStep('password');setError('')}} className="block w-full py-2 text-center text-sm font-semibold text-accent-deep">Use account password</button>}</>}
    {step==='password'&&<button type="button" onClick={()=>{setStep('identifier');setError('')}} className="w-full text-center text-sm font-semibold text-accent-deep">Use a code instead</button>}
    {step==='code'&&<button type="button" onClick={()=>{setStep('identifier');setCode('');setError('')}} className="w-full text-center text-sm font-semibold text-accent-deep">Back to resend code</button>}
  </div>
}
