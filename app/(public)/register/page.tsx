import { googleSignInEnabled } from '@/lib/auth-config'
import { RegisterForm } from '@/components/auth/register-form'

export const metadata = { title: 'Sign Up - Nectrr Hive' }

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ role?: string; next?: string }> }) {
  const { role, next } = await searchParams
  const destination = typeof next === 'string' && /^\/[a-z0-9-]+\/hive$/.test(next) ? next : undefined
  return <RegisterForm googleEnabled={googleSignInEnabled} initialRole={role === 'artiste' ? 'artiste' : 'fan'} destination={destination} />
}
