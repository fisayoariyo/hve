import { redirect } from 'next/navigation'
import { auth } from '@/auth'

export default async function AccountContinuePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const { next } = await searchParams
  if (typeof next === 'string' && /^\/[a-z0-9-]+\/hive$/.test(next)) redirect(next)
  if (session.user.role === 'ADMIN') redirect('/admin')
  if (session.user.role === 'ARTISTE') redirect('/dashboard')
  redirect('/home')
}