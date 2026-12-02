'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { payoutsApi, studioApi } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'

import Link from 'next/link'
import { useState } from 'react'
import { useTheme } from 'next-themes'
import {
  BarChart3, Bell, CalendarDays, ChevronRight, CreditCard, Crown, Globe2,
  Mail, Moon, Palette, PauseCircle, Shield, Upload, Users, Wallet,
} from 'lucide-react'
import { usePrototype } from '@/lib/prototype-state'
import { HiveCard } from '@/components/hive/HiveCard'
import { Switch } from '@/components/ui/switch'

const staticGrowRows = [
  { title: 'Analytics', detail: 'Earnings, new members, where they come from', icon: BarChart3, href: '/dashboard/analytics' },
  { title: 'Import a group', detail: 'WhatsApp, Telegram or a spreadsheet', icon: Upload, href: '/dashboard/tools?screen=import' },
  { title: 'Quests and levels', detail: 'XP, badges and level names', icon: Crown, href: '/dashboard/tools?screen=quests' },
  { title: 'Integrations', detail: 'Meta Pixel, Google Analytics, Zapier', icon: Globe2, href: '/dashboard/tools?screen=integrations' },
  { title: 'Email sending', detail: 'Campaigns and broadcasts', icon: Mail, href: '/dashboard/marketing' },
]

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { state, showToast, openModal } = usePrototype()
  const { creator, activeCreatorCommunity, activeCreatorCommunityId, isLoading: authLoading } = useHiveAuth()
  const studioQuery = useQuery({
    queryKey: ['studio', activeCreatorCommunityId],
    queryFn: () => studioApi.getStudio(activeCreatorCommunityId!),
    enabled: Boolean(activeCreatorCommunityId),
  })
  const bankAccountsQuery = useQuery({
    queryKey: ['bank-accounts'],
    queryFn: payoutsApi.listBankAccounts,
    enabled: Boolean(creator),
  })
  const studioCommunity = studioQuery.data?.community ?? activeCreatorCommunity
  const slug = studioCommunity?.slug
  const planName = creator?.plan ? `${creator.plan.charAt(0).toUpperCase()}${creator.plan.slice(1)}` : 'Starter'
  const planLabel = `${planName} plan`
  const defaultBank = bankAccountsQuery.data?.data.find(b => b.is_default) ?? bankAccountsQuery.data?.data[0]
  const sections = useMemo(() => [
    {
      title: 'Look and feel',
      rows: [
        { title: 'Theme', detail: studioCommunity ? `${studioCommunity.name} theme tokens` : 'Colors, fonts and card radius', icon: Palette, href: '/dashboard/branding' },
        { title: 'Custom domain', detail: 'Manage community branding', icon: Globe2, href: '/dashboard/branding' },
      ],
    },
    {
      title: 'Community',
      rows: [
        { title: 'Community details', detail: studioCommunity ? `${studioCommunity.name} · ${studioCommunity.visibility}` : 'Name, link, category, about', icon: Users, href: '/dashboard/tools?screen=details' },
        { title: 'Members', detail: studioCommunity ? `${studioCommunity.member_count.toLocaleString()} ${studioCommunity.member_count === 1 ? 'member' : 'members'}` : 'View community members', icon: Users, href: '/dashboard/members' },
        { title: 'Spaces', detail: 'Manage spaces and tier access', icon: Users, href: '/dashboard/community?tab=spaces' },
        { title: 'Rules and onboarding', detail: studioQuery.data ? `${studioQuery.data.settings.rules.length} rules · ${studioQuery.data.settings.join_questions.length} questions` : 'What new members see first', icon: Shield, href: '/dashboard/community?tab=rules' },
        { title: 'Events', detail: 'Calendar, RSVPs and tickets', icon: CalendarDays, href: '/dashboard/events' },
        { title: 'Team and roles', detail: 'Admins, moderators and finance', icon: Users, href: '/dashboard/tools?screen=team' },
        { title: 'Moderation', detail: 'Review queue and blocked words', icon: Shield, href: '/dashboard/tools?screen=moderation' },
        { title: 'Tier messaging', detail: 'Membership tiers and perks', icon: Crown, href: '/dashboard/memberships' },
      ],
    },
    {
      title: 'Money',
      rows: [
        { title: 'Payouts', detail: defaultBank ? `${defaultBank.bank_name} •••• ${defaultBank.account_last4} · ${creator?.payout_schedule ?? 'weekly'}` : `Schedule: ${creator?.payout_schedule ?? 'weekly'} · Manage bank accounts`, icon: Wallet, href: '/dashboard/wallet' },
        { title: 'Pricing', detail: 'Monthly, yearly, lifetime, pay what you want', icon: CreditCard, href: '/dashboard/tools?screen=pricing' },
        { title: 'Selar products', detail: 'Give access when people buy', icon: CreditCard, href: '/dashboard/tools?screen=selar' },
        { title: 'Coupons', detail: 'Discounts and promo codes', icon: CreditCard, href: '/dashboard/tools?screen=coupons' },
        { title: 'Failed payments', detail: 'Renewal recovery settings', icon: CreditCard, href: '/dashboard/tools?screen=failed-payments' },
        { title: 'Checkout and currencies', detail: 'NGN · Tax and receipt notes', icon: CreditCard, href: '/dashboard/tools?screen=checkout' },
        { title: 'Your plan', detail: `${planName} · fees and limits`, icon: Crown, href: '/dashboard/tools?screen=plans' },
      ],
    },
    {
      title: 'Grow',
      rows: staticGrowRows,
    },
  ], [studioCommunity, studioQuery.data, defaultBank, creator?.payout_schedule, planName])
  const [notifications, setNotifications] = useState([true, true, true])
  const notificationLabels = ['New members and sales', 'Paid DMs waiting', 'Weekly summary email']

  const toggleNotification = (index: number, checked: boolean) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Setting was not changed.')
    setNotifications(current => current.map((enabled, item) => item === index ? checked : enabled))
  }

  return (
    <div className="space-y-4 py-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted">Manage your community and creator account</p>
      </header>

      <HiveCard className="flex items-center gap-3 p-4">
        <div className="grid size-12 place-items-center rounded-2xl bg-honey-soft text-honey"><Users size={22} /></div>
        <div className="min-w-0 flex-1">
          <b className="block">{studioCommunity?.name ?? (authLoading || studioQuery.isLoading ? 'Loading community…' : 'No community yet')}</b>
          <span className="text-xs text-muted">
            {slug ? `/${slug}/hive · ${planLabel}` : planLabel}
          </span>
        </div>
        {slug ? (
          <Link href={`/${slug}/hive`} className="rounded-full border border-line px-4 py-2 text-sm font-bold">View</Link>
        ) : (
          <Link href="/onboarding/artiste" className="rounded-full border border-line px-4 py-2 text-sm font-bold">Create</Link>
        )}
      </HiveCard>

      {sections.map(section => <section key={section.title} id={section.title.toLowerCase()} className="space-y-2">
        <h2 className="px-1 text-xs font-extrabold uppercase tracking-wide text-muted">{section.title}</h2>
        <HiveCard className="divide-y divide-line p-0">
          {section.rows.map(({ title, detail, icon: Icon, href }) => <Link key={title} href={href} className="flex min-h-[64px] items-center gap-3 px-4 py-2">
            <Icon size={19} className="shrink-0 text-accent-deep" />
            <span className="min-w-0 flex-1"><b className="block text-sm">{title}</b><span className="block truncate text-xs text-muted">{detail}</span></span>
            <ChevronRight size={17} className="shrink-0 text-muted" />
          </Link>)}
        </HiveCard>
      </section>)}

      <section className="space-y-2">
        <h2 className="px-1 text-xs font-extrabold uppercase tracking-wide text-muted">Notifications</h2>
        <HiveCard className="divide-y divide-line p-0">
          <div className="flex min-h-[60px] items-center gap-3 px-4"><Moon size={19} className="text-accent-deep" /><span className="flex-1"><b className="block text-sm">Dark mode</b><span className="text-xs text-muted">Just for you. Your community keeps its theme.</span></span><Switch checked={theme === 'dark'} onCheckedChange={checked => setTheme(checked ? 'dark' : 'light')} aria-label="Dark mode" /></div>
          {notificationLabels.map((label, index) => <div key={label} className="flex min-h-[56px] items-center gap-3 px-4"><Bell size={18} className="text-muted" /><span className="flex-1 text-sm">{label}</span><Switch checked={notifications[index]} onCheckedChange={checked => toggleNotification(index, checked)} aria-label={label} /></div>)}
        </HiveCard>
      </section>

      <button type="button" onClick={() => showToast('Pausing asks you to confirm first')} className="flex min-h-11 items-center gap-2 px-2 text-sm font-bold text-destructive"><PauseCircle size={18} />Pause community</button>
    </div>
  )
}
