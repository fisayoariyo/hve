'use client'

import React, { createContext, useContext, useState, useEffect, useRef } from 'react'
import { FAN_COIN_BALANCE } from './mock-data'

export interface ThemePreset {
  n: string
  mode: 'light' | 'dark'
  p: string
  sec: string
  bg: string
  sf: string
  ink: string
  hf: string
  bf: string
  r: number
  btn: 'filled' | '3d' | 'pill' | 'outline' | 'soft' | 'glow'
  card: 'flat' | 'bordered' | 'shadow' | 'glass'
  cover: 'waves' | 'pattern' | 'gradient' | 'stripes' | 'solid' | 'photo'
}

export const THEME_PRESETS: Record<string, ThemePreset> = {
  clean: { n: 'Clean studio', mode: 'light', p: '#3A7DF6', sec: '#F5A524', bg: '#F4F4F4', sf: '#FFFFFF', ink: '#111111', hf: 'Nunito', bf: 'Nunito', r: 20, btn: '3d', card: 'bordered', cover: 'waves' },
  night: { n: 'Afro night', mode: 'dark', p: '#F5A524', sec: '#E0457B', bg: '#0F0F14', sf: '#1C1C26', ink: '#F4F2EC', hf: 'Bebas Neue', bf: 'Outfit', r: 14, btn: 'filled', card: 'flat', cover: 'gradient' },
  ankara: { n: 'Ankara', mode: 'light', p: '#C2302F', sec: '#F5A524', bg: '#FFF4E4', sf: '#FFFFFF', ink: '#2B1A10', hf: 'Fraunces', bf: 'Nunito', r: 24, btn: 'pill', card: 'shadow', cover: 'pattern' },
  mono: { n: 'Mono press', mode: 'light', p: '#111111', sec: '#D93F44', bg: '#FFFFFF', sf: '#FFFFFF', ink: '#111111', hf: 'Space Mono', bf: 'Space Mono', r: 0, btn: 'outline', card: 'bordered', cover: 'solid' },
  bloom: { n: 'Soft bloom', mode: 'light', p: '#8E4EC6', sec: '#E58FB4', bg: '#FAF5FF', sf: '#FFFFFF', ink: '#2A1838', hf: 'DM Serif Display', bf: 'Outfit', r: 28, btn: 'soft', card: 'shadow', cover: 'gradient' },
  pitch: { n: 'Pitch green', mode: 'light', p: '#1F8A5B', sec: '#F5A524', bg: '#EEF6F1', sf: '#FFFFFF', ink: '#10261B', hf: 'Archivo Black', bf: 'Nunito', r: 10, btn: 'filled', card: 'flat', cover: 'stripes' },
  neon: { n: 'Neon Lagos', mode: 'dark', p: '#3DE8C8', sec: '#FF4FA3', bg: '#090B1A', sf: '#151935', ink: '#EAF0FF', hf: 'Syne', bf: 'Bricolage Grotesque', r: 18, btn: 'glow', card: 'glass', cover: 'gradient' },
  journal: { n: 'Journal', mode: 'light', p: '#7A4B2A', sec: '#3A7DF6', bg: '#F3EEE4', sf: '#FFFDF8', ink: '#2A2118', hf: 'Caveat', bf: 'Lora', r: 6, btn: 'outline', card: 'bordered', cover: 'solid' },
}

export interface Community {
  id: string
  name: string
  role: string
  sk: string
  bg: string
  cat: string
  isLive?: boolean
  members: string
  bannerColor?: string
}

export const COMMUNITIES: Community[] = [
  { id: 'halo', name: 'Halo House', role: 'Producer', sk: '#5A3A22', bg: '#FDE7B8', cat: 'Music', isLive: true, members: '1,284' },
  { id: 'funmi', name: 'Funmi Laughs', role: 'Comedian', sk: '#E0AC69', bg: '#F9D3E4', cat: 'Comedy', isLive: true, members: '3,920' },
  { id: 'remi', name: 'Coach Remi', role: 'Fitness coach', sk: '#C68642', bg: '#CDEFE0', cat: 'Fitness', isLive: false, members: '2,410' },
  { id: 'zee', name: 'Zee Paints', role: 'Visual artist', sk: '#8D5524', bg: '#E3D7F7', cat: 'Art', isLive: false, members: '1,890' },
  { id: 'kilo', name: 'DJ Kilo', role: 'DJ & Remixer', sk: '#5A3A22', bg: '#D6E4FD', cat: 'Music', isLive: true, members: '4,100' },
  { id: 'podz', name: 'The Lagos Pod', role: 'Podcasters', sk: '#F1C27D', bg: '#FDE7B8', cat: 'Podcast', isLive: false, members: '2,800' },
]

export interface ShopItem {
  id: string
  hiveId: string
  title: string
  category: string
  price: number
  memberPrice: number
  tierRequired: 'free' | 'inner'
  color: string
  icon: string
  coverVariant?: number
  artistName: string
  tag?: string
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'early', hiveId: 'halo', title: 'Lagos Light (early release)', category: 'Exclusive music', price: 2500, memberPrice: 2000, tierRequired: 'free', color: '#E5484D', icon: 'music', coverVariant: 1, artistName: 'Ayo Halo', tag: 'Pre-order ends Friday' },
  { id: 'kit', hiveId: 'halo', title: 'Halo Drum Kit Vol. 1', category: 'Beats and samples', price: 12000, memberPrice: 9000, tierRequired: 'free', color: '#8E4EC6', icon: 'music', coverVariant: 3, artistName: 'Ayo Halo' },
  { id: 'class', hiveId: 'halo', title: 'Drum Mixing Masterclass', category: 'Masterclass · 6 lessons', price: 25000, memberPrice: 0, tierRequired: 'inner', color: '#3A7DF6', icon: 'book', artistName: 'Ayo Halo' },
  { id: 'tee', hiveId: 'halo', title: 'Halo House Tee', category: 'Merch · by Shipbubble', price: 15000, memberPrice: 13500, tierRequired: 'free', color: '#F5A524', icon: 'shirt', artistName: 'Ayo Halo' },
  { id: 'stems', hiveId: 'halo', title: 'Lagos Light stems', category: 'Stems (Inner Circle)', price: 8000, memberPrice: 8000, tierRequired: 'inner', color: '#1F8A5B', icon: 'music', coverVariant: 7, artistName: 'Ayo Halo' },
  { id: 'roast', hiveId: 'funmi', title: 'Roast Night: the series', category: 'Video series', price: 3500, memberPrice: 2500, tierRequired: 'free', color: '#D93F44', icon: 'live', coverVariant: 3, artistName: 'Funmi Laughs' },
  { id: 'show', hiveId: 'funmi', title: 'Funmi Live in Lagos', category: 'Show ticket · 13 Dec', price: 10000, memberPrice: 8000, tierRequired: 'inner', color: '#D6409F', icon: 'live', artistName: 'Funmi Laughs', tag: '120 tickets left' },
  { id: 'plan', hiveId: 'remi', title: '30-Day Strength Plan', category: 'Masterclass · 30 days', price: 18000, memberPrice: 0, tierRequired: 'inner', color: '#1F8A5B', icon: 'book', artistName: 'Coach Remi' },
  { id: 'band', hiveId: 'remi', title: 'Resistance band set', category: 'Merch', price: 9500, memberPrice: 8500, tierRequired: 'free', color: '#1F8A5B', icon: 'shirt', artistName: 'Coach Remi' },
  { id: 'mix', hiveId: 'kilo', title: 'Third Mainland (extended mix)', category: 'Exclusive music', price: 2000, memberPrice: 1500, tierRequired: 'free', color: '#3A7DF6', icon: 'music', coverVariant: 4, artistName: 'DJ Kilo' },
  { id: 'print', hiveId: 'zee', title: 'Gidi Nights art print', category: 'Merch · Limited print', price: 20000, memberPrice: 17000, tierRequired: 'free', color: '#8E4EC6', icon: 'brush', coverVariant: 0, artistName: 'Zee Paints', tag: 'Limited run · 14 left' },
]

export interface Poll {
  id: string
  hiveId: string
  question: string
  options: string[]
  votes: number[]
  ends: string
  xp: boolean
  userVoted: number | null
}

export interface PrototypeState {
  x: { desk: boolean; dark: boolean; guest: boolean; offline: boolean; empty: boolean; payFail: boolean }
  guestStash?: { ownedItems: string[]; fanTier: 'free' | 'inner' }
  // Navigation & Role
  mode: 'fan' | 'creator' | 'scout' | 'admin'
  screen: string
  activeHive: string
  fanTier: 'free' | 'inner'
  // Wallet & Gamification
  coins: number
  xp: number
  streak: number
  ownedItems: string[]
  // Masterclass LMS
  completedLessons: number[]
  currentLesson: number
  quizAnswer: number | null
  // Polls
  polls: Poll[]
  // Theme state
  theme: ThemePreset
  currentPreset: string
  // Modals & UI sheets
  activeModal: 'checkout' | 'topup' | 'upgrade' | 'live' | 'cancel' | 'notif' | 'avatar' | 'account' | null
  accountGateReason: string | null
  checkoutItem: ShopItem | null
  toastMessage: string | null
  // Live session
  liveChatMessages: { user: string; text: string; role?: string }[]
  liveViewers: number
  floatingGifts: { id: string; type: string; sender: string }[]
}

interface PrototypeContextType {
  state: PrototypeState
  hydrated: boolean
  setMode: (mode: PrototypeState['mode']) => void
  setScreen: (screen: string) => void
  setActiveHive: (hiveId: string) => void
  setFanTier: (tier: 'free' | 'inner') => void
  openCheckout: (item: ShopItem) => void
  closeModal: () => void
  openModal: (modal: PrototypeState['activeModal'], accountGateReason?: string) => void
  showToast: (msg: string) => void
  votePoll: (pollId: string, optionIdx: number) => void
  answerMasterclassQuiz: (answer: number) => void
  awardXp: (amount: number) => void
  selectLesson: (lesson: number) => void
  topUpCoins: (amount: number) => void
  completePurchase: (item: ShopItem, paymentMethod: string, discountPercent?: number) => boolean
  completeLesson: (lessonIdx: number) => void
  sendLiveGift: (giftName: string, coinCost: number) => void
  applyThemePreset: (presetKey: string) => void
  updateThemeColors: (primary: string, secondary: string) => void
  updateTheme: (patch: Partial<ThemePreset>) => void
  setPreview: (key: keyof PrototypeState['x'], value: boolean) => void
  resetDemo: () => void
}

const defaultInitialState: PrototypeState = {
  x: { desk: false, dark: false, guest: false, offline: false, empty: false, payFail: true },
  mode: 'fan',
  screen: 'home',
  activeHive: 'all',
  fanTier: 'free',
  coins: FAN_COIN_BALANCE,
  xp: 1240,
  streak: 6,
  ownedItems: ['early', 'harm'],
  completedLessons: [0, 1],
  currentLesson: 2,
  quizAnswer: null,
  polls: [
    {
      id: 'pl1',
      hiveId: 'halo',
      question: 'Which version of "Lagos Light" should I finish first?',
      options: ['Afro-house remix', 'Acoustic version', 'Amapiano flip'],
      votes: [214, 131, 97],
      ends: '2 days left',
      xp: true,
      userVoted: null,
    },
    {
      id: 'pl2',
      hiveId: 'halo',
      question: 'Which merch colour next?',
      options: ['Black', 'Sky blue', 'Honey yellow'],
      votes: [128, 94, 61],
      ends: 'Ended',
      xp: true,
      userVoted: null,
    },
  ],
  theme: THEME_PRESETS.clean,
  currentPreset: 'clean',
  activeModal: null,
  accountGateReason: null,
  checkoutItem: null,
  toastMessage: null,
  liveChatMessages: [
    { user: 'Kay', text: 'Saturday listening party can’t come fast enough!' },
    { user: 'Bisi', text: 'Who is gifting a crown tonight?? 👑' },
    { user: 'Tolu', text: 'That kick and snare mix is crazy.' },
    { user: 'Femi', text: 'Ayo, what saturation plugin was that?' },
    { user: 'Ada', text: 'Vibes only in Lagos right now!' },
  ],
  liveViewers: 642,
  floatingGifts: [],
}

export const PROTOTYPE_SCREEN_ROLES: Record<string, PrototypeState['mode']> = {
  home: 'fan',
  store: 'fan',
  live: 'fan',
  learn: 'fan',
  library: 'fan',
  inbox: 'fan',
  scouts: 'scout',
  me: 'fan',
  dash: 'creator',
  branding: 'creator',
  live_host: 'creator',
  products: 'creator',
  admin: 'admin',
  kyc: 'admin',
  payouts: 'admin',
  disputes: 'admin',
  reports: 'admin',
}

const PrototypeContext = createContext<PrototypeContextType | undefined>(undefined)

export function PrototypeProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PrototypeState>(() => structuredClone(defaultInitialState))
  const [hydrated, setHydrated] = useState(false)
  const current = useRef(state)
  const ready = useRef(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const commit = (update: (value: PrototypeState) => PrototypeState) => {
    current.current = update(current.current)
    setState(current.current)
  }
  useEffect(() => {
    const activeTimers = timers.current
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.prototype.v1') || 'null')
      if (saved && typeof saved === 'object' && Array.isArray(saved.polls) && Array.isArray(saved.ownedItems)) {
        const restored = { ...structuredClone(defaultInitialState), ...saved, x: { ...defaultInitialState.x, ...saved.x }, activeModal: null, checkoutItem: null, toastMessage: null, floatingGifts: [] }
        if (window.location.pathname.replace(/\/$/, '') === '/prototype') {
          const routeScreen = window.location.hash.slice(1) || new URLSearchParams(window.location.search).get('screen') || ''
          const routeMode = PROTOTYPE_SCREEN_ROLES[routeScreen]
          if (routeMode) {
            restored.mode = routeMode
            restored.screen = routeScreen
          }
        }
        current.current = restored
        // Restore after hydration so initial server/client markup stays identical.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState(restored)
      }
    } catch { /* Storage is optional; keep a fresh usable demo. */ }
    ready.current = true
    setHydrated(true)
    return () => {
      activeTimers.forEach(clearTimeout)
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
  }, [])
  useEffect(() => {
    if (!ready.current) return
    try {
      const saved = { ...current.current, activeModal: null, checkoutItem: null, toastMessage: null, floatingGifts: [] }
      localStorage.setItem('nectrr-hive.prototype.v1', JSON.stringify(saved))
    } catch { /* In-memory changes remain usable. */ }
  }, [state])
  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    commit(s => ({ ...s, toastMessage: message }))
    toastTimer.current = setTimeout(() => commit(s => ({ ...s, toastMessage: null })), 2800)
  }
  const setPreview = (key: keyof PrototypeState['x'], value: boolean) => {
    commit(s => {
      if (key === 'guest' && value && !s.x.guest) return { ...s, x: { ...s.x, guest: true }, guestStash: { ownedItems: s.ownedItems, fanTier: s.fanTier }, ownedItems: [], fanTier: 'free', activeModal: null }
      if (key === 'guest' && !value && s.x.guest) return { ...s, x: { ...s.x, guest: false }, ownedItems: Array.from(new Set([...(s.guestStash?.ownedItems || []), ...s.ownedItems])), fanTier: s.guestStash?.fanTier || 'free', guestStash: undefined, activeModal: null }
      return { ...s, x: { ...s.x, [key]: value } }
    })
  }
  const resetDemo = () => {
    ready.current = false
    timers.current.forEach(clearTimeout)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    try {
      for (const key of Object.keys(localStorage)) if (key.startsWith('nectrr-hive.') || key === 'selarCommunitiesDemo.v1' || key === 'theme') localStorage.removeItem(key)
      sessionStorage.removeItem('xRecovered')
    } catch { /* Reload also clears all component-local drafts. */ }
    window.location.replace(window.location.pathname === '/prototype' ? '/prototype' : '/home')
  }
  const requireAccount = () => {
    if (!current.current.x.guest) return true
    commit(s => ({ ...s, activeModal: 'account', accountGateReason: null }))
    return false
  }
  const setMode = (mode: PrototypeState['mode']) => commit(s => ({ ...s, mode, screen: mode === 'fan' ? 'home' : mode === 'creator' ? 'dash' : mode === 'admin' ? 'admin' : 'scouts', activeModal: null }))
  const setScreen = (screen: string) => commit(s => ({ ...s, screen, activeModal: null }))
  const setActiveHive = (activeHive: string) => commit(s => ({ ...s, activeHive, screen: 'home' }))
  const setFanTier = (fanTier: 'free' | 'inner') => {
    commit(s => ({ ...s, fanTier }))
    showToast(fanTier === 'inner' ? 'Viewing as Inner Circle' : 'Viewing as Fan Club')
  }
  const openCheckout = (checkoutItem: ShopItem) => commit(s => ({ ...s, checkoutItem, activeModal: 'checkout' }))
  const closeModal = () => commit(s => ({ ...s, activeModal: null, accountGateReason: null, checkoutItem: null }))
  const openModal = (activeModal: PrototypeState['activeModal'], accountGateReason?: string) => commit(s => ({
    ...s,
    activeModal,
    accountGateReason: activeModal === 'account' ? accountGateReason ?? null : null,
  }))
  const votePoll = (id: string, option: number) => {
    if (!requireAccount()) return
    const poll = current.current.polls.find(p => p.id === id)
    if (!poll || poll.userVoted !== null || poll.ends === 'Ended' || !Number.isInteger(option) || option < 0 || option >= poll.options.length) { showToast('This poll is closed or your vote has already been counted.'); return }
    commit(s => ({ ...s, polls: s.polls.map(p => p.id === id ? { ...p, userVoted: option, votes: p.votes.map((v, i) => v + (i === option ? 1 : 0)) } : p), xp: s.xp + (poll.xp ? 20 : 0) }))
    showToast(poll.xp ? 'Vote counted · +20 XP' : 'Vote counted')
  }
  const answerMasterclassQuiz = (answer: number) => {
    if (!Number.isInteger(answer) || answer < 0 || answer > 2 || current.current.quizAnswer !== null) return
    const correct = answer === 1
    commit(s => ({ ...s, quizAnswer: answer, xp: s.xp + (correct ? 50 : 0) }))
    showToast(correct ? 'Correct · +50 XP' : 'Not quite. Bus compression glues the hits together.')
  }
  const awardXp = (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return
    commit(s => ({ ...s, xp: s.xp + Math.floor(amount) }))
  }
  const selectLesson = (lesson: number) => {
    if (!Number.isInteger(lesson) || lesson < 0 || lesson > current.current.completedLessons.length || lesson >= 6) return
    commit(s => ({ ...s, currentLesson: lesson }))
  }
  const topUpCoins = (amount: number) => {
    if (!requireAccount()) return
    if (!Number.isFinite(amount) || amount <= 0) { showToast('Choose a valid coin bundle.'); return }
    commit(s => ({ ...s, coins: s.coins + amount, activeModal: null }))
    showToast('Added ' + amount.toLocaleString() + ' coins')
  }
  const completePurchase = (item: ShopItem, paymentMethod: string, discountPercent = 0) => {
    const s = current.current
    const base = s.fanTier === 'inner' ? item.memberPrice : item.price
    const discount = [0, 10, 20].includes(discountPercent) ? discountPercent : 0
    const cost = Math.max(0, base - Math.round(base * discount / 100))
    if (s.ownedItems.includes(item.id)) { showToast('This item is already in your library.'); return false }
    if (paymentMethod === 'coins' && s.coins < cost) { showToast('Not enough coins. Choose another method or top up.'); return false }
    commit(value => ({ ...value, coins: paymentMethod === 'coins' ? value.coins - cost : value.coins, ownedItems: [...value.ownedItems, item.id], xp: value.xp + 35 }))
    showToast(item.title + ' added to your Library · +35 XP')
    return true
  }
  const completeLesson = (lesson: number) => {
    if (!requireAccount()) return
    if (!Number.isInteger(lesson) || lesson < 0 || lesson > 5) { showToast('Choose a lesson first.'); return }
    if (current.current.completedLessons.includes(lesson)) { showToast('You have already completed this lesson.'); return }
    commit(s => ({ ...s, completedLessons: [...s.completedLessons, lesson], currentLesson: Math.min(lesson + 1, 5), xp: s.xp + 30 }))
    showToast('Lesson complete · +30 XP')
  }
  const sendLiveGift = (giftName: string, coinCost: number) => {
    if (!requireAccount()) return
    if (!Number.isFinite(coinCost) || coinCost <= 0) { showToast('Choose a valid gift.'); return }
    if (current.current.coins < coinCost) { openModal('topup'); showToast('Not enough coins — top up your wallet.'); return }
    const id = 'gift_' + Date.now() + '_' + Math.random().toString(36).slice(2)
    commit(s => ({ ...s, coins: s.coins - coinCost, xp: s.xp + Math.round(coinCost / 10), liveChatMessages: [...s.liveChatMessages, { user: 'You', text: 'sent a ' + giftName + '!' }], floatingGifts: [...s.floatingGifts, { id, type: giftName, sender: 'You' }] }))
    showToast('Sent ' + giftName + ' · ' + coinCost + ' coins')
    timers.current.push(setTimeout(() => commit(s => ({ ...s, floatingGifts: s.floatingGifts.filter(g => g.id !== id) })), 2500))
  }
  const applyThemePreset = (key: string) => {
    const preset = THEME_PRESETS[key]
    if (!preset) { showToast('Choose an available theme.'); return }
    commit(s => ({ ...s, theme: { ...preset }, currentPreset: key }))
    showToast('Applied theme: ' + preset.n)
  }
  const updateThemeColors = (primary: string, secondary: string) => commit(s => ({ ...s, theme: { ...s.theme, p: primary, sec: secondary } }))
  const updateTheme = (patch: Partial<ThemePreset>) => commit(s => ({ ...s, theme: { ...s.theme, ...patch }, currentPreset: 'custom' }))
  return <PrototypeContext.Provider value={{ state, hydrated, setMode, setScreen, setActiveHive, setFanTier, openCheckout, closeModal, openModal, showToast, votePoll, answerMasterclassQuiz, awardXp, selectLesson, topUpCoins, completePurchase, completeLesson, sendLiveGift, applyThemePreset, updateThemeColors, updateTheme, setPreview, resetDemo }}>{children}</PrototypeContext.Provider>
}

export function usePrototype() {
  const context = useContext(PrototypeContext)
  if (!context) {
    throw new Error('usePrototype must be used within a PrototypeProvider')
  }
  return context
}
