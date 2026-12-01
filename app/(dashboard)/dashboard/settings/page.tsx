'use client'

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

const sections = [
  {
    title: 'Look and feel',
    rows: [
      { title: 'Theme', detail: 'Clean studio · Nunito', icon: Palette, href: '/dashboard/branding' },
      { title: 'Custom domain', detail: 'halohouse.com · connected', icon: Globe2, href: '/dashboard/branding' },
    ],
  },
  {
    title: 'Community',
    rows: [
      { title: 'Community details', detail: 'Name, link, category, about', icon: Users, href: '/dashboard/tools?screen=details' },
      { title: 'Members', detail: '1,284 members · 411 in Inner Circle', icon: Users, href: '/dashboard/members' },
      { title: 'Spaces', detail: '7 spaces · 2 locked to Inner Circle', icon: Users, href: '/dashboard/community?tab=spaces' },
      { title: 'Rules and onboarding', detail: 'What new members see first', icon: Shield, href: '/dashboard/community?tab=rules' },
      { title: 'Events', detail: 'Calendar, RSVPs and tickets', icon: CalendarDays, href: '/dashboard/events' },
      { title: 'Team and roles', detail: '1 admin, 1 moderator', icon: Users, href: '/dashboard/tools?screen=team' },
      { title: 'Moderation', detail: 'Review queue, blocked words, slow mode', icon: Shield, href: '/dashboard/tools?screen=moderation' },
      { title: 'Tier messaging', detail: 'Who can DM you, welcome notes', icon: Crown, href: '/dashboard/memberships' },
    ],
  },
  {
    title: 'Money',
    rows: [
      { title: 'Payouts', detail: 'GTBank •••• 2231 · weekly', icon: Wallet, href: '/dashboard/wallet' },
      { title: 'Pricing', detail: 'Monthly, yearly, lifetime, pay what you want', icon: CreditCard, href: '/dashboard/tools?screen=pricing' },
      { title: 'Selar products', detail: 'Give access when people buy', icon: CreditCard, href: '/dashboard/tools?screen=selar' },
      { title: 'Coupons', detail: 'HALO10, INNER20 and more', icon: CreditCard, href: '/dashboard/tools?screen=coupons' },
      { title: 'Failed payments', detail: '3 members at risk', icon: CreditCard, href: '/dashboard/tools?screen=failed-payments' },
      { title: 'Checkout and currencies', detail: 'NGN, USD, GHS, KES · VAT · reminders', icon: CreditCard, href: '/dashboard/tools?screen=checkout' },
      { title: 'Your plan', detail: 'Label · fees and limits', icon: Crown, href: '/dashboard/tools?screen=plans' },
    ],
  },
  {
    title: 'Grow',
    rows: [
      { title: 'Analytics', detail: 'Earnings, new members, where they come from', icon: BarChart3, href: '/dashboard/analytics' },
      { title: 'Import a group', detail: 'WhatsApp, Telegram or a spreadsheet', icon: Upload, href: '/dashboard/tools?screen=import' },
      { title: 'Quests and levels', detail: 'XP, badges and level names', icon: Crown, href: '/dashboard/tools?screen=quests' },
      { title: 'Integrations', detail: 'Meta Pixel, Google Analytics, Zapier', icon: Globe2, href: '/dashboard/tools?screen=integrations' },
      { title: 'Email sending', detail: 'hello@halohouse.com', icon: Mail, href: '/dashboard/marketing' },
    ],
  },
]

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { state, showToast, openModal } = usePrototype()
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
        <div className="min-w-0 flex-1"><b className="block">Halo House</b><span className="text-xs text-muted">nectrr.example/halo-house · Label plan</span></div>
        <Link href="/halo-house/hive" className="rounded-full border border-line px-4 py-2 text-sm font-bold">View</Link>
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
