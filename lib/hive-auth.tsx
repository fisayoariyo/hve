'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  authApi,
  clearStoredTokens,
  creatorApi,
  getApiErrorMessage,
  hasSessionHint,
  isApiError,
  meApi,
  registerStepUpHandler,
  setStoredTokens,
  subscribeAuthExpired,
  type CommunityWithRole,
  type Creator,
  type LoginResponse,
  type User,
} from '@/lib/api'
import { ApiColdStartBanner } from '@/components/hive/ApiColdStartBanner'
import { StepUpModal } from '@/components/hive/StepUpModal'
import { HiveButton } from '@/components/hive/HiveButton'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

const ACTIVE_COMMUNITY_KEY = 'hive.active-creator-cid.v1'

interface HiveAuthContextValue {
  user: User | null
  creator: Creator | null
  creatorCommunities: CommunityWithRole[]
  activeCreatorCommunityId: string | null
  activeCreatorCommunity: CommunityWithRole | null
  setActiveCreatorCommunityId: (cid: string | null) => void
  isAuthenticated: boolean
  isLoading: boolean
  isNewUser: boolean
  dismissNewUserPrompt: () => void
  loginWithResponse: (response: LoginResponse) => Promise<void>
  refreshAuth: () => Promise<User | null>
  refreshCreator: () => Promise<void>
  setUser: React.Dispatch<React.SetStateAction<User | null>>
  logout: () => Promise<void>
  requestStepUp: () => Promise<boolean>
}

const HiveAuthContext = createContext<HiveAuthContextValue | null>(null)

function DisplayNamePromptModal({
  initialName,
  onSaved,
  onClose,
}: {
  initialName: string
  onSaved: (user: User) => void
  onClose: () => void
}) {
  const [displayName, setDisplayName] = useState(initialName)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = displayName.trim()
    if (!trimmed) {
      setError('Enter your display name.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const updated = await meApi.updateMe({ display_name: trimmed })
      onSaved(updated)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update display name.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={next => { if (!next) onClose() }}>
      <DialogContent className="w-[calc(100vw-32px)] max-w-[420px] rounded-[22px] border border-line bg-surface p-6 text-ink">
        <DialogTitle className="text-lg font-bold">Welcome to Hive</DialogTitle>
        <DialogDescription className="text-sm text-muted">
          Choose a display name for your profile and community posts.
        </DialogDescription>
        <form onSubmit={e => void submit(e)} className="mt-2 space-y-3">
          <label className="block text-sm font-semibold">
            Display name
            <input
              type="text"
              maxLength={60}
              required
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="e.g. Tobi Adeyemi"
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-page px-3 text-sm outline-none focus:border-accent"
            />
          </label>
          {error && <p role="alert" className="text-sm font-semibold text-red">{error}</p>}
          <div className="flex gap-2">
            <HiveButton type="button" variant="ghost" className="flex-1" onClick={onClose}>
              Skip for now
            </HiveButton>
            <HiveButton type="submit" className="flex-1" disabled={saving}>
              {saving ? 'Saving…' : 'Save name'}
            </HiveButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function HiveAuthProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: (failureCount, error) =>
              isApiError(error) && (error.code === 'network_error' || error.code === 'timeout') && failureCount < 1,
          },
        },
      })
  )

  const [user, setUser] = useState<User | null>(null)
  const [creator, setCreator] = useState<Creator | null>(null)
  const [creatorCommunities, setCreatorCommunities] = useState<CommunityWithRole[]>([])
  const [activeCreatorCommunityId, setActiveCreatorCommunityIdState] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isNewUser, setIsNewUser] = useState(false)

  // Step-Up Modal coordination
  const [stepUpOpen, setStepUpOpen] = useState(false)
  const stepUpResolverRef = useRef<((ok: boolean) => void) | null>(null)

  const requestStepUp = useCallback(() => {
    return new Promise<boolean>(resolve => {
      stepUpResolverRef.current = resolve
      setStepUpOpen(true)
    })
  }, [])

  useEffect(() => {
    registerStepUpHandler(requestStepUp)
    return () => registerStepUpHandler(null)
  }, [requestStepUp])

  const resolveStepUp = (ok: boolean) => {
    setStepUpOpen(false)
    const resolve = stepUpResolverRef.current
    stepUpResolverRef.current = null
    resolve?.(ok)
  }

  const setActiveCreatorCommunityId = useCallback((cid: string | null) => {
    setActiveCreatorCommunityIdState(cid)
    if (typeof window !== 'undefined') {
      try {
        if (cid) window.localStorage.setItem(ACTIVE_COMMUNITY_KEY, cid)
        else window.localStorage.removeItem(ACTIVE_COMMUNITY_KEY)
      } catch {
        // ignore
      }
    }
  }, [])

  const loadCreatorContext = useCallback(async () => {
    try {
      const [creatorRes, communitiesRes] = await Promise.all([
        creatorApi.getCreator().catch(err => {
          if (isApiError(err) && err.status === 404) return null
          throw err
        }),
        creatorApi.listCreatorCommunities().catch(() => ({ data: [] as CommunityWithRole[] })),
      ])
      setCreator(creatorRes)
      const list = communitiesRes?.data ?? []
      setCreatorCommunities(list)
      setActiveCreatorCommunityIdState(current => {
        if (current && list.some(item => item.id === current)) return current
        let saved: string | null = null
        if (typeof window !== 'undefined') {
          try {
            saved = window.localStorage.getItem(ACTIVE_COMMUNITY_KEY)
          } catch {
            saved = null
          }
        }
        if (saved && list.some(item => item.id === saved)) return saved
        return list[0]?.id ?? null
      })
    } catch {
      // Non-creator or temporary failure; keep existing state safe
    }
  }, [])

  const refreshAuth = useCallback(async (): Promise<User | null> => {
    try {
      const me = await meApi.getMe()
      setUser(me)
      await loadCreatorContext()
      return me
    } catch {
      setUser(null)
      setCreator(null)
      setCreatorCommunities([])
      return null
    } finally {
      setIsLoading(false)
    }
  }, [loadCreatorContext])

  useEffect(() => {
    if (!hasSessionHint()) {
      queueMicrotask(() => setIsLoading(false))
      return
    }
    queueMicrotask(() => {
      void refreshAuth()
    })
  }, [refreshAuth])

  useEffect(() => {
    return subscribeAuthExpired(() => {
      setUser(null)
      setCreator(null)
      setCreatorCommunities([])
      queryClient.clear()
    })
  }, [queryClient])

  const loginWithResponse = useCallback(
    async (response: LoginResponse) => {
      setStoredTokens({
        access_token: response.access_token,
        refresh_token: response.refresh_token,
        access_expires_at: response.access_expires_at,
        refresh_expires_at: response.refresh_expires_at,
      })
      setUser(response.user)
      setIsNewUser(Boolean(response.is_new))
      setIsLoading(false)
      await loadCreatorContext()
    },
    [loadCreatorContext]
  )

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Clear local session even if server session already expired
    } finally {
      clearStoredTokens()
      setUser(null)
      setCreator(null)
      setCreatorCommunities([])
      setActiveCreatorCommunityId(null)
      setIsNewUser(false)
      queryClient.clear()
    }
  }, [queryClient, setActiveCreatorCommunityId])

  const activeCreatorCommunity = useMemo(
    () => creatorCommunities.find(c => c.id === activeCreatorCommunityId) ?? creatorCommunities[0] ?? null,
    [creatorCommunities, activeCreatorCommunityId]
  )

  const value: HiveAuthContextValue = {
    user,
    creator,
    creatorCommunities,
    activeCreatorCommunityId: activeCreatorCommunity?.id ?? null,
    activeCreatorCommunity,
    setActiveCreatorCommunityId,
    isAuthenticated: Boolean(user),
    isLoading,
    isNewUser,
    dismissNewUserPrompt: () => setIsNewUser(false),
    loginWithResponse,
    refreshAuth,
    refreshCreator: loadCreatorContext,
    setUser,
    logout,
    requestStepUp,
  }

  return (
    <QueryClientProvider client={queryClient}>
      <HiveAuthContext.Provider value={value}>
        {children}
        <ApiColdStartBanner />
        <StepUpModal
          open={stepUpOpen}
          onSuccess={() => resolveStepUp(true)}
          onCancel={() => resolveStepUp(false)}
        />
        {user && isNewUser && (
          <DisplayNamePromptModal
            key={user.id}
            initialName={user.display_name ?? ''}
            onSaved={updated => {
              setUser(updated)
              setIsNewUser(false)
            }}
            onClose={() => setIsNewUser(false)}
          />
        )}
      </HiveAuthContext.Provider>
    </QueryClientProvider>
  )
}

export function useHiveAuth(): HiveAuthContextValue {
  const ctx = useContext(HiveAuthContext)
  if (!ctx) {
    throw new Error('useHiveAuth must be used within a HiveAuthProvider')
  }
  return ctx
}
