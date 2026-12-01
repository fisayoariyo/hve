export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { Prisma } from '@prisma/client'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const { password, role } = body ?? {}
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || typeof password !== 'string' || password.length < 6 || Buffer.byteLength(password, 'utf8') > 72) {
      return NextResponse.json({ error: 'Enter a name, a valid email, and a password of at least 6 characters and no more than 72 bytes.' }, { status: 400 })
    }
    const existing = await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } }, select: { id: true } })
    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 400 })
    }
    const passwordHash = await bcrypt.hash(password, 12)
    const userRole = role === 'artiste' ? 'ARTISTE' : 'FAN'
    const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)
    const slug = userRole === 'ARTISTE' ? (baseSlug || 'artiste') + '-' + crypto.randomUUID().slice(0, 8) : null
    const user = await prisma.user.create({
      data: { email, name, passwordHash, role: userRole, slug },
    })
    return NextResponse.json({ id: user.id, email: user.email, name: user.name, role: user.role })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'That email is already in use or the profile address is taken.' }, { status: 409 })
    }
    console.error('Signup error:', error)
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
  }
}
