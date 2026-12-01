import { NextResponse } from 'next/server'
import { isMockAuthEnabled } from '@/lib/mock-auth-config'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  if (!isMockAuthEnabled()) {
    return NextResponse.json({ error: 'Demo sign-in is disabled in this deployment.' }, { status: 404 })
  }

  const body = await request.json().catch(() => null)
  const identifier = typeof body?.identifier === 'string' ? body.identifier.trim() : ''
  const code = typeof body?.code === 'string' ? body.code : ''
  const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(identifier)
  const isPhone = /^\+?[0-9 ]{10,15}$/.test(identifier)

  if ((!isEmail && !isPhone) || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: 'Enter a valid email or phone number and a 6-digit code.' }, { status: 400 })
  }

  if (code === '000000') {
    return NextResponse.json({ error: 'That code is wrong. Check the latest text from us, or go back to resend.' }, { status: 401 })
  }

  return NextResponse.json({ ok: true })
}
