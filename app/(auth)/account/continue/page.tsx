'use client'

import { Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useHiveAuth } from '@/lib/hive-auth'

function ContinueRedirect() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isLoading, isAuthenticated, creator, creatorCommunities } = useHiveAuth()

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) {
      router.replace('/login')
      return
    }
    const next = searchParams.get('next')
    if (typeof next === 'string' && /^\/[a-z0-9-]+\/hive$/.test(next)) {
      router.replace(next)
      return
    }
    if (creator || creatorCommunities.length > 0) {
      router.replace('/dashboard')
      return
    }
    router.replace('/home')
  }, [isLoading, isAuthenticated, creator, creatorCommunities, router, searchParams])

  return (
    <div className="py-12 text-center text-sm text-muted" role="status" aria-busy="true">
      Signing you in…
    </div>
  )
}

export default function AccountContinuePage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-muted">Signing you in…</div>}>
      <ContinueRedirect />
    </Suspense>
  )
}
