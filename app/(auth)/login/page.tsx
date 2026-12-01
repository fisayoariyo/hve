import { googleSignInEnabled } from '@/lib/auth-config'
import { LoginForm } from '@/components/auth/login-form'

export const metadata = { title: 'Log In - Nectrr Hive' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  const destination = typeof next === 'string' && /^\/[a-z0-9-]+\/hive$/.test(next) ? next : undefined
  const redirectTo = '/account/continue' + (destination ? '?next=' + encodeURIComponent(destination) : '')
  return <LoginForm googleEnabled={googleSignInEnabled} redirectTo={redirectTo} destination={destination} />
}
