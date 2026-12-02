import type { components, operations, paths } from '@/types/api'

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'https://hive-api-o0ek.onrender.com'
).replace(/\/+$/, '')

// ── Schema Type Aliases (generated strictly from openapi.yaml) ────────────────
export type Schemas = components['schemas']
export type ApiPaths = paths
export type ApiOperations = operations

export type LiveStatus = Schemas['LiveStatus']
export type ReadyStatus = Schemas['ReadyStatus']
export type User = Schemas['User']
export type Session = Schemas['Session']
export type SessionTokens = Schemas['SessionTokens']
export type LoginResponse = Schemas['LoginResponse']
export type OtpStartResponse = Schemas['OtpStartResponse']
export type StepUpResponse = Schemas['components_auth_StepUpResponse']
export type Problem = Schemas['Problem']
export type ProblemCode = Problem['code']
export type FieldError = Schemas['FieldError']
export type Money = Schemas['Money']

export type OtpStartRequest = Schemas['components_auth_OtpStartRequest']
export type OtpVerifyRequest = Schemas['components_auth_OtpVerifyRequest']
export type PasswordLoginRequest = Schemas['components_auth_PasswordLoginRequest']
export type RegisterRequest = Schemas['components_auth_RegisterRequest']
export type GoogleRequest = Schemas['components_auth_GoogleRequest']
export type EmailRequest = Schemas['components_auth_EmailRequest']
export type ResetPasswordRequest = Schemas['components_auth_ResetPasswordRequest']
export type TokenRequest = Schemas['components_auth_TokenRequest']
export type RefreshRequest = Schemas['components_auth_RefreshRequest']
export type UpdateMeRequest = Schemas['components_auth_UpdateMeRequest']
export type ChangePasswordRequest = Schemas['components_auth_ChangePasswordRequest']

export type Creator = Schemas['components_community_Creator']
export type LegalNameRequest = Schemas['components_community_LegalNameRequest']
export type Community = Schemas['components_community_Community']
export type CommunityWithRole = Schemas['components_community_CommunityWithRole']
export type CreateCommunityRequest = Schemas['components_community_CreateCommunityRequest']
export type UpdateCommunityRequest = Schemas['components_community_UpdateCommunityRequest']
export type PublicCommunity = Schemas['components_community_PublicCommunity']
export type Studio = Schemas['components_community_Studio']
export type CommunitySettings = Schemas['components_community_Settings']
export type CommunitySettingsRequest = Schemas['components_community_SettingsRequest']
export type StaffMember = Schemas['components_community_StaffMember']
export type AddStaffRequest = Schemas['components_community_AddStaffRequest']
export type StaffRoleRequest = Schemas['components_community_StaffRoleRequest']
export type ThemeRequest = Schemas['components_community_ThemeRequest']
export type ThemeResponse = Schemas['components_community_ThemeResponse']
export type Tier = Schemas['components_community_Tier']
export type TierRequest = Schemas['components_community_TierRequest']
export type Price = Schemas['components_community_Price']
export type PriceRequest = Schemas['components_community_PriceRequest']
export type Membership = Schemas['components_community_Membership']
export type MyCommunity = Schemas['components_community_MyCommunity']
export type JoinRequest = Schemas['components_community_JoinRequest']
export type Bank = Schemas['components_community_Bank']
export type BankAccount = Schemas['components_community_BankAccount']
export type AddBankAccountRequest = Schemas['components_community_AddBankAccountRequest']

export type Subscription = Schemas['components_billing_Subscription']
export type Checkout = Schemas['components_billing_Checkout']
export type Order = Schemas['components_billing_Order']
export type SubscribeRequest = Schemas['components_billing_SubscribeRequest']

export type Author = Schemas['components_content_Author']
export type Space = Schemas['components_content_Space']
export type SpaceRequest = Schemas['components_content_SpaceRequest']
export type Post = Schemas['components_content_Post']
export type PostRequest = Schemas['components_content_PostRequest']
export type UpdatePostRequest = Schemas['components_content_UpdatePostRequest']
export type FeedPage = Schemas['components_content_FeedPage']
export type Comment = Schemas['components_content_Comment']
export type CommentRequest = Schemas['components_content_CommentRequest']
export type ReactionRequest = Schemas['components_content_ReactionRequest']
export type Poll = Schemas['components_content_Poll']
export type PollRequest = Schemas['components_content_PollRequest']
export type VoteRequest = Schemas['components_content_VoteRequest']
export type ModerationQueue = Schemas['components_content_ModerationQueue']
export type ModerationAction = Schemas['components_content_ModerationAction']
export type ModerationSettings = Schemas['components_content_ModerationSettings']
export type ModerationSettingsRequest = Schemas['components_content_ModerationSettingsRequest']
export type ReportRequest = Schemas['components_content_ReportRequest']

export type XClient = components['parameters']['components_auth_XClient']
export type PriceInterval = components['parameters']['paths_communities_components_interval']

// ── Error Class & Problem Helpers ──────────────────────────────────────────────
export class ApiError extends Error {
  status: number
  code: ProblemCode | 'network_error' | 'timeout' | 'unknown'
  title: string
  detail?: string
  errors?: FieldError[]
  fieldErrors: Record<string, string>
  requestId?: string
  retryAfter?: number

  constructor(opts: {
    status: number
    code: ProblemCode | 'network_error' | 'timeout' | 'unknown'
    title: string
    detail?: string
    errors?: FieldError[]
    requestId?: string
    retryAfter?: number
  }) {
    super(opts.detail || opts.title)
    this.name = 'ApiError'
    this.status = opts.status
    this.code = opts.code
    this.title = opts.title
    this.detail = opts.detail
    this.errors = opts.errors
    this.requestId = opts.requestId
    this.retryAfter = opts.retryAfter
    this.fieldErrors = {}
    if (Array.isArray(opts.errors)) {
      for (const err of opts.errors) {
        if (err?.field && err?.message && !this.fieldErrors[err.field]) {
          this.fieldErrors[err.field] = err.message
        }
      }
    }
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

const PROBLEM_MESSAGES: Partial<Record<ProblemCode, string>> = {
  unauthenticated: 'Please sign in to continue.',
  forbidden: 'You do not have permission to do that.',
  csrf: 'Security token expired. Refresh and try again.',
  tier_required: 'Upgrade your membership tier to unlock this content.',
  not_found: 'The requested resource could not be found.',
  validation_failed: 'Please check the highlighted fields.',
  conflict: 'This conflicts with an existing record or action.',
  rate_limited: 'Too many requests. Please wait a moment and try again.',
  plan_limit_reached: 'You have reached your current plan community limit.',
  kyc_required: 'Identity verification is required before proceeding.',
  otp_invalid: 'That code is invalid or expired. Check and try again.',
  otp_locked: 'Too many wrong codes. Request a new code to try again.',
  username_taken: 'That username is already taken.',
  account_suspended: 'This account has been suspended.',
  invalid_credentials: 'Incorrect email or password.',
  password_weak: 'Choose a stronger password (8–128 characters).',
  password_breached: 'This password appeared in a known breach. Choose another.',
  password_wrong: 'Your current password is incorrect.',
  email_taken: 'That email address is already registered.',
  token_invalid: 'This link is invalid or has expired.',
  google_token_invalid: 'Google sign-in could not be verified. Please try again.',
  google_email_unverified: 'Your Google email address must be verified.',
  step_up_required: 'Confirm your identity with a verification code to continue.',
  step_up_unavailable: 'No phone or verified email is available for verification.',
  not_creator: 'Set up your creator account first.',
  bank_account_unverified: 'We could not verify that bank account.',
  bank_unavailable: 'Bank verification is temporarily unavailable.',
  slug_taken: 'That community address is already taken.',
  banned: 'You have been banned from this community.',
  rules_required: 'You must agree to the community rules to join.',
  answers_required: 'Please answer all join questions.',
  invite_only: 'This community is invite-only.',
  not_accepting: 'This community is not accepting new members right now.',
  join_first: 'Join the community free tier before upgrading.',
  already_subscribed: 'You already have an active subscription to this community.',
  payments_unavailable: 'Payments are temporarily unavailable. Please try again shortly.',
  muted: 'You are currently muted in this community.',
  poll_closed: 'This poll has already ended.',
  already_voted: 'You have already voted in this poll.',
  internal: 'Something went wrong on the server. Please try again.',
}

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (isApiError(error)) {
    if (error.code === 'network_error') {
      return 'Unable to reach the Hive API. Check your internet connection or CORS settings and try again.'
    }
    if (error.code === 'timeout') {
      return 'The server is taking too long to respond (it may still be waking up). Please try again.'
    }
    if (error.code === 'rate_limited' && error.retryAfter) {
      return `Too many requests. Please wait ${error.retryAfter} seconds and try again.`
    }
    if (error.detail) return error.detail
    if (error.code !== 'unknown' && PROBLEM_MESSAGES[error.code]) {
      return PROBLEM_MESSAGES[error.code]!
    }
    return error.title || fallback
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

// ── Token & Cookie Management ─────────────────────────────────────────────────
const TOKEN_STORAGE_KEY = 'hive.api.tokens.v1'
let memoryTokens: SessionTokens | null = null

export function getStoredTokens(): SessionTokens | null {
  if (memoryTokens) return memoryTokens
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SessionTokens>
    if (parsed?.access_token && parsed?.refresh_token) {
      memoryTokens = parsed as SessionTokens
      return memoryTokens
    }
  } catch {
    // Ignore storage read failures
  }
  return null
}

export function setStoredTokens(tokens: SessionTokens | null) {
  memoryTokens = tokens
  if (typeof window === 'undefined') return
  try {
    if (tokens) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens))
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage write failures
  }
}

export function clearStoredTokens() {
  setStoredTokens(null)
}

export function getCsrfCookie(): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(/(?:^|;\s*)hv_csrf=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}

export function hasSessionHint(): boolean {
  return Boolean(getStoredTokens()?.access_token || getCsrfCookie())
}

// ── Interceptor Hooks (Cold Start, Auth Expiry, Step-Up) ──────────────────────
type SlowListener = (slowCount: number) => void
type AuthExpiredListener = () => void
type StepUpHandler = () => Promise<boolean>

const slowListeners = new Set<SlowListener>()
const authExpiredListeners = new Set<AuthExpiredListener>()
let stepUpHandler: StepUpHandler | null = null
let activeSlowRequests = 0

function notifySlowListeners() {
  for (const listener of slowListeners) {
    listener(activeSlowRequests)
  }
}

export function subscribeSlowRequests(listener: SlowListener): () => void {
  slowListeners.add(listener)
  listener(activeSlowRequests)
  return () => slowListeners.delete(listener)
}

export function subscribeAuthExpired(listener: AuthExpiredListener): () => void {
  authExpiredListeners.add(listener)
  return () => authExpiredListeners.delete(listener)
}

export function registerStepUpHandler(handler: StepUpHandler | null) {
  stepUpHandler = handler
}

function notifyAuthExpired() {
  for (const listener of authExpiredListeners) {
    listener()
  }
}

// ── Core Request Engine + Interceptors ────────────────────────────────────────
const DEFAULT_TIMEOUT_MS = 45_000
const COLD_START_THRESHOLD_MS = 2_500

const AUTH_NO_REFRESH_PATHS = new Set([
  '/v1/api/auth/password/login',
  '/v1/api/auth/password/register',
  '/v1/api/auth/otp/start',
  '/v1/api/auth/otp/verify',
  '/v1/api/auth/google',
  '/v1/api/auth/refresh',
  '/v1/api/auth/password/forgot',
  '/v1/api/auth/password/reset',
  '/v1/api/auth/email/verify',
])

let refreshInFlight: Promise<boolean> | null = null

async function attemptSessionRefresh(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight

  refreshInFlight = (async () => {
    const tokens = getStoredTokens()
    const csrf = getCsrfCookie()
    // Web cookie clients send an empty body and rely on the refresh cookie;
    // Bearer clients send refresh_token in the body.
    if (!tokens?.refresh_token && !csrf) {
      return false
    }

    const headers: Record<string, string> = {
      Accept: 'application/json, application/problem+json',
      'X-Client': 'web',
    }
    let body: string | undefined
    if (csrf && !tokens?.refresh_token) {
      headers['X-CSRF-Token'] = csrf
    } else if (tokens?.refresh_token) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify({ refresh_token: tokens.refresh_token } satisfies RefreshRequest)
    }

    try {
      const res = await fetch(`${API_BASE_URL}/v1/api/auth/refresh`, {
        method: 'POST',
        headers,
        body,
        credentials: 'include',
      })
      if (!res.ok) {
        clearStoredTokens()
        return false
      }
      const nextTokens = (await res.json()) as SessionTokens
      setStoredTokens(nextTokens)
      return true
    } catch {
      return false
    }
  })().finally(() => {
    refreshInFlight = null
  })

  return refreshInFlight
}

async function parseProblemResponse(res: Response): Promise<ApiError> {
  const retryAfterHeader = res.headers.get('Retry-After')
  const retryAfter = retryAfterHeader ? Number(retryAfterHeader) : undefined

  const text = await res.text().catch(() => '')
  if (text) {
    try {
      const json = JSON.parse(text) as Partial<Problem>
      if (json && typeof json === 'object' && ('code' in json || 'title' in json)) {
        return new ApiError({
          status: json.status ?? res.status,
          code: json.code ?? 'unknown',
          title: json.title || res.statusText || 'Request failed',
          detail: json.detail,
          errors: json.errors,
          requestId: json.request_id,
          retryAfter: Number.isFinite(retryAfter) ? retryAfter : undefined,
        })
      }
    } catch {
      // Fall through to generic status error
    }
  }

  return new ApiError({
    status: res.status,
    code:
      res.status === 401
        ? 'unauthenticated'
        : res.status === 403
          ? 'forbidden'
          : res.status === 404
            ? 'not_found'
            : res.status === 429
              ? 'rate_limited'
              : 'unknown',
    title: res.statusText || `Request failed (${res.status})`,
    retryAfter: Number.isFinite(retryAfter) ? retryAfter : undefined,
  })
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  query?: Record<string, string | number | boolean | undefined | null>
  body?: unknown
  headers?: Record<string, string | undefined>
  idempotencyKey?: string
  skipAuthRefresh?: boolean
  skipStepUp?: boolean
  timeoutMs?: number
  retryOnColdStart?: boolean
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = new URL(`${API_BASE_URL}${path}`)
  if (query) {
    for (const [key, val] of Object.entries(query)) {
      if (val !== undefined && val !== null && val !== '') {
        url.searchParams.set(key, String(val))
      }
    }
  }
  return url.toString()
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method || 'GET'
  const url = buildUrl(path, options.query)
  const isUnsafe = method !== 'GET'
  const canRetryColdStart =
    options.retryOnColdStart ?? (method === 'GET' || Boolean(options.idempotencyKey))

  const execute = async (attempt: number): Promise<Response> => {
    const controller = new AbortController()
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
    let markedSlow = false

    const slowTimer =
      typeof window !== 'undefined'
        ? window.setTimeout(() => {
            markedSlow = true
            activeSlowRequests += 1
            notifySlowListeners()
          }, COLD_START_THRESHOLD_MS)
        : undefined

    const timeoutTimer = setTimeout(() => controller.abort(), timeoutMs)

    const headers: Record<string, string> = {
      Accept: 'application/json, application/problem+json',
    }
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json'
    }
    if (options.idempotencyKey) {
      headers['Idempotency-Key'] = options.idempotencyKey
    }

    const tokens = getStoredTokens()
    if (tokens?.access_token) {
      headers['Authorization'] = `Bearer ${tokens.access_token}`
    } else if (isUnsafe) {
      const csrf = getCsrfCookie()
      if (csrf) {
        headers['X-CSRF-Token'] = csrf
      }
    }

    if (options.headers) {
      for (const [k, v] of Object.entries(options.headers)) {
        if (v !== undefined) headers[k] = v
      }
    }

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        credentials: 'include',
        signal: controller.signal,
      })

      // Retry transient Render wake-up 502/503/504 responses for safe/idempotent ops
      if (
        canRetryColdStart &&
        attempt === 0 &&
        (response.status === 502 || response.status === 503 || response.status === 504) &&
        path !== '/readyz'
      ) {
        await new Promise(resolve => setTimeout(resolve, 1500))
        return execute(1)
      }

      return response
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new ApiError({
          status: 408,
          code: 'timeout',
          title: 'Request timed out',
          detail: 'The server took too long to respond. It may be waking up from sleep.',
        })
      }
      if (canRetryColdStart && attempt === 0) {
        await new Promise(resolve => setTimeout(resolve, 1200))
        return execute(1)
      }
      throw new ApiError({
        status: 0,
        code: 'network_error',
        title: 'Network error',
        detail: err instanceof Error ? err.message : 'Could not connect to the Hive API.',
      })
    } finally {
      clearTimeout(timeoutTimer)
      if (slowTimer !== undefined) clearTimeout(slowTimer)
      if (markedSlow) {
        activeSlowRequests = Math.max(0, activeSlowRequests - 1)
        notifySlowListeners()
      }
    }
  }

  let response = await execute(0)

  // Centralized 401 handler: refresh access token once & retry
  if (response.status === 401 && !options.skipAuthRefresh && !AUTH_NO_REFRESH_PATHS.has(path)) {
    const refreshed = await attemptSessionRefresh()
    if (refreshed) {
      response = await execute(1)
    } else {
      clearStoredTokens()
      notifyAuthExpired()
    }
  }

  // Centralized 403 step_up_required handler: prompt verification & retry once
  if (response.status === 403 && !options.skipStepUp) {
    const cloned = response.clone()
    const error = await parseProblemResponse(cloned)
    if (error.code === 'step_up_required' && stepUpHandler) {
      const verified = await stepUpHandler()
      if (verified) {
        response = await execute(1)
      } else {
        throw error
      }
    } else if (!response.ok) {
      throw error
    }
  }

  if (!response.ok) {
    const error = await parseProblemResponse(response)
    if (response.status === 401 && !AUTH_NO_REFRESH_PATHS.has(path)) {
      clearStoredTokens()
      notifyAuthExpired()
    }
    throw error
  }

  if (response.status === 204 || response.status === 202) {
    const text = await response.text().catch(() => '')
    if (!text) return undefined as T
    try {
      return JSON.parse(text) as T
    } catch {
      return undefined as T
    }
  }

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json') || contentType.includes('application/problem+json')) {
    return (await response.json()) as T
  }
  const text = await response.text().catch(() => '')
  return (text ? JSON.parse(text) : undefined) as T
}

export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// ── Domain-Typed API Endpoints (100% matched to openapi.yaml) ─────────────────

export const systemApi = {
  getLivez: () => apiRequest<LiveStatus>('/livez', { skipAuthRefresh: true }),
  getReadyz: () => apiRequest<ReadyStatus>('/readyz', { skipAuthRefresh: true }),
}

export const authApi = {
  startOtp: (body: OtpStartRequest) =>
    apiRequest<OtpStartResponse>('/v1/api/auth/otp/start', {
      method: 'POST',
      body,
      skipAuthRefresh: true,
    }),

  verifyOtp: (body: OtpVerifyRequest, xClient: XClient = 'web') =>
    apiRequest<LoginResponse>('/v1/api/auth/otp/verify', {
      method: 'POST',
      body,
      headers: { 'X-Client': xClient },
      skipAuthRefresh: true,
    }),

  registerWithPassword: (body: RegisterRequest, xClient: XClient = 'web') =>
    apiRequest<LoginResponse>('/v1/api/auth/password/register', {
      method: 'POST',
      body,
      headers: { 'X-Client': xClient },
      skipAuthRefresh: true,
    }),

  loginWithPassword: (body: PasswordLoginRequest, xClient: XClient = 'web') =>
    apiRequest<LoginResponse>('/v1/api/auth/password/login', {
      method: 'POST',
      body,
      headers: { 'X-Client': xClient },
      skipAuthRefresh: true,
    }),

  loginWithGoogle: (body: GoogleRequest, xClient: XClient = 'web') =>
    apiRequest<LoginResponse>('/v1/api/auth/google', {
      method: 'POST',
      body,
      headers: { 'X-Client': xClient },
      skipAuthRefresh: true,
    }),

  forgotPassword: (body: EmailRequest) =>
    apiRequest<void>('/v1/api/auth/password/forgot', {
      method: 'POST',
      body,
      skipAuthRefresh: true,
    }),

  resetPassword: (body: ResetPasswordRequest) =>
    apiRequest<void>('/v1/api/auth/password/reset', {
      method: 'POST',
      body,
      skipAuthRefresh: true,
    }),

  verifyEmail: (body: TokenRequest) =>
    apiRequest<User>('/v1/api/auth/email/verify', {
      method: 'POST',
      body,
      skipAuthRefresh: true,
    }),

  refreshSession: (body?: RefreshRequest, xClient: XClient = 'web') =>
    apiRequest<SessionTokens>('/v1/api/auth/refresh', {
      method: 'POST',
      body,
      headers: { 'X-Client': xClient },
      skipAuthRefresh: true,
    }),

  logout: () =>
    apiRequest<void>('/v1/api/auth/logout', {
      method: 'POST',
      skipAuthRefresh: true,
    }),

  startStepUp: () =>
    apiRequest<OtpStartResponse>('/v1/api/auth/step-up/start', {
      method: 'POST',
    }),

  verifyStepUp: (body: OtpVerifyRequest) =>
    apiRequest<StepUpResponse>('/v1/api/auth/step-up/verify', {
      method: 'POST',
      body,
    }),
}

export const meApi = {
  getMe: () => apiRequest<User>('/v1/api/me'),

  updateMe: (body: UpdateMeRequest) =>
    apiRequest<User>('/v1/api/me', {
      method: 'PATCH',
      body,
    }),

  requestEmail: (body: EmailRequest) =>
    apiRequest<void>('/v1/api/me/email', {
      method: 'POST',
      body,
    }),

  changePassword: (body: ChangePasswordRequest) =>
    apiRequest<void>('/v1/api/me/password', {
      method: 'PUT',
      body,
    }),

  listSessions: () =>
    apiRequest<{ data: Session[] }>('/v1/api/me/sessions'),

  revokeSession: (id: string) =>
    apiRequest<void>(`/v1/api/me/sessions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
}

export const creatorApi = {
  getCreator: () => apiRequest<Creator>('/v1/api/creator'),

  onboardCreator: (body?: LegalNameRequest) =>
    apiRequest<Creator>('/v1/api/creator/onboard', {
      method: 'POST',
      body: body ?? {},
    }),

  updateCreator: (body: LegalNameRequest) =>
    apiRequest<Creator>('/v1/api/creator', {
      method: 'PATCH',
      body,
    }),

  listCreatorCommunities: () =>
    apiRequest<{ data: CommunityWithRole[] }>('/v1/api/creator/communities'),
}

export const payoutsApi = {
  listBanks: () =>
    apiRequest<{ data: Bank[] }>('/v1/api/banks'),

  listBankAccounts: () =>
    apiRequest<{ data: BankAccount[] }>('/v1/api/me/bank-accounts'),

  addBankAccount: (body: AddBankAccountRequest) =>
    apiRequest<BankAccount>('/v1/api/me/bank-accounts', {
      method: 'POST',
      body,
    }),

  removeBankAccount: (id: string) =>
    apiRequest<void>(`/v1/api/me/bank-accounts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  setDefaultBankAccount: (id: string) =>
    apiRequest<void>(`/v1/api/me/bank-accounts/${encodeURIComponent(id)}/default`, {
      method: 'POST',
    }),
}

export const communitiesApi = {
  createCommunity: (body: CreateCommunityRequest) =>
    apiRequest<Community>('/v1/api/communities', {
      method: 'POST',
      body,
    }),

  checkSlug: (slug: string) =>
    apiRequest<{ slug: string; available: boolean }>('/v1/api/communities/slug-available', {
      query: { slug },
    }),

  getCommunityBySlug: (slug: string) =>
    apiRequest<PublicCommunity>(`/v1/api/communities/by-slug/${encodeURIComponent(slug)}`),
}

export const studioApi = {
  getStudio: (cid: string) =>
    apiRequest<Studio>(`/v1/api/communities/${encodeURIComponent(cid)}`),

  updateCommunity: (cid: string, body: UpdateCommunityRequest) =>
    apiRequest<Community>(`/v1/api/communities/${encodeURIComponent(cid)}`, {
      method: 'PATCH',
      body,
    }),

  updateCommunitySettings: (cid: string, body: CommunitySettingsRequest) =>
    apiRequest<CommunitySettings>(`/v1/api/communities/${encodeURIComponent(cid)}/settings`, {
      method: 'PATCH',
      body,
    }),

  listStaff: (cid: string) =>
    apiRequest<{ data: StaffMember[] }>(`/v1/api/communities/${encodeURIComponent(cid)}/staff`),

  addStaff: (cid: string, body: AddStaffRequest) =>
    apiRequest<void>(`/v1/api/communities/${encodeURIComponent(cid)}/staff`, {
      method: 'POST',
      body,
    }),

  setStaffRole: (cid: string, uid: string, body: StaffRoleRequest) =>
    apiRequest<void>(
      `/v1/api/communities/${encodeURIComponent(cid)}/staff/${encodeURIComponent(uid)}`,
      { method: 'PATCH', body }
    ),

  removeStaff: (cid: string, uid: string) =>
    apiRequest<void>(
      `/v1/api/communities/${encodeURIComponent(cid)}/staff/${encodeURIComponent(uid)}`,
      { method: 'DELETE' }
    ),

  publishTheme: (cid: string, body: ThemeRequest) =>
    apiRequest<ThemeResponse>(`/v1/api/communities/${encodeURIComponent(cid)}/theme`, {
      method: 'PUT',
      body,
    }),

  listTiers: (cid: string) =>
    apiRequest<{ data: Tier[] }>(`/v1/api/communities/${encodeURIComponent(cid)}/tiers`),

  createTier: (cid: string, body: TierRequest) =>
    apiRequest<Tier>(`/v1/api/communities/${encodeURIComponent(cid)}/tiers`, {
      method: 'POST',
      body,
    }),

  updateTier: (cid: string, tid: string, body: TierRequest) =>
    apiRequest<Tier>(
      `/v1/api/communities/${encodeURIComponent(cid)}/tiers/${encodeURIComponent(tid)}`,
      { method: 'PATCH', body }
    ),

  archiveTier: (cid: string, tid: string) =>
    apiRequest<void>(
      `/v1/api/communities/${encodeURIComponent(cid)}/tiers/${encodeURIComponent(tid)}`,
      { method: 'DELETE' }
    ),

  setTierPrice: (cid: string, tid: string, interval: PriceInterval, body: PriceRequest) =>
    apiRequest<Tier>(
      `/v1/api/communities/${encodeURIComponent(cid)}/tiers/${encodeURIComponent(tid)}/prices/${encodeURIComponent(interval)}`,
      { method: 'PUT', body }
    ),

  removeTierPrice: (cid: string, tid: string, interval: PriceInterval) =>
    apiRequest<Tier>(
      `/v1/api/communities/${encodeURIComponent(cid)}/tiers/${encodeURIComponent(tid)}/prices/${encodeURIComponent(interval)}`,
      { method: 'DELETE' }
    ),
}

export const membershipApi = {
  listMyCommunities: () =>
    apiRequest<{ data: MyCommunity[] }>('/v1/api/me/communities'),

  getMembership: (cid: string) =>
    apiRequest<Membership>(`/v1/api/communities/${encodeURIComponent(cid)}/membership`),

  joinCommunity: (cid: string, body?: JoinRequest) =>
    apiRequest<Membership>(`/v1/api/communities/${encodeURIComponent(cid)}/join`, {
      method: 'POST',
      body: body ?? {},
    }),

  leaveCommunity: (cid: string) =>
    apiRequest<void>(`/v1/api/communities/${encodeURIComponent(cid)}/leave`, {
      method: 'POST',
    }),
}

export const billingApi = {
  subscribe: (cid: string, body: SubscribeRequest, idempotencyKey = createIdempotencyKey()) =>
    apiRequest<Checkout>(`/v1/api/communities/${encodeURIComponent(cid)}/subscribe`, {
      method: 'POST',
      body,
      idempotencyKey,
    }),

  listMySubscriptions: () =>
    apiRequest<{ data: Subscription[] }>('/v1/api/me/subscriptions'),

  cancelSubscription: (cid: string) =>
    apiRequest<Subscription>(
      `/v1/api/communities/${encodeURIComponent(cid)}/membership/cancel`,
      { method: 'POST' }
    ),

  resumeSubscription: (cid: string) =>
    apiRequest<Subscription>(
      `/v1/api/communities/${encodeURIComponent(cid)}/membership/resume`,
      { method: 'POST' }
    ),

  getOrder: (id: string) =>
    apiRequest<Order>(`/v1/api/orders/${encodeURIComponent(id)}`),

  verifyOrder: (id: string) =>
    apiRequest<Order>(`/v1/api/orders/${encodeURIComponent(id)}/verify`, {
      method: 'POST',
    }),
}

export const contentApi = {
  listSpaces: (cid: string) =>
    apiRequest<{ data: Space[] }>(`/v1/api/communities/${encodeURIComponent(cid)}/spaces`),

  createSpace: (cid: string, body: SpaceRequest) =>
    apiRequest<Space>(`/v1/api/communities/${encodeURIComponent(cid)}/spaces`, {
      method: 'POST',
      body,
    }),

  updateSpace: (cid: string, sid: string, body: SpaceRequest) =>
    apiRequest<Space>(
      `/v1/api/communities/${encodeURIComponent(cid)}/spaces/${encodeURIComponent(sid)}`,
      { method: 'PATCH', body }
    ),

  deleteSpace: (cid: string, sid: string) =>
    apiRequest<void>(
      `/v1/api/communities/${encodeURIComponent(cid)}/spaces/${encodeURIComponent(sid)}`,
      { method: 'DELETE' }
    ),

  reorderSpaces: (cid: string, spaceIds: string[]) =>
    apiRequest<void>(`/v1/api/communities/${encodeURIComponent(cid)}/spaces/order`, {
      method: 'PUT',
      body: { space_ids: spaceIds },
    }),

  getFeed: (cid: string, params?: { limit?: number; cursor?: string }) =>
    apiRequest<FeedPage>(`/v1/api/communities/${encodeURIComponent(cid)}/feed`, {
      query: params,
    }),

  listSpacePosts: (cid: string, sid: string, params?: { limit?: number; cursor?: string }) =>
    apiRequest<FeedPage>(
      `/v1/api/communities/${encodeURIComponent(cid)}/spaces/${encodeURIComponent(sid)}/posts`,
      { query: params }
    ),

  createPost: (cid: string, sid: string, body: PostRequest) =>
    apiRequest<Post>(
      `/v1/api/communities/${encodeURIComponent(cid)}/spaces/${encodeURIComponent(sid)}/posts`,
      { method: 'POST', body }
    ),

  getPost: (id: string) =>
    apiRequest<Post>(`/v1/api/posts/${encodeURIComponent(id)}`),

  updatePost: (id: string, body: UpdatePostRequest) =>
    apiRequest<Post>(`/v1/api/posts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body,
    }),

  deletePost: (id: string) =>
    apiRequest<void>(`/v1/api/posts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  reactToPost: (id: string, body: ReactionRequest = { kind: 'heart' }) =>
    apiRequest<void>(`/v1/api/posts/${encodeURIComponent(id)}/reaction`, {
      method: 'PUT',
      body,
    }),

  unreactToPost: (id: string) =>
    apiRequest<void>(`/v1/api/posts/${encodeURIComponent(id)}/reaction`, {
      method: 'DELETE',
    }),

  listComments: (id: string, params?: { limit?: number; cursor?: string }) =>
    apiRequest<{ data: Comment[]; next_cursor: string }>(
      `/v1/api/posts/${encodeURIComponent(id)}/comments`,
      { query: params }
    ),

  createComment: (id: string, body: CommentRequest) =>
    apiRequest<Comment>(`/v1/api/posts/${encodeURIComponent(id)}/comments`, {
      method: 'POST',
      body,
    }),

  deleteComment: (id: string) =>
    apiRequest<void>(`/v1/api/comments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  reactToComment: (id: string, body: ReactionRequest = { kind: 'heart' }) =>
    apiRequest<void>(`/v1/api/comments/${encodeURIComponent(id)}/reaction`, {
      method: 'PUT',
      body,
    }),

  unreactToComment: (id: string) =>
    apiRequest<void>(`/v1/api/comments/${encodeURIComponent(id)}/reaction`, {
      method: 'DELETE',
    }),

  listPolls: (cid: string) =>
    apiRequest<{ data: Poll[] }>(`/v1/api/communities/${encodeURIComponent(cid)}/polls`),

  createPoll: (cid: string, body: PollRequest) =>
    apiRequest<Poll>(`/v1/api/communities/${encodeURIComponent(cid)}/polls`, {
      method: 'POST',
      body,
    }),

  getPoll: (id: string) =>
    apiRequest<Poll>(`/v1/api/polls/${encodeURIComponent(id)}`),

  votePoll: (id: string, body: VoteRequest) =>
    apiRequest<Poll>(`/v1/api/polls/${encodeURIComponent(id)}/votes`, {
      method: 'POST',
      body,
    }),

  endPoll: (id: string) =>
    apiRequest<Poll>(`/v1/api/polls/${encodeURIComponent(id)}/end`, {
      method: 'POST',
    }),
}

export const moderationApi = {
  getModerationQueue: (cid: string) =>
    apiRequest<ModerationQueue>(`/v1/api/communities/${encodeURIComponent(cid)}/moderation/queue`),

  moderate: (cid: string, body: ModerationAction) =>
    apiRequest<void>(`/v1/api/communities/${encodeURIComponent(cid)}/moderation/actions`, {
      method: 'POST',
      body,
    }),

  getModerationSettings: (cid: string) =>
    apiRequest<ModerationSettings>(
      `/v1/api/communities/${encodeURIComponent(cid)}/moderation/settings`
    ),

  updateModerationSettings: (cid: string, body: ModerationSettingsRequest) =>
    apiRequest<ModerationSettings>(
      `/v1/api/communities/${encodeURIComponent(cid)}/moderation/settings`,
      { method: 'PATCH', body }
    ),

  report: (body: ReportRequest) =>
    apiRequest<void>('/v1/api/reports', {
      method: 'POST',
      body,
    }),
}
