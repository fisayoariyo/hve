'use client'

import { Suspense, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, Check, Copy, Plus, Trash2, Upload, Users } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { Switch } from '@/components/ui/switch'
import { getApiErrorMessage, isApiError, moderationApi, studioApi, type PriceInterval } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
import { usePrototype } from '@/lib/prototype-state'

type ToolScreen = 'details' | 'team' | 'moderation' | 'quests' | 'pricing' | 'selar' | 'coupons' | 'failed-payments' | 'checkout' | 'integrations' | 'plans' | 'import'
type Quest = { name: string; action: string; xp: number; enabled: boolean }
type Coupon = { code: string; offer: string; used: number; limit: number; enabled: boolean; expiry?: string }
type ProductLink = { name: string; type: string; price: number; buyers: number; access: string }
type FailedPayment = { name: string; tier: string; amount: number; failedOn: string; reminders: number; recovered: boolean; reason: string; next: string; tries: number }
type CommunityDetails = { name: string; slug: string; category: string; about: string; city: string; visibility: 'public' | 'unlisted' | 'private' }
type GameSettings = { levels: { name: string; xp: number }[]; actions: { name: string; xp: number }[] }
type RecoverySettings = { tries: string; days: string; grace: string; remind: boolean; winback: boolean }

const SCREEN_TITLES: Record<ToolScreen, string> = {
  details: 'Community details',
  team: 'Team and roles',
  moderation: 'Moderation',
  quests: 'Quests and levels',
  pricing: 'Pricing',
  selar: 'Selar products',
  coupons: 'Coupons',
  'failed-payments': 'Failed payments',
  checkout: 'Checkout and currencies',
  integrations: 'Integrations',
  plans: 'Creator plans',
  import: 'Import a group',
}

const INITIAL_QUESTS: Quest[] = [
  { name: 'Vote in a poll', action: 'Vote in any community poll', xp: 20, enabled: true },
  { name: 'Say hi in Wins', action: 'Post an introduction', xp: 50, enabled: true },
  { name: 'Comment on a post', action: 'Leave a useful comment', xp: 10, enabled: true },
]
const INITIAL_COUPONS: Coupon[] = [
  { code: 'HALO10', offer: '10% off · Everything', used: 41, limit: 100, enabled: true, expiry: '31 Dec 2026' },
  { code: 'INNER20', offer: '20% off · Inner Circle (first month)', used: 88, limit: 0, enabled: true, expiry: 'No end date' },
  { code: 'DETTY5K', offer: '₦5,000 off · Drum Mixing Masterclass', used: 12, limit: 50, enabled: false, expiry: '2 Jan 2027' },
]
const INITIAL_PRODUCTS: ProductLink[] = [
  { name: 'Halo Drum Kit Vol. 1', type: 'Digital download', price: 12000, buyers: 166, access: '' },
  { name: 'Drum Mixing Masterclass', type: 'Course', price: 25000, buyers: 214, access: 'inner' },
  { name: 'Harmattan Tapes', type: 'Music', price: 4000, buyers: 730, access: 'free' },
]
const INITIAL_FAILED: FailedPayment[] = [
  { name: 'Zara Musa', tier: 'Inner Circle', amount: 5000, failedOn: 'Card declined (insufficient funds)', reminders: 1, recovered: false, reason: 'insufficient funds', next: 'Retry Thu', tries: 1 },
  { name: 'Halima Sani', tier: 'Inner Circle', amount: 5000, failedOn: 'Card expired', reminders: 2, recovered: false, reason: 'card expired', next: 'Retry Fri', tries: 2 },
  { name: 'Bayo Aina', tier: 'Inner Circle', amount: 50000, failedOn: 'Bank declined', reminders: 1, recovered: false, reason: 'bank declined', next: 'Last try Sat', tries: 3 },
]
const INITIAL_GAME_SETTINGS: GameSettings = {
  levels: [{ name: 'Newbie', xp: 0 }, { name: 'Regular', xp: 300 }, { name: 'Insider', xp: 1000 }, { name: 'Legend', xp: 2500 }],
  actions: [{ name: 'Post in the feed', xp: 10 }, { name: 'Comment', xp: 3 }, { name: 'Join a live', xp: 25 }, { name: 'Buy a drop', xp: 15 }, { name: '7-day streak', xp: 50 }],
}
const INITIAL_RECOVERY: RecoverySettings = { tries: '3', days: '7', grace: '3', remind: true, winback: true }
const INTEGRATIONS = [
  ['Meta Pixel', 'Track joins and sales from Instagram ads'],
  ['Google Analytics', 'See where visitors come from'],
  ['Zapier', 'Send new members to thousands of apps'],
  ['Mailchimp', 'Sync members to your email list'],
  ['WhatsApp Business', 'Send reminders and receipts on WhatsApp'],
  ['Discord', 'Give Inner Circle a Discord role'],
] as const
const COMMUNITY_CATEGORIES = [
  'music',
  'comedy',
  'coaching',
  'education',
  'fitness',
  'art',
  'film',
  'gaming',
  'tech',
  'business',
  'faith',
  'fashion',
  'food',
  'lifestyle',
  'sports',
  'other',
] as const

const PLANS = [
  { id: 'starter', name: 'Starter', price: 'Free', fee: '10% fee', features: ['1 community, 3 products', 'Live and gifting', 'Colours only', '3 Jenny AI sessions a month', '4 email broadcasts'] },
  { id: 'pro', name: 'Pro', price: '₦15,000/mo', fee: '7% fee', features: ['Unlimited products and masterclasses', 'Ticketed lives', 'Fonts, icons, labels, domain', 'Full Jenny AI', 'All email journeys'] },
  { id: 'label', name: 'Label', price: '₦60,000/mo', fee: '5% fee', features: ['Up to 10 communities', 'Team roles', 'Multi-community dashboard', 'Shared Jenny AI', 'Dedicated manager'] },
] as const

const naira = (value: number) => `₦${value.toLocaleString('en-NG')}`
const listGuard = <T,>(value: unknown, guard: (item: unknown) => item is T): value is T[] => Array.isArray(value) && value.every(guard)
const isQuest = (item: unknown): item is Quest => {
  if (!item || typeof item !== 'object') return false
  const quest = item as Record<string, unknown>
  return typeof quest.name === 'string' && typeof quest.action === 'string' && Number.isFinite(quest.xp) && typeof quest.enabled === 'boolean'
}
const isCoupon = (item: unknown): item is Coupon => {
  if (!item || typeof item !== 'object') return false
  const coupon = item as Record<string, unknown>
  return typeof coupon.code === 'string' && typeof coupon.offer === 'string' && Number.isFinite(coupon.used) && Number.isFinite(coupon.limit) && typeof coupon.enabled === 'boolean' && (typeof coupon.expiry === 'string' || coupon.expiry === undefined)
}
const isProductLink = (item: unknown): item is ProductLink => {
  if (!item || typeof item !== 'object') return false
  const product = item as Record<string, unknown>
  return typeof product.name === 'string' && typeof product.type === 'string' && Number.isFinite(product.price) && Number.isFinite(product.buyers) && typeof product.access === 'string'
}
const isFailedPayment = (item: unknown): item is FailedPayment => {
  if (!item || typeof item !== 'object') return false
  const payment = item as Record<string, unknown>
  return typeof payment.name === 'string' && typeof payment.tier === 'string' && Number.isFinite(payment.amount) && typeof payment.recovered === 'boolean' && typeof payment.reason === 'string' && typeof payment.next === 'string' && Number.isFinite(payment.tries)
}
const isGameSettings = (item: unknown): item is GameSettings => {
  if (!item || typeof item !== 'object') return false
  const settings = item as Record<string, unknown>
  const validRows = (rows: unknown): rows is { name: string; xp: number }[] => Array.isArray(rows) && rows.every(row => {
    if (!row || typeof row !== 'object') return false
    const item = row as Record<string, unknown>
    return typeof item.name === 'string' && typeof item.xp === 'number' && Number.isInteger(item.xp) && item.xp >= 0
  })
  return validRows(settings.levels) && validRows(settings.actions)
}
const isRecoverySettings = (item: unknown): item is RecoverySettings => {
  if (!item || typeof item !== 'object') return false
  const settings = item as Record<string, unknown>
  return ['2', '3', '4'].includes(String(settings.tries)) && ['3', '7', '14'].includes(String(settings.days)) && ['0', '3', '7'].includes(String(settings.grace)) && typeof settings.remind === 'boolean' && typeof settings.winback === 'boolean'
}

function CreatorToolsContent() {
  const searchParams = useSearchParams()
  const requested = searchParams.get('screen')
  const screen: ToolScreen = requested && Object.prototype.hasOwnProperty.call(SCREEN_TITLES, requested) ? requested as ToolScreen : 'import'
  const { state, showToast, openModal } = usePrototype()
  const queryClient = useQueryClient()
  const {
    user,
    creator,
    activeCreatorCommunityId,
    activeCreatorCommunity,
    isAuthenticated,
    refreshCreator,
  } = useHiveAuth()
  const cid = activeCreatorCommunityId
  const [loadError, setLoadError] = useState('')
  const [quests, setQuests] = useState(INITIAL_QUESTS)
  const [coupons, setCoupons] = useState(INITIAL_COUPONS)
  const [products, setProducts] = useState(INITIAL_PRODUCTS)
  const [failedPayments, setFailedPayments] = useState(INITIAL_FAILED)
  const [newStaffUserId, setNewStaffUserId] = useState('')
  const [newStaffRole, setNewStaffRole] = useState<'admin' | 'moderator' | 'finance'>('moderator')
  const [staffError, setStaffError] = useState('')
  const [newQuest, setNewQuest] = useState({ name: '', action: '', xp: '20' })
  const [couponFormOpen, setCouponFormOpen] = useState(false)
  const [questFormOpen, setQuestFormOpen] = useState(false)
  const [detailsDraft, setDetailsDraft] = useState<Partial<CommunityDetails & { tagline: string; member_word: string }>>({})
  const [detailsError, setDetailsError] = useState('')
  const [wordDraft, setWordDraft] = useState('')
  const [moderationError, setModerationError] = useState('')
  const [integrations, setIntegrations] = useState([true, true, false, false, true, false])
  const [selectedTierId, setSelectedTierId] = useState('')
  const [pricingOverrides, setPricingOverrides] = useState<Record<string, {
    monthly?: string
    yearly?: string
    lifetime?: string
    payWhatYouWant?: string
    trial?: string
    monthlyEnabled?: boolean
    yearlyEnabled?: boolean
    lifetimeEnabled?: boolean
    payWhatYouWantEnabled?: boolean
  }>>({})
  const [pricingError, setPricingError] = useState('')
  const [checkout, setCheckout] = useState({ USD: true, GHS: true, KES: true, GBP: false, vat: false, reminders: true, phone: 'optional', note: 'Thanks for supporting the studio!' })
  const [couponCode, setCouponCode] = useState({ code: '', discount: '10', discountType: 'percent', audience: 'Everything', limit: '100', expiry: '' })
  const [gameSettings, setGameSettings] = useState(INITIAL_GAME_SETTINGS)
  const [recovery, setRecovery] = useState(INITIAL_RECOVERY)
  const [pastBuyersInvited, setPastBuyersInvited] = useState(false)
  const [importStep, setImportStep] = useState(0)
  const [importSource, setImportSource] = useState<'wa' | 'tg' | 'csv' | ''>('')
  const [importFileName, setImportFileName] = useState('')
  const [importCount, setImportCount] = useState(0)
  const [inviteCount, setInviteCount] = useState(0)
  const [importTier, setImportTier] = useState('free')
  const [inviteMessage, setInviteMessage] = useState("We're moving from the group to our community on Hive. Tap to join:")
  const [sendWhatsApp, setSendWhatsApp] = useState(true)
  const [importError, setImportError] = useState('')
  const [loaded, setLoaded] = useState(false)

  const studioQuery = useQuery({
    queryKey: ['studio', cid],
    queryFn: () => studioApi.getStudio(cid!),
    enabled: isAuthenticated && Boolean(cid) && screen === 'details',
  })

  const staffQuery = useQuery({
    queryKey: ['staff', cid],
    queryFn: () => studioApi.listStaff(cid!),
    enabled: isAuthenticated && Boolean(cid) && screen === 'team',
  })

  const modQueueQuery = useQuery({
    queryKey: ['moderation-queue', cid],
    queryFn: () => moderationApi.getModerationQueue(cid!),
    enabled: isAuthenticated && Boolean(cid) && screen === 'moderation',
  })

  const modSettingsQuery = useQuery({
    queryKey: ['moderation-settings', cid],
    queryFn: () => moderationApi.getModerationSettings(cid!),
    enabled: isAuthenticated && Boolean(cid) && screen === 'moderation',
  })

  const tiersQuery = useQuery({
    queryKey: ['tiers', cid],
    queryFn: () => studioApi.listTiers(cid!),
    enabled: isAuthenticated && Boolean(cid) && screen === 'pricing',
  })

  const paidTiers = useMemo(
    () => (tiersQuery.data?.data ?? []).filter(tier => !tier.is_free),
    [tiersQuery.data]
  )
  const activePricingTier = useMemo(
    () => paidTiers.find(t => t.id === selectedTierId) ?? paidTiers[0] ?? null,
    [paidTiers, selectedTierId]
  )

  const serverCommunity = studioQuery.data?.community
  const communityDetails: CommunityDetails = {
    name: detailsDraft.name ?? serverCommunity?.name ?? '',
    slug: serverCommunity?.slug ?? '',
    category: detailsDraft.category ?? serverCommunity?.category ?? 'music',
    about: detailsDraft.about ?? serverCommunity?.about ?? '',
    city: detailsDraft.city ?? serverCommunity?.city ?? '',
    visibility: detailsDraft.visibility ?? serverCommunity?.visibility ?? 'public',
  }
  const taglineDraft = detailsDraft.tagline ?? serverCommunity?.tagline ?? ''
  const memberWordDraft = detailsDraft.member_word ?? serverCommunity?.member_word ?? ''
  const setCommunityDetails = (updater: (current: CommunityDetails) => CommunityDetails) => {
    setDetailsDraft(prev => {
      const next = updater({
        name: prev.name ?? serverCommunity?.name ?? '',
        slug: serverCommunity?.slug ?? '',
        category: prev.category ?? serverCommunity?.category ?? 'music',
        about: prev.about ?? serverCommunity?.about ?? '',
        city: prev.city ?? serverCommunity?.city ?? '',
        visibility: prev.visibility ?? serverCommunity?.visibility ?? 'public',
      })
      return { ...prev, ...next }
    })
  }

  const basePricing = useMemo(() => {
    if (!activePricingTier) {
      return {
        monthly: '5000',
        yearly: '50000',
        lifetime: '150000',
        payWhatYouWant: '2000',
        trial: '7',
        monthlyEnabled: true,
        yearlyEnabled: false,
        lifetimeEnabled: false,
        payWhatYouWantEnabled: false,
      }
    }
    const monthPrice = activePricingTier.prices.find(p => p.interval === 'month')
    const yearPrice = activePricingTier.prices.find(p => p.interval === 'year')
    const lifetimePrice = activePricingTier.prices.find(p => p.interval === 'lifetime')
    return {
      monthly: monthPrice ? String(Math.round(monthPrice.price.amount / 100)) : '5000',
      yearly: yearPrice ? String(Math.round(yearPrice.price.amount / 100)) : '50000',
      lifetime: lifetimePrice ? String(Math.round(lifetimePrice.price.amount / 100)) : '150000',
      payWhatYouWant: monthPrice?.pwyw_min ? String(Math.round(monthPrice.pwyw_min.amount / 100)) : '2000',
      trial: String(activePricingTier.trial_days ?? 0),
      monthlyEnabled: Boolean(monthPrice),
      yearlyEnabled: Boolean(yearPrice),
      lifetimeEnabled: Boolean(lifetimePrice),
      payWhatYouWantEnabled: Boolean(monthPrice?.pwyw_min),
    }
  }, [activePricingTier])

  const pricing = {
    ...basePricing,
    ...(activePricingTier ? pricingOverrides[activePricingTier.id] : undefined),
  }

  const setPricing = (
    updater: (current: typeof basePricing) => typeof basePricing
  ) => {
    if (!activePricingTier) return
    setPricingOverrides(prev => {
      const current = { ...basePricing, ...prev[activePricingTier.id] }
      return { ...prev, [activePricingTier.id]: updater(current) }
    })
  }

  const updateCommunityMutation = useMutation({
    mutationFn: (body: Parameters<typeof studioApi.updateCommunity>[1]) =>
      studioApi.updateCommunity(cid!, body),
    onSuccess: async () => {
      setDetailsDraft({})
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['studio', cid] }),
        refreshCreator(),
      ])
      setDetailsError('')
      showToast('Community details saved.')
    },
    onError: error => setDetailsError(getApiErrorMessage(error)),
  })

  const addStaffMutation = useMutation({
    mutationFn: (body: { user_id: string; role: 'admin' | 'moderator' | 'finance' }) =>
      studioApi.addStaff(cid!, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['staff', cid] })
      setNewStaffUserId('')
      setStaffError('')
      showToast('Team member added.')
    },
    onError: error => setStaffError(getApiErrorMessage(error)),
  })

  const setStaffRoleMutation = useMutation({
    mutationFn: ({ uid, role }: { uid: string; role: 'admin' | 'moderator' | 'finance' }) =>
      studioApi.setStaffRole(cid!, uid, { role }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['staff', cid] })
      showToast('Role updated.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const removeStaffMutation = useMutation({
    mutationFn: (uid: string) => studioApi.removeStaff(cid!, uid),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['staff', cid] })
      showToast('Removed from team.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const moderateMutation = useMutation({
    mutationFn: (payload: Parameters<typeof moderationApi.moderate>[1]) =>
      moderationApi.moderate(cid!, payload),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['moderation-queue', cid] }),
        queryClient.invalidateQueries({ queryKey: ['feed', cid] }),
      ])
      showToast(variables.action === 'approve' ? 'Approved.' : 'Removed.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const updateModSettingsMutation = useMutation({
    mutationFn: (body: Parameters<typeof moderationApi.updateModerationSettings>[1]) =>
      moderationApi.updateModerationSettings(cid!, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['moderation-settings', cid] })
      setModerationError('')
      showToast('Moderation settings updated.')
    },
    onError: error => setModerationError(getApiErrorMessage(error)),
  })

  const savePricingMutation = useMutation({
    mutationFn: async () => {
      if (!cid || !activePricingTier) throw new Error('Select a paid tier first.')
      const trialDays = Number(pricing.trial) || 0
      if (trialDays !== activePricingTier.trial_days) {
        await studioApi.updateTier(cid, activePricingTier.id, { trial_days: trialDays })
      }
      const monthlyNaira = Number(pricing.monthly)
      const pwywNaira = Number(pricing.payWhatYouWant)
      const intervals: {
        interval: PriceInterval
        enabled: boolean
        amountNaira: number
        pwywMinNaira?: number
      }[] = [
        {
          interval: 'month',
          enabled: pricing.monthlyEnabled,
          amountNaira: monthlyNaira,
          pwywMinNaira: pricing.payWhatYouWantEnabled ? pwywNaira : undefined,
        },
        { interval: 'year', enabled: pricing.yearlyEnabled, amountNaira: Number(pricing.yearly) },
        { interval: 'lifetime', enabled: pricing.lifetimeEnabled, amountNaira: Number(pricing.lifetime) },
      ]

      for (const item of intervals) {
        const existing = activePricingTier.prices.find(p => p.interval === item.interval)
        if (item.enabled) {
          if (!Number.isFinite(item.amountNaira) || item.amountNaira < 100) {
            throw new Error(`The ${item.interval} price must be at least ₦100.`)
          }
          const body: { amount: number; pwyw_min?: number } = {
            amount: Math.round(item.amountNaira * 100),
          }
          if (item.pwywMinNaira !== undefined) {
            if (!Number.isFinite(item.pwywMinNaira) || item.pwywMinNaira < 100) {
              throw new Error('Minimum pay-what-you-want price must be at least ₦100.')
            }
            body.pwyw_min = Math.round(item.pwywMinNaira * 100)
          }
          await studioApi.setTierPrice(cid, activePricingTier.id, item.interval, body)
        } else if (existing) {
          await studioApi.removeTierPrice(cid, activePricingTier.id, item.interval)
        }
      }
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tiers', cid] }),
        queryClient.invalidateQueries({ queryKey: ['studio', cid] }),
      ])
      setPricingError('')
      showToast('Pricing updated.')
    },
    onError: error => setPricingError(getApiErrorMessage(error)),
  })

  const persist = <T,>(key: string, value: T) => {
    if (state.x.guest) {
      openModal('account')
      return false
    }
    if (state.x.offline) {
      showToast('No internet connection. Changes were not saved.')
      return false
    }
    try {
      localStorage.setItem(`nectrr-hive.creator-${key}.v1`, JSON.stringify(value))
      return true
    } catch {
      setLoadError('Changes could not be saved in this browser.')
      return false
    }
  }

  const saveQuests = (next: Quest[]) => {
    if (!persist('quests', next)) return false
    setQuests(next)
    return true
  }
  const saveCoupons = (next: Coupon[]) => {
    if (!persist('coupons', next)) return false
    setCoupons(next)
    return true
  }
  const saveProducts = (next: ProductLink[]) => {
    if (!persist('selar-products', next)) return false
    setProducts(next)
    return true
  }
  const saveFailed = (next: FailedPayment[]) => {
    if (!persist('failed-payments', next)) return false
    setFailedPayments(next)
    return true
  }
  const updateRecovery = (patch: Partial<RecoverySettings>) => {
    const next = { ...recovery, ...patch }
    if (!persist('recovery', next)) return false
    setRecovery(next)
    return true
  }

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const readList = <T,>(key: string, guard: (item: unknown) => item is T): T[] | null => {
        const raw = localStorage.getItem(`nectrr-hive.creator-${key}.v1`)
        if (raw === null) return null
        const parsed: unknown = JSON.parse(raw)
        if (!listGuard(parsed, guard)) throw new Error(`Saved ${key} data has an invalid format.`)
        return parsed
      }
      const savedQuests = readList('quests', isQuest)
      const savedCoupons = readList('coupons', isCoupon)
      const savedProducts = readList('selar-products', isProductLink)
      const savedFailedPayments = readList('failed-payments', isFailedPayment)
      const savedGame = localStorage.getItem('nectrr-hive.creator-game-settings.v1')
      const savedRecovery = localStorage.getItem('nectrr-hive.creator-recovery.v1')
      const savedBuyerInvites = localStorage.getItem('nectrr-hive.creator-selar-invites.v1')
      if (savedQuests) setQuests(savedQuests)
      if (savedCoupons) setCoupons(savedCoupons)
      if (savedProducts) setProducts(savedProducts)
      if (savedFailedPayments) setFailedPayments(savedFailedPayments)
      if (savedGame) {
        const parsed: unknown = JSON.parse(savedGame)
        if (!isGameSettings(parsed)) throw new Error('Saved quest settings have an invalid format.')
        setGameSettings(parsed)
      }
      if (savedRecovery) {
        const parsed: unknown = JSON.parse(savedRecovery)
        if (!isRecoverySettings(parsed)) throw new Error('Saved payment recovery settings have an invalid format.')
        setRecovery(parsed)
      }
      if (savedBuyerInvites === 'true') setPastBuyersInvited(true)
      const savedCheckout = localStorage.getItem('nectrr-hive.creator-checkout.v1')
      if (savedCheckout) setCheckout(current => ({ ...current, ...JSON.parse(savedCheckout) }))
      const savedIntegrations = localStorage.getItem('nectrr-hive.creator-integrations.v1')
      if (savedIntegrations) {
        const parsed: unknown = JSON.parse(savedIntegrations)
        if (Array.isArray(parsed) && parsed.length === INTEGRATIONS.length && parsed.every(value => typeof value === 'boolean')) setIntegrations(parsed)
        else throw new Error('Saved integration settings have an invalid format.')
      }
    } catch {
      setLoadError('Some saved Creator tools data could not be loaded.')
    } finally {
      setLoaded(true)
    }
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  const saveSimple = (key: string, value: unknown) => {
    if (!persist(key, value)) return false
    showToast('Changes saved.')
    return true
  }

  const addTeamMember = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cid) return
    const trimmed = newStaffUserId.trim()
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
      setStaffError('Enter a valid user UUID.')
      return
    }
    setStaffError('')
    addStaffMutation.mutate({ user_id: trimmed, role: newStaffRole })
  }

  const addQuest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.x.offline) return showToast('No internet connection. Quest was not saved.')
    const xp = Number(newQuest.xp)
    if (!newQuest.name.trim() || !newQuest.action.trim() || !Number.isInteger(xp) || xp < 1) return showToast('Enter a quest name, action and valid XP reward.')
    if (saveQuests([{ name: newQuest.name.trim(), action: newQuest.action.trim(), xp, enabled: true }, ...quests])) {
      setNewQuest({ name: '', action: '', xp: '20' })
      setQuestFormOpen(false)
      showToast('Quest added.')
    }
  }

  const addCoupon = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.x.offline) return showToast('No internet connection. Coupon was not saved.')
    const code = couponCode.code.trim().toUpperCase()
    const limit = Number(couponCode.limit)
    const discount = Number(couponCode.discount)
    if (!/^[A-Z0-9-]{3,24}$/.test(code) || coupons.some(coupon => coupon.code === code)) return showToast('Enter a unique coupon code using 3–24 letters, numbers or hyphens.')
    if (!Number.isInteger(discount) || discount < 1 || (couponCode.discountType === 'percent' && discount > 100) || !Number.isInteger(limit) || limit < 0) return showToast('Enter a valid discount and usage limit.')
    const offer = `${couponCode.discountType === 'percent' ? `${discount}%` : naira(discount)} off · ${couponCode.audience}`
    const expiry = couponCode.expiry ? new Date(`${couponCode.expiry}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No end date'
    const next = [{ code, offer, used: 0, limit, enabled: true, expiry }, ...coupons]
    if (saveCoupons(next)) {
      setCouponCode({ code: '', discount: '10', discountType: 'percent', audience: 'Everything', limit: '100', expiry: '' })
      setCouponFormOpen(false)
      showToast(`${code} is active.`)
    }
  }

  const saveCommunityDetails = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cid) return
    if (communityDetails.name.trim().length < 2) {
      setDetailsError('Community name must be at least 2 characters.')
      return
    }
    setDetailsError('')
    updateCommunityMutation.mutate({
      name: communityDetails.name.trim(),
      category: communityDetails.category,
      about: communityDetails.about.trim(),
      city: communityDetails.city.trim(),
      tagline: taglineDraft.trim(),
      member_word: memberWordDraft.trim() || undefined,
      visibility: communityDetails.visibility,
    })
  }

  const retryPayment = (payment: FailedPayment, index: number) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Payment was not retried.')
    if (payment.reason.includes('expired')) {
      const next = failedPayments.map((item, i) => i === index ? { ...item, tries: Math.min(Number(recovery.tries), item.tries + 1), reminders: item.reminders + 1, next: `Retry in ${recovery.days} days` } : item)
      if (saveFailed(next)) showToast(`Still failing: the card has expired. A reminder went to ${payment.name.split(' ')[0]}.`)
      return
    }
    if (saveFailed(failedPayments.filter((_, i) => i !== index))) showToast(`Payment went through · ${payment.name.split(' ')[0]} keeps Inner Circle.`)
  }

  const readImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setImportError('')
    if (file.size > 20 * 1024 * 1024) {
      setImportError('That file is over 20MB. Export without media and try again.')
      event.target.value = ''
      return
    }
    try {
      const text = await file.text()
      const lines = text.split(/\r?\n/).filter(Boolean)
      const rows = importSource === 'csv'
        ? lines.slice(/^name[,;]/i.test(lines[0] || '') || /^email[,;]/i.test(lines[0] || '') ? 1 : 0)
        : lines.filter(line => /:\s/.test(line) || /"(?:first_name|name)"\s*:\s*"/i.test(line))
      const names = new Set(rows.map(line => {
        if (importSource === 'csv') return line.split(/[;,]/)[0].replace(/^"|"$/g, '').trim()
        return line.match(/:\s(.+?)(?:\s\(\+?\d|\s*:\s)/)?.[1]?.trim() || line.trim()
      }).filter(Boolean))
      const matched = rows.filter(line => /[^\s@]+@[^\s@]+\.[^\s@]+|\+?[\d\s()-]{8,}/.test(line)).length
      if (!names.size) {
        setImportError('We couldn’t find any members in that file. Check it’s an exported chat or a CSV with names.')
        event.target.value = ''
        return
      }
      setImportFileName(file.name)
      setImportCount(names.size)
      setInviteCount(importSource === 'csv' ? Math.min(names.size, matched) : names.size)
      showToast(`Found ${names.size} people in ${file.name}.`)
    } catch {
      setImportError('The file could not be read. Try a text, CSV or JSON export.')
    }
  }

  const advanceImport = () => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Import was not advanced.')
    if (importStep === 0 && !importSource) return
    if (importStep === 1 && importCount === 0) return
    if (importStep === 2) {
      setImportStep(3)
      showToast(`${inviteCount} invites sent.`)
      return
    }
    setImportStep(step => step + 1)
  }

  const resetImport = () => {
    setImportStep(0)
    setImportSource('')
    setImportFileName('')
    setImportCount(0)
    setInviteCount(0)
    setImportError('')
  }

  const backToSettings = <Link href="/dashboard/settings" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted"><ArrowLeft size={17} />Settings</Link>
  const heading = <header className="space-y-2">{backToSettings}<h1 className="text-2xl font-bold">{SCREEN_TITLES[screen]}</h1></header>
  const switchRow = (label: string, checked: boolean, onCheckedChange: (value: boolean) => void) => <div className="flex min-h-12 items-center gap-3"><span className="flex-1 text-sm">{label}</span><Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={label} /></div>

  if (!loaded) return <p className="py-6 text-sm text-muted">Loading Creator tools…</p>

  return (
    <div className="space-y-4 py-6">
      {heading}
      {loadError && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{loadError}</p>}

      {screen === 'team' && (
        !isAuthenticated || !cid ? (
          <HiveCard className="p-6 text-center text-sm text-muted">
            Sign in with a creator community to manage team roles.
          </HiveCard>
        ) : staffQuery.isLoading ? (
          <HiveCard className="p-6 text-center text-sm text-muted">Loading team…</HiveCard>
        ) : staffQuery.isError ? (
          <HiveCard className="space-y-3 p-6 text-center">
            <p className="text-sm text-destructive">{getApiErrorMessage(staffQuery.error)}</p>
            <HiveButton variant="ghost" onClick={() => staffQuery.refetch()}>Retry</HiveButton>
          </HiveCard>
        ) : (
          <>
            <HiveCard className="divide-y divide-line">
              {(staffQuery.data?.data ?? []).map(member => {
                const isOwnerViewer = activeCreatorCommunity?.role === 'owner'
                const canRemove = member.role !== 'owner' && (isOwnerViewer || member.user_id === user?.id)
                return (
                  <div key={member.user_id} className="flex min-h-16 items-center gap-3 py-2">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-accent-deep"><Users size={18} /></span>
                    <div className="min-w-0 flex-1">
                      <b className="block truncate">{member.display_name}</b>
                      <span className="block truncate text-xs text-muted">{member.user_id}</span>
                    </div>
                    {member.role === 'owner' ? (
                      <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">Owner</span>
                    ) : (
                      <>
                        <select
                          aria-label={`Role for ${member.display_name}`}
                          disabled={!isOwnerViewer || setStaffRoleMutation.isPending}
                          value={member.role}
                          onChange={event =>
                            setStaffRoleMutation.mutate({
                              uid: member.user_id,
                              role: event.target.value as 'admin' | 'moderator' | 'finance',
                            })
                          }
                          className="h-10 rounded-lg border border-line bg-page px-2 text-sm capitalize disabled:opacity-60"
                        >
                          <option value="admin">Admin</option>
                          <option value="moderator">Moderator</option>
                          <option value="finance">Finance</option>
                        </select>
                        {canRemove && (
                          <button
                            type="button"
                            aria-label={`Remove ${member.display_name}`}
                            disabled={removeStaffMutation.isPending}
                            onClick={() => removeStaffMutation.mutate(member.user_id)}
                            className="grid size-10 place-items-center rounded-full text-muted hover:bg-page"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )
              })}
            </HiveCard>
            {activeCreatorCommunity?.role === 'owner' && (
              <HiveCard className="space-y-3 p-4">
                <h2 className="font-bold">Add a team member</h2>
                <form onSubmit={addTeamMember} className="space-y-3">
                  {staffError && <p role="alert" className="text-xs text-destructive">{staffError}</p>}
                  <label className="block text-sm">
                    User ID (UUID)
                    <input
                      type="text"
                      required
                      value={newStaffUserId}
                      onChange={event => setNewStaffUserId(event.target.value)}
                      placeholder="00000000-0000-0000-0000-000000000000"
                      className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                    />
                  </label>
                  <label className="block text-sm">
                    Role
                    <select
                      value={newStaffRole}
                      onChange={event => setNewStaffRole(event.target.value as 'admin' | 'moderator' | 'finance')}
                      className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                    >
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                      <option value="finance">Finance</option>
                    </select>
                  </label>
                  <HiveButton type="submit" disabled={addStaffMutation.isPending}>
                    {addStaffMutation.isPending ? 'Adding…' : 'Add to team'}
                  </HiveButton>
                </form>
              </HiveCard>
            )}
            <HiveCard className="space-y-3 p-4"><h2 className="font-bold">What each role can do</h2><p className="text-sm"><b>Admin</b> · Everything except payouts and deleting the community</p><p className="text-sm"><b>Moderator</b> · Remove posts, mute and ban members, review reports</p><p className="text-sm"><b>Finance</b> · See sales and payouts, issue refunds</p></HiveCard>
          </>
        )
      )}

      {screen === 'details' && (
        !isAuthenticated || !cid ? (
          <HiveCard className="p-6 text-center text-sm text-muted">
            Sign in with a creator community to edit community details.
          </HiveCard>
        ) : studioQuery.isLoading ? (
          <HiveCard className="p-6 text-center text-sm text-muted">Loading community details…</HiveCard>
        ) : studioQuery.isError ? (
          <HiveCard className="space-y-3 p-6 text-center">
            <p className="text-sm text-destructive">{getApiErrorMessage(studioQuery.error)}</p>
            <HiveButton variant="ghost" onClick={() => studioQuery.refetch()}>Retry</HiveButton>
          </HiveCard>
        ) : (
          <form onSubmit={saveCommunityDetails} className="space-y-3">
            {detailsError && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{detailsError}</p>}
            <HiveCard className="space-y-3 p-4">
              <label className="block text-sm">
                Name
                <input
                  required
                  minLength={2}
                  maxLength={60}
                  value={communityDetails.name}
                  onChange={event => setCommunityDetails(current => ({ ...current, name: event.target.value }))}
                  className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                />
                {isApiError(updateCommunityMutation.error) && updateCommunityMutation.error.fieldErrors.name && (
                  <span className="mt-1 block text-xs text-destructive">{updateCommunityMutation.error.fieldErrors.name}</span>
                )}
              </label>
              <label className="block text-sm">
                Tagline
                <input
                  maxLength={120}
                  value={taglineDraft}
                  onChange={event => setDetailsDraft(current => ({ ...current, tagline: event.target.value }))}
                  placeholder="One short sentence"
                  className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                />
              </label>
              <label className="block text-sm">
                Link
                <div className="mt-1 flex items-center rounded-lg border border-line bg-page pl-3 opacity-75">
                  <span className="shrink-0 text-xs text-muted">/</span>
                  <input aria-label="Community link" readOnly value={communityDetails.slug} className="h-11 min-w-0 flex-1 rounded-r-lg bg-transparent px-2 text-muted" />
                </div>
                <span className="mt-1 block text-xs text-muted">Community addresses are permanent after creation.</span>
              </label>
              <label className="block text-sm">
                Category
                <select
                  value={communityDetails.category}
                  onChange={event => setCommunityDetails(current => ({ ...current, category: event.target.value }))}
                  className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                >
                  {COMMUNITY_CATEGORIES.map(category => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                About
                <textarea
                  rows={3}
                  maxLength={5000}
                  value={communityDetails.about}
                  onChange={event => setCommunityDetails(current => ({ ...current, about: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-line bg-page p-3"
                />
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  City
                  <input
                    maxLength={60}
                    value={communityDetails.city}
                    onChange={event => setCommunityDetails(current => ({ ...current, city: event.target.value }))}
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
                <label className="block text-sm">
                  Member word
                  <input
                    maxLength={24}
                    value={memberWordDraft}
                    onChange={event => setDetailsDraft(current => ({ ...current, member_word: event.target.value }))}
                    placeholder="Members"
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
              </div>
            </HiveCard>
            <HiveCard className="space-y-3 p-4">
              <h2 className="font-bold">Who can find it</h2>
              {([['public', 'Anyone, listed in Discover'], ['unlisted', 'Anyone with the link'], ['private', 'Invite only']] as const).map(([value, label]) => (
                <label key={value} className="flex items-center gap-3 text-sm">
                  <input type="radio" name="visibility" value={value} checked={communityDetails.visibility === value} onChange={() => setCommunityDetails(current => ({ ...current, visibility: value }))} />
                  {label}
                </label>
              ))}
            </HiveCard>
            <HiveButton type="submit" className="w-full" disabled={updateCommunityMutation.isPending}>
              {updateCommunityMutation.isPending ? 'Saving…' : 'Save'}
            </HiveButton>
          </form>
        )
      )}

      {screen === 'moderation' && (
        !isAuthenticated || !cid ? (
          <HiveCard className="p-6 text-center text-sm text-muted">
            Sign in with a creator community to manage moderation.
          </HiveCard>
        ) : modQueueQuery.isLoading || modSettingsQuery.isLoading ? (
          <HiveCard className="p-6 text-center text-sm text-muted">Loading moderation…</HiveCard>
        ) : modQueueQuery.isError || modSettingsQuery.isError ? (
          <HiveCard className="space-y-3 p-6 text-center">
            <p className="text-sm text-destructive">
              {getApiErrorMessage(modQueueQuery.error || modSettingsQuery.error)}
            </p>
            <HiveButton
              variant="ghost"
              onClick={() => {
                modQueueQuery.refetch()
                modSettingsQuery.refetch()
              }}
            >
              Retry
            </HiveButton>
          </HiveCard>
        ) : (
          <>
            {moderationError && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{moderationError}</p>}
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">Waiting for review</h2>
            {!modQueueQuery.data?.held_posts.length &&
            !modQueueQuery.data?.held_comments.length &&
            !modQueueQuery.data?.reports.length ? (
              <HiveCard className="flex flex-col items-center gap-2 p-6 text-center">
                <Check className="text-good" />
                <b>All clear</b>
                <p className="text-sm text-muted">Nothing waiting for review.</p>
              </HiveCard>
            ) : (
              <div className="space-y-3">
                {modQueueQuery.data.held_posts.map(post => (
                  <HiveCard key={post.id} className="space-y-3 p-4">
                    <p className="text-xs text-muted">Held post · {post.author.display_name} · {post.held_reason || 'Held'}</p>
                    <p>{post.body ?? 'Held content'}</p>
                    <div className="flex gap-2">
                      <HiveButton variant="ghost" className="flex-1" disabled={moderateMutation.isPending} onClick={() => moderateMutation.mutate({ target_type: 'post', target_id: post.id, action: 'approve' })}>Approve</HiveButton>
                      <HiveButton className="flex-1" disabled={moderateMutation.isPending} onClick={() => moderateMutation.mutate({ target_type: 'post', target_id: post.id, action: 'remove' })}>Remove</HiveButton>
                    </div>
                  </HiveCard>
                ))}
                {modQueueQuery.data.held_comments.map(comment => (
                  <HiveCard key={comment.id} className="space-y-3 p-4">
                    <p className="text-xs text-muted">Held comment · {comment.author.display_name}</p>
                    <p>{comment.body}</p>
                    <div className="flex gap-2">
                      <HiveButton variant="ghost" className="flex-1" disabled={moderateMutation.isPending} onClick={() => moderateMutation.mutate({ target_type: 'comment', target_id: comment.id, action: 'approve' })}>Approve</HiveButton>
                      <HiveButton className="flex-1" disabled={moderateMutation.isPending} onClick={() => moderateMutation.mutate({ target_type: 'comment', target_id: comment.id, action: 'remove' })}>Remove</HiveButton>
                    </div>
                  </HiveCard>
                ))}
                {modQueueQuery.data.reports.map(report => {
                  const targetType = report.target_type === 'comment' ? 'comment' : 'post'
                  return (
                    <HiveCard key={report.id} className="space-y-3 p-4">
                      <p className="text-xs text-muted">Report ({targetType}) · {report.reason}{report.automatic ? ' · Automatic' : ''}</p>
                      {report.details && <p>{report.details}</p>}
                      <div className="flex gap-2">
                        <HiveButton variant="ghost" className="flex-1" disabled={moderateMutation.isPending} onClick={() => moderateMutation.mutate({ target_type: targetType, target_id: report.target_id, action: 'approve' })}>Keep &amp; resolve</HiveButton>
                        <HiveButton className="flex-1" disabled={moderateMutation.isPending} onClick={() => moderateMutation.mutate({ target_type: targetType, target_id: report.target_id, action: 'remove' })}>Remove</HiveButton>
                      </div>
                    </HiveCard>
                  )
                })}
              </div>
            )}

            <HiveCard className="space-y-3 p-4">
              <h2 className="font-bold">Blocked words and phrases</h2>
              <div className="flex flex-wrap gap-2">
                {(modSettingsQuery.data?.blocked_terms ?? []).map((word, index) => (
                  <span key={`${word}-${index}`} className="inline-flex items-center gap-2 rounded-full bg-soft px-3 py-1 text-sm">
                    {word}
                    <button
                      type="button"
                      aria-label={`Remove ${word}`}
                      disabled={updateModSettingsMutation.isPending}
                      onClick={() =>
                        updateModSettingsMutation.mutate({
                          blocked_terms: (modSettingsQuery.data?.blocked_terms ?? []).filter((_, i) => i !== index),
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <form
                onSubmit={event => {
                  event.preventDefault()
                  const word = wordDraft.trim()
                  if (!word) return
                  const existing = modSettingsQuery.data?.blocked_terms ?? []
                  if (existing.some(w => w.toLowerCase() === word.toLowerCase())) {
                    return showToast('That word is already blocked.')
                  }
                  updateModSettingsMutation.mutate(
                    { blocked_terms: [...existing, word] },
                    { onSuccess: () => setWordDraft('') }
                  )
                }}
                className="flex gap-2"
              >
                <input aria-label="Add a word" value={wordDraft} onChange={event => setWordDraft(event.target.value)} placeholder="Add a word or phrase" className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-page px-3" />
                <HiveButton type="submit" variant="ghost" disabled={updateModSettingsMutation.isPending}>Add</HiveButton>
              </form>
            </HiveCard>

            <HiveCard className="space-y-3 p-4">
              <h2 className="font-bold">Chat and post safety</h2>
              {switchRow(
                'Hold links from new members for review',
                Boolean(modSettingsQuery.data?.hold_links_new),
                hold_links_new => updateModSettingsMutation.mutate({ hold_links_new })
              )}
              {switchRow(
                "Review a new member's first post",
                Boolean(modSettingsQuery.data?.review_first_post),
                review_first_post => updateModSettingsMutation.mutate({ review_first_post })
              )}
            </HiveCard>
          </>
        )
      )}

      {screen === 'quests' && <>
        <p className="text-sm text-muted">Reward the things you want members to do. Fans see these on their community home.</p>
        <div className="flex items-center justify-between"><h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">Quests</h2><HiveButton onClick={() => setQuestFormOpen(open => !open)}><Plus size={16} className="mr-1" />Quest</HiveButton></div>
        {questFormOpen && <HiveCard className="p-4"><form onSubmit={addQuest} className="space-y-3"><label className="block text-sm">Name<input required value={newQuest.name} onChange={event => setNewQuest(current => ({ ...current, name: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label><label className="block text-sm">What should members do?<input required value={newQuest.action} onChange={event => setNewQuest(current => ({ ...current, action: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label><label className="block text-sm">XP reward<input type="number" min="1" step="1" required value={newQuest.xp} onChange={event => setNewQuest(current => ({ ...current, xp: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label><HiveButton type="submit">Save quest</HiveButton></form></HiveCard>}
        <HiveCard className="divide-y divide-line">{quests.map((quest, index) => <div key={`${quest.name}-${index}`} className="flex min-h-16 items-center gap-3 py-2"><div className="min-w-0 flex-1"><b className="block">{quest.name}</b><span className="text-xs text-muted">{quest.action} · +{quest.xp} XP</span></div><Switch checked={quest.enabled} onCheckedChange={enabled => saveQuests(quests.map((item, i) => i === index ? { ...item, enabled } : item))} aria-label={quest.name} /></div>)}</HiveCard>
        <HiveCard className="space-y-3 p-4"><h2 className="font-bold">Levels</h2>{gameSettings.levels.map((level, index) => <div key={index} className="grid grid-cols-[1fr_110px] gap-2"><label className="text-xs text-muted">Level {index + 1} name<input value={level.name} onChange={event => setGameSettings(current => ({ ...current, levels: current.levels.map((item, i) => i === index ? { ...item, name: event.target.value } : item) }))} className="mt-1 h-10 w-full rounded-lg border border-line bg-page px-3 text-sm text-ink" /></label><label className="text-xs text-muted">From XP<input type="number" min="0" disabled={index === 0} value={level.xp} onChange={event => setGameSettings(current => ({ ...current, levels: current.levels.map((item, i) => i === index ? { ...item, xp: Number(event.target.value) } : item) }))} className="mt-1 h-10 w-full rounded-lg border border-line bg-page px-3 text-sm text-ink disabled:opacity-60" /></label></div>)}
          <h3 className="pt-2 font-semibold">XP for everyday actions</h3>{gameSettings.actions.map((action, index) => <label key={action.name} className="flex items-center gap-3 text-sm"><span className="flex-1">{action.name}</span><input type="number" min="0" value={action.xp} onChange={event => setGameSettings(current => ({ ...current, actions: current.actions.map((item, i) => i === index ? { ...item, xp: Number(event.target.value) } : item) }))} className="h-10 w-24 rounded-lg border border-line bg-page px-3 text-right" /></label>)}
          <HiveButton onClick={() => saveSimple('game-settings', gameSettings)}>Save levels and XP</HiveButton>
        </HiveCard>
      </>}

      {screen === 'pricing' && (
        !isAuthenticated || !cid ? (
          <HiveCard className="p-6 text-center text-sm text-muted">
            Sign in with a creator community to manage tier pricing.
          </HiveCard>
        ) : tiersQuery.isLoading ? (
          <HiveCard className="p-6 text-center text-sm text-muted">Loading tiers and prices…</HiveCard>
        ) : tiersQuery.isError ? (
          <HiveCard className="space-y-3 p-6 text-center">
            <p className="text-sm text-destructive">{getApiErrorMessage(tiersQuery.error)}</p>
            <HiveButton variant="ghost" onClick={() => tiersQuery.refetch()}>Retry</HiveButton>
          </HiveCard>
        ) : !activePricingTier ? (
          <HiveCard className="space-y-3 p-6 text-center">
            <b>No paid tiers yet</b>
            <p className="text-sm text-muted">Create a paid tier first before configuring monthly, yearly, or lifetime pricing.</p>
            <Link href="/dashboard/memberships" className="inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white">Go to memberships</Link>
          </HiveCard>
        ) : (
          <HiveCard className="space-y-3 p-4">
            {paidTiers.length > 1 ? (
              <label className="block text-sm">
                Paid tier
                <select
                  value={activePricingTier.id}
                  onChange={event => setSelectedTierId(event.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                >
                  {paidTiers.map(tier => (
                    <option key={tier.id} value={tier.id}>{tier.name}</option>
                  ))}
                </select>
              </label>
            ) : (
              <p className="text-sm text-muted">{activePricingTier.name} pricing. Free tiers stay free.</p>
            )}
            {pricingError && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-xs text-destructive">{pricingError}</p>}
            {([['Monthly', 'monthly', 'monthlyEnabled'], ['Yearly', 'yearly', 'yearlyEnabled'], ['Lifetime', 'lifetime', 'lifetimeEnabled']] as const).map(([label, key, enabledKey]) => (
              <div key={key} className="space-y-2 rounded-xl border border-line p-3">
                {switchRow(label, pricing[enabledKey], enabled => setPricing(current => ({ ...current, [enabledKey]: enabled })))}
                {pricing[enabledKey] && (
                  <label className="block text-sm">
                    Price (₦, min ₦100)
                    <input
                      type="number"
                      min="100"
                      step="100"
                      value={pricing[key]}
                      onChange={event => setPricing(current => ({ ...current, [key]: event.target.value }))}
                      className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3 text-right"
                      aria-label={`${label} price in naira`}
                    />
                  </label>
                )}
              </div>
            ))}
            <div className="space-y-2 rounded-xl border border-line p-3">
              {switchRow('Pay what you want (Monthly)', pricing.payWhatYouWantEnabled, enabled => setPricing(current => ({ ...current, payWhatYouWantEnabled: enabled, ...(enabled ? { monthlyEnabled: true } : {}) })))}
              {pricing.payWhatYouWantEnabled && (
                <label className="block text-sm">
                  Minimum per month (₦, min ₦100)
                  <input
                    type="number"
                    min="100"
                    step="100"
                    value={pricing.payWhatYouWant}
                    onChange={event => setPricing(current => ({ ...current, payWhatYouWant: event.target.value }))}
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3 text-right"
                  />
                </label>
              )}
            </div>
            <label className="block text-sm">
              Free trial
              <select value={pricing.trial} onChange={event => setPricing(current => ({ ...current, trial: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3">
                <option value="0">None</option>
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
              </select>
            </label>
            <div className="rounded-xl bg-soft p-3">
              <b>What fans see</b>
              <p className="mt-1 text-sm">{activePricingTier.name}{pricing.monthlyEnabled ? ` · ${naira(Number(pricing.monthly) || 0)}/month` : ''}</p>
              {pricing.yearlyEnabled && <p className="text-sm">Yearly · {naira(Number(pricing.yearly) || 0)}/year</p>}
              {pricing.lifetimeEnabled && <p className="text-sm">Lifetime · {naira(Number(pricing.lifetime) || 0)}</p>}
              {pricing.payWhatYouWantEnabled && <p className="text-sm">Pay what you want · from {naira(Number(pricing.payWhatYouWant) || 0)}/month</p>}
            </div>
            <p className="text-xs text-muted">Price changes apply to new members. Current members keep their price.</p>
            <HiveButton onClick={() => savePricingMutation.mutate()} disabled={savePricingMutation.isPending}>
              {savePricingMutation.isPending ? 'Saving pricing…' : 'Save pricing'}
            </HiveButton>
          </HiveCard>
        )
      )}

      {screen === 'selar' && <>
        <p className="text-sm text-muted">Link products from your Selar store. Anyone who buys one gets the tier you pick, automatically.</p>
        {products.map((product, index) => <HiveCard key={product.name} className="space-y-3 p-4"><div><b>{product.name}</b><p className="text-xs text-muted">{product.type} · {naira(product.price)} · {product.buyers.toLocaleString()} buyers</p></div><label className="block text-sm">Buying this gives<select value={product.access} onChange={event => saveProducts(products.map((item, i) => i === index ? { ...item, access: event.target.value } : item))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option value="">No community access</option><option value="free">Fan Club</option><option value="inner">Inner Circle for 3 months</option><option value="innerL">Inner Circle for life</option></select></label></HiveCard>)}
        <HiveCard className="space-y-2 p-4">{pastBuyersInvited ? <><div className="flex items-center gap-2"><Check className="text-good" /><b>1,566 past buyers invited</b></div><p className="text-sm text-muted">412 already joined. Linked products now add new buyers automatically.</p></> : <><b>Bring your Selar customers in</b><p className="text-sm text-muted">1,566 people bought from your Selar store. Invite them with access based on what they bought.</p><HiveButton onClick={() => { if (persist('selar-invites', true)) { setPastBuyersInvited(true); showToast('1,566 past buyers invited to Halo House.') } }}>Invite 1,566 buyers</HiveButton></>}</HiveCard>
        <HiveButton variant="ghost" onClick={() => showToast('Add products in your Selar store, then link them here.')}>Add a product on Selar</HiveButton>
      </>}

      {screen === 'coupons' && <>
        <p className="text-sm text-muted">Codes work at checkout for products and memberships.</p><HiveButton onClick={() => setCouponFormOpen(open => !open)}><Plus size={16} className="mr-1" />New</HiveButton>
        {couponFormOpen && <HiveCard className="p-4"><form onSubmit={addCoupon} className="space-y-3">
          <label className="block text-sm">Code<input required maxLength={24} value={couponCode.code} onChange={event => setCouponCode(current => ({ ...current, code: event.target.value.toUpperCase() }))} placeholder="HALO10" className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3 uppercase" /></label>
          <label className="block text-sm">Discount type<select value={couponCode.discountType} onChange={event => setCouponCode(current => ({ ...current, discountType: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option value="percent">Percentage off</option><option value="amount">Amount off</option></select></label>
          <label className="block text-sm">{couponCode.discountType === 'percent' ? 'Discount (%)' : 'Discount (₦)'}<input type="number" min="1" max={couponCode.discountType === 'percent' ? 100 : undefined} required value={couponCode.discount} onChange={event => setCouponCode(current => ({ ...current, discount: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
          <label className="block text-sm">Applies to<select value={couponCode.audience} onChange={event => setCouponCode(current => ({ ...current, audience: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option>Everything</option><option>Fan Club</option><option>Inner Circle (first month)</option><option>Drum Mixing Masterclass</option></select></label>
          <label className="block text-sm">Usage limit (0 for unlimited)<input type="number" min="0" required value={couponCode.limit} onChange={event => setCouponCode(current => ({ ...current, limit: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
          <label className="block text-sm">Expiry date (optional)<input type="date" value={couponCode.expiry} onChange={event => setCouponCode(current => ({ ...current, expiry: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
          <HiveButton type="submit">Create coupon</HiveButton>
        </form></HiveCard>}
        {coupons.map((coupon, index) => <HiveCard key={coupon.code} className="space-y-3 p-4"><div className="flex items-center gap-3"><b className="flex-1 text-lg tracking-wide">{coupon.code}</b><Switch checked={coupon.enabled} onCheckedChange={enabled => saveCoupons(coupons.map((item, i) => i === index ? { ...item, enabled } : item))} aria-label={`Coupon ${coupon.code} active`} /></div><p className="text-sm text-muted">{coupon.offer} · {coupon.expiry || 'No end date'}</p><p className="text-xs text-muted">Used {coupon.used}{coupon.limit ? ` of ${coupon.limit}` : ''} · {coupon.enabled ? 'Active' : 'Paused'}</p>{coupon.limit > 0 && <div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, coupon.used / coupon.limit * 100)}%` }} /></div>}<div className="flex gap-2"><HiveButton variant="ghost" onClick={async () => { try { await navigator.clipboard.writeText(coupon.code); showToast('Coupon code copied.') } catch { showToast('Could not copy the coupon code.') } }}><Copy size={14} className="mr-1" />Copy code</HiveButton><HiveButton variant="ghost" onClick={() => saveCoupons(coupons.filter((_, i) => i !== index))}>Delete</HiveButton></div></HiveCard>)}
      </>}

      {screen === 'failed-payments' && <>
        <div className="grid grid-cols-2 gap-3"><HiveCard><p className="text-xs text-muted">Recovered this month</p><b className="text-xl">₦145,000</b><p className="text-xs text-good">29 members kept</p></HiveCard><HiveCard><p className="text-xs text-muted">At risk now</p><b className="text-xl">{failedPayments.filter(payment => !payment.recovered).length}</b><p className="text-xs text-muted">{naira(failedPayments.filter(payment => !payment.recovered).reduce((sum, payment) => sum + payment.amount, 0))}</p></HiveCard></div>
        <h2 className="text-xs font-extrabold uppercase tracking-wide text-muted">At risk</h2>
        {failedPayments.length ? failedPayments.map((payment, index) => <HiveCard key={payment.name} className="space-y-3 p-4"><div className="flex items-start gap-3"><div className="min-w-0 flex-1"><b>{payment.name}</b><p className="text-xs text-muted">{payment.tier} · {naira(payment.amount)} · {payment.failedOn}</p><p className="text-xs text-muted">Try {payment.tries} of {recovery.tries} · {payment.next}{recovery.grace !== '0' ? ` · keeps access for ${recovery.grace} more days` : ''}</p></div><span className="rounded-full bg-honey-soft px-3 py-1 text-xs font-bold text-honey">At risk</span></div><div className="flex gap-2"><HiveButton variant="ghost" className="flex-1" onClick={() => { const next = failedPayments.map((item, i) => i === index ? { ...item, reminders: item.reminders + 1 } : item); if (saveFailed(next)) showToast(`Reminder sent to ${payment.name.split(' ')[0]} by email and WhatsApp.`) }}>Send reminder</HiveButton><HiveButton className="flex-1" onClick={() => retryPayment(payment, index)}>Retry now</HiveButton></div></HiveCard>) : <HiveCard className="flex flex-col items-center gap-2 p-6 text-center"><Check className="text-good" /><b>No failing payments</b><p className="text-sm text-muted">Everyone’s card went through.</p></HiveCard>}
        <HiveCard className="space-y-3 p-4"><h2 className="font-bold">How we recover payments</h2><label className="block text-sm">Retry the card<select value={recovery.tries} onChange={event => updateRecovery({ tries: event.target.value })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option value="2">2 times</option><option value="3">3 times</option><option value="4">4 times</option></select></label><label className="block text-sm">Over<select value={recovery.days} onChange={event => updateRecovery({ days: event.target.value })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option value="3">3 days</option><option value="7">7 days</option><option value="14">14 days</option></select></label><label className="block text-sm">Keep access while we retry<select value={recovery.grace} onChange={event => updateRecovery({ grace: event.target.value })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option value="0">No</option><option value="3">3 days</option><option value="7">7 days</option></select></label>{switchRow('Email and WhatsApp the member each time', recovery.remind, remind => updateRecovery({ remind }))}{switchRow('Offer a discount to come back after they lapse', recovery.winback, winback => updateRecovery({ winback }))}</HiveCard>
      </>}

      {screen === 'checkout' && <>
        <HiveCard className="space-y-2 p-4"><h2 className="font-bold">Currencies fans can pay in</h2>{([['USD', 'US dollar (USD)'], ['GHS', 'Cedi (GHS)'], ['KES', 'Shilling (KES)'], ['GBP', 'Pound (GBP)']] as const).map(([key, label]) => <div key={key} className="flex min-h-12 items-center gap-3"><span className="flex-1 text-sm">{label}</span><Switch checked={checkout[key]} onCheckedChange={value => setCheckout(current => ({ ...current, [key]: value }))} aria-label={key} /></div>)}<p className="text-xs text-muted">Naira (NGN) is always on. You’re paid out in naira.</p></HiveCard>
        <HiveCard className="space-y-3 p-4"><h2 className="font-bold">Checkout</h2>{switchRow('Add VAT (7.5%) to receipts', checkout.vat, vat => setCheckout(current => ({ ...current, vat })))}{switchRow('Remind people who leave checkout', checkout.reminders, reminders => setCheckout(current => ({ ...current, reminders })))}<label className="block text-sm">Phone number at checkout<select value={checkout.phone} onChange={event => setCheckout(current => ({ ...current, phone: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option value="off">Don’t ask</option><option value="optional">Optional</option><option value="required">Required</option></select></label><label className="block text-sm">Note on receipts<input value={checkout.note} onChange={event => setCheckout(current => ({ ...current, note: event.target.value }))} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label><HiveButton onClick={() => saveSimple('checkout', checkout)}>Save checkout settings</HiveButton></HiveCard>
      </>}

      {screen === 'integrations' && <HiveCard className="divide-y divide-line">{INTEGRATIONS.map(([name, description], index) => <div key={name} className="flex min-h-20 items-center gap-3 py-3"><div className="min-w-0 flex-1"><b>{name}</b><p className="text-xs text-muted">{description}</p></div><HiveButton variant={integrations[index] ? 'ghost' : 'default'} className="h-btn-sm" onClick={() => { const next = integrations.map((connected, i) => i === index ? !connected : connected); if (persist('integrations', next)) { setIntegrations(next); showToast(`${name} ${next[index] ? 'connected' : 'disconnected'}.`) } }}>{integrations[index] ? 'Disconnect' : 'Connect'}</HiveButton></div>)}</HiveCard>}

      {screen === 'plans' && <>
        <p className="text-sm text-muted">Creator plan tiers. Higher plans unlock more communities and lower platform fees.</p>
        {PLANS.map(plan => {
          const activePlan = creator?.plan ?? 'starter'
          const isCurrent = activePlan === plan.id
          return (
            <HiveCard key={plan.id} className={`space-y-3 p-4 ${plan.id === 'pro' ? 'border-accent' : ''}`}>
              {plan.id === 'pro' && <span className="w-fit rounded-full bg-honey-soft px-3 py-1 text-xs font-bold text-honey">BEST FOR GROWING</span>}
              <div className="flex items-start gap-3">
                <b className="flex-1 text-lg">{plan.name}</b>
                <div className="text-right">
                  <b>{plan.price}</b>
                  <p className="text-xs text-muted">{plan.fee}</p>
                </div>
              </div>
              <ul className="space-y-1 text-sm">
                {plan.features.map(feature => <li key={feature} className="flex gap-2"><Check className="size-4 shrink-0 text-good" />{feature}</li>)}
              </ul>
              <HiveButton
                variant={isCurrent ? 'ghost' : 'default'}
                className="w-full"
                disabled={isCurrent}
                onClick={() => showToast(`Your account is on the ${activePlan} plan. Plan changes are managed outside this studio.`)}
              >
                {isCurrent ? 'Current plan' : `Switch to ${plan.name}`}
              </HiveButton>
            </HiveCard>
          )
        })}
      </>}

      {screen === 'import' && <>
        <ol aria-label="Import progress" className="grid grid-cols-4 gap-1 text-center text-[11px]">{['Source', 'Upload', 'Review', 'Invite'].map((step, index) => <li key={step} className={`rounded-lg py-2 ${index === importStep ? 'bg-soft font-bold text-accent-deep' : index < importStep ? 'bg-good/10 text-good' : 'bg-page text-muted'}`}><span className="block">{index < importStep ? '✓' : index + 1}</span>{step}</li>)}</ol>
        {importStep === 0 && <><p className="text-sm text-muted">Move your existing group into Halo House. Members get an invite with a link to join.</p>{([['wa', 'WhatsApp group', 'Export the chat from WhatsApp, then upload it here'], ['tg', 'Telegram group or channel', 'Add our bot, or upload a members export'], ['csv', 'Spreadsheet (CSV)', 'Names, emails or phone numbers']] as const).map(([id, title, description]) => <button key={id} type="button" onClick={() => setImportSource(id)} className={`flex min-h-20 w-full items-center gap-3 rounded-2xl border p-4 text-left ${importSource === id ? 'border-accent bg-soft' : 'border-line bg-surface'}`}><Upload size={20} className="text-accent-deep" /><span className="flex-1"><b className="block">{title}</b><span className="text-xs text-muted">{description}</span></span><span aria-hidden="true">{importSource === id ? '●' : '○'}</span></button>)}<HiveButton className="w-full" disabled={!importSource} onClick={advanceImport}>Continue</HiveButton></>}
        {importStep === 1 && <><HiveCard className="space-y-3 p-4"><b>{importSource === 'wa' ? 'Export your WhatsApp group' : importSource === 'tg' ? 'Export your Telegram members' : 'Prepare your spreadsheet'}</b><ol className="list-inside list-decimal space-y-1 text-sm text-muted">{(importSource === 'wa' ? ['Open the group in WhatsApp', 'Tap the group name, then Export chat', 'Choose Without media and save the file'] : importSource === 'tg' ? ['Open the group in Telegram Desktop', 'Settings, Advanced, Export Telegram data', 'Tick Contacts and Chats, export as JSON or text'] : ['One person per row', 'Columns: name, email or phone', 'Save as .csv']).map(line => <li key={line}>{line}</li>)}</ol></HiveCard><label className="block cursor-pointer rounded-full border border-line bg-surface px-4 py-3 text-center font-semibold">{importFileName || 'Upload the file'}<input type="file" accept=".txt,.zip,.csv,.json" onChange={event => void readImportFile(event)} className="sr-only" /></label><HiveButton variant="ghost" className="w-full" onClick={() => { setImportFileName('sample-export.txt'); setImportCount(82); setInviteCount(74); setImportError('') }}>Use a sample export</HiveButton>{importError && <p role="alert" className="text-sm text-destructive">{importError}</p>}<HiveButton className="w-full" disabled={!importCount} onClick={advanceImport}>Review {importCount ? `${importCount} people` : ''}</HiveButton><HiveButton variant="ghost" className="w-full" onClick={() => setImportStep(0)}>Back</HiveButton></>}
        {importStep === 2 && <><div className="grid grid-cols-2 gap-3"><HiveCard><span className="text-xs text-muted">People found</span><b className="block text-xl">{importCount}</b></HiveCard><HiveCard><span className="text-xs text-muted">Can be invited</span><b className="block text-xl">{inviteCount}</b></HiveCard></div><HiveCard className="space-y-3 p-4"><b>They join as</b><div className="flex flex-wrap gap-2">{([['free', 'Fan Club'], ['trial', 'Inner Circle, 14 days free'], ['comp', 'Inner Circle, free for 3 months']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={importTier === value} onClick={() => setImportTier(value)} className={`rounded-full border px-3 py-2 text-xs font-semibold ${importTier === value ? 'border-accent bg-soft text-accent-deep' : 'border-line'}`}>{label}</button>)}</div><label className="block text-sm">Invite message<textarea rows={4} value={inviteMessage} onChange={event => setInviteMessage(event.target.value)} className="mt-1 w-full rounded-lg border border-line bg-page p-3" /></label>{switchRow(`Send on WhatsApp${importSource === 'tg' ? ' and Telegram' : ''}`, sendWhatsApp, setSendWhatsApp)}</HiveCard><HiveButton className="w-full" onClick={advanceImport}>Send {inviteCount} invites</HiveButton><HiveButton variant="ghost" className="w-full" onClick={() => setImportStep(1)}>Back</HiveButton></>}
        {importStep === 3 && <><HiveCard className="space-y-3 p-5 text-center"><span className="mx-auto grid size-12 place-items-center rounded-full bg-good/10 text-good"><Check /></span><b className="text-xl">{inviteCount} invites sent</b><p className="text-sm text-muted">We’ll remind people who haven’t joined in 3 days.</p><div className="divide-y divide-line text-left text-sm"><div className="flex justify-between py-2"><span>Joined so far</span><b>{Math.round(inviteCount * 0.31)}</b></div><div className="flex justify-between py-2"><span>Opened the invite</span><b>{Math.round(inviteCount * 0.58)}</b></div>{importCount > inviteCount && <div className="flex justify-between py-2"><span>No phone or email</span><b>{importCount - inviteCount}</b></div>}</div><HiveButton variant="ghost" onClick={async () => { try { await navigator.clipboard.writeText('https://nectrr.example/halo-house?invite=group'); showToast('Invite link copied.') } catch { showToast('Could not copy the invite link.') } }}>Copy invite link for the group</HiveButton></HiveCard><HiveButton className="w-full" onClick={resetImport}>Import another group</HiveButton></>}
      </>}
    </div>
  )
}

export default function CreatorTools() {
  return <Suspense fallback={<div className="py-6 text-sm text-muted">Loading Creator tools…</div>}><CreatorToolsContent /></Suspense>
}
