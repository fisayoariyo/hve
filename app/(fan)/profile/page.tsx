'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ChevronRight, CreditCard, MessageCircle, Music2, Radio, Search, Settings, Shirt, Star, Ticket } from 'lucide-react'
import { useTheme } from 'next-themes'
import { HexAvatar } from '@/components/hive/PrototypeSVGs'
import { FanPaymentAlert } from '@/components/hive/FanPaymentAlert'
import { Switch } from '@/components/ui/switch'
import { usePrototype } from '@/lib/prototype-state'
import { FanInbox } from '@/components/hive/FanInbox'

function ProfileContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const view = searchParams.get('view') ?? (searchParams.get('settings') === '1' ? 'settings' : 'profile')
  const { theme, setTheme } = useTheme()
  const { state } = usePrototype()
  const [notificationSettings, setNotificationSettings] = useState([true, true, true, true, false, true])
  const [privacySettings, setPrivacySettings] = useState([true, true, false])
  const [lowData, setLowData] = useState(false)
  const [language, setLanguage] = useState('English')
  const [notificationsRead, setNotificationsRead] = useState(false)
  const [memberQuery, setMemberQuery] = useState('')
  const [memberFilter, setMemberFilter] = useState('all')
  const [selectedMember, setSelectedMember] = useState<string | null>(null)
  const goToView = (nextView: string) => router.push(nextView === 'profile' ? '/profile' : `/profile?view=${nextView}`)
  const communities = [
    { slug: 'halo-house', name: 'Halo House', tier: 'Fan Club', skin: '#8D5524', bg: '#FDE7B8' },
    { slug: 'coach-remi', name: 'Coach Remi', tier: 'Inner Circle', skin: '#C68642', bg: '#CDEFE0' },
    { slug: 'funmi-laughs', name: 'Funmi Laughs', tier: 'Fan Club', skin: '#F2B68A', bg: '#F9D3E4' },
  ]
  const directoryMembers = [
    { name: 'Tobi Adeyemi', bio: 'Producer from Surulere', city: 'Lagos', tier: 'Inner Circle', level: 'Regular', moderator: false },
    { name: 'Kemi Bello', bio: 'Mixing engineer in training', city: 'Abuja', tier: 'Fan Club', level: 'Legend', moderator: false },
    { name: 'Dayo Ojo', bio: 'Bedroom producer, big dreams', city: 'Ibadan', tier: 'Fan Club', level: 'Insider', moderator: true },
    { name: 'Ada Nwosu', bio: 'Songwriter', city: 'Port Harcourt', tier: 'Inner Circle', level: 'Regular', moderator: false },
    { name: 'Femi Lawal', bio: 'Beat maker', city: 'Accra', tier: 'Fan Club', level: 'Newbie', moderator: false },
    { name: 'Bisi Ade', bio: 'DJ on weekends', city: 'London', tier: 'Fan Club', level: 'Legend', moderator: false },
    { name: 'Tolu Akin', bio: 'Producer from Surulere', city: 'Lagos', tier: 'Inner Circle', level: 'Insider', moderator: false },
    { name: 'Zara Musa', bio: 'Mixing engineer in training', city: 'Abuja', tier: 'Inner Circle', level: 'Regular', moderator: false },
    { name: 'Obi Eze', bio: 'Bedroom producer, big dreams', city: 'Ibadan', tier: 'Fan Club', level: 'Newbie', moderator: false },
    { name: 'Lola Fash', bio: 'Songwriter', city: 'Lagos', tier: 'Fan Club', level: 'Regular', moderator: false },
    { name: 'Kay Martins', bio: 'Beat maker', city: 'Lagos', tier: 'Fan Club', level: 'Insider', moderator: false },
    { name: 'Seyi Balogun', bio: 'DJ on weekends', city: 'Abuja', tier: 'Fan Club', level: 'Legend', moderator: false },
    { name: 'Ngozi Obi', bio: 'Producer from Surulere', city: 'Ibadan', tier: 'Fan Club', level: 'Regular', moderator: false },
    { name: 'Tunde Bakare', bio: 'Mixing engineer in training', city: 'Port Harcourt', tier: 'Fan Club', level: 'Insider', moderator: false },
    { name: 'Amaka Ibe', bio: 'Bedroom producer, big dreams', city: 'Accra', tier: 'Fan Club', level: 'Newbie', moderator: false },
    { name: 'Chidi Okafor', bio: 'Songwriter', city: 'London', tier: 'Fan Club', level: 'Regular', moderator: false },
    { name: 'Halima Sani', bio: 'Beat maker', city: 'Lagos', tier: 'Inner Circle', level: 'Insider', moderator: false },
    { name: 'Bayo Aina', bio: 'DJ on weekends', city: 'Abuja', tier: 'Inner Circle', level: 'Legend', moderator: false },
    { name: 'Yemi Cole', bio: 'Producer from Surulere', city: 'Ibadan', tier: 'Inner Circle', level: 'Regular', moderator: false },
    { name: 'Ife Dada', bio: 'Mixing engineer in training', city: 'Port Harcourt', tier: 'Fan Club', level: 'Insider', moderator: false },
    { name: 'Musa Bello', bio: 'Bedroom producer, big dreams', city: 'Accra', tier: 'Fan Club', level: 'Newbie', moderator: false },
    { name: 'Funke Ajayi', bio: 'Songwriter', city: 'London', tier: 'Fan Club', level: 'Regular', moderator: false },
    { name: 'Ebuka Nnadi', bio: 'Beat maker', city: 'Lagos', tier: 'Fan Club', level: 'Insider', moderator: false },
    { name: 'Rita Uche', bio: 'DJ on weekends', city: 'Abuja', tier: 'Fan Club', level: 'Legend', moderator: false },
  ]
  const matchingMembers = directoryMembers.filter(member => {
    const matchesText = `${member.name} ${member.bio} ${member.city}`.toLowerCase().includes(memberQuery.toLowerCase())
    const matchesFilter = memberFilter === 'all'
      || (memberFilter === 'inner' && member.tier === 'Inner Circle')
      || (memberFilter === 'near' && member.city === 'Lagos')
      || (memberFilter === 'mods' && member.moderator)
    return matchesText && matchesFilter
  })

  if (view === 'messages') {
    return <div className="space-y-4 px-4 py-5">
      <FanInbox />
    </div>
  }

  if (view === 'notifications') {
    const groups = [
      { title: 'Today', items: [
        { icon: Radio, color: 'text-destructive', title: 'Funmi Laughs is live', detail: 'Friday roast night · 1.1k watching', href: '/live' },
        { icon: Music2, color: 'text-accent', title: 'New drop from Halo House', detail: 'Lagos Light (demo v3) for Inner Circle', href: '/halo-house/hive' },
        { icon: MessageCircle, color: 'text-good', title: 'Ayo Halo replied to you', detail: '"Exactly. Then try it on your own loop."', href: '/profile?view=messages' },
        { icon: Star, color: 'text-honey', title: 'Quest complete', detail: 'You earned 20 XP in Halo House', href: '/home' },
      ] },
      { title: 'Earlier', items: [
        { icon: CreditCard, color: 'text-primary', title: 'Membership renews in 3 days', detail: 'Coach Remi · Inner Circle', href: '/wallet' },
        { icon: Ticket, color: 'text-accent', title: 'Your ticket is ready', detail: 'Listening party · Sat 8pm', href: '/library' },
        { icon: Shirt, color: 'text-honey', title: 'Your print is on the way', detail: 'Gidi Nights · arrives today', href: '/library' },
      ] },
    ]
    return <div className="space-y-4 px-4 py-5">
      <FanPaymentAlert />
      <div className="flex min-h-14 items-center gap-2">
        <h1 className="flex-1 text-[21px] font-extrabold tracking-tight">Notifications</h1>
        <button type="button" onClick={() => setNotificationsRead(true)} className="rounded-full bg-soft px-3 py-2 text-xs font-bold text-accent-deep">{notificationsRead ? 'All read' : 'Mark all read'}</button>
        <button type="button" onClick={() => goToView('settings')} aria-label="Notification settings" className="grid size-10 place-items-center"><Settings size={20} /></button>
      </div>
      {groups.map(group => <section key={group.title} className="space-y-2">
        <h2 className="text-[13px] font-extrabold uppercase tracking-wide text-muted">{group.title}</h2>
        <div className="rounded-[24px] border border-line bg-surface px-4">
          {group.items.map(({ icon: Icon, color, title, detail, href }, index) => (
            <Link key={title} href={href} className="flex min-h-[72px] items-center gap-3 border-b border-line last:border-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft"><Icon size={19} className={color} /></span>
              <span className="min-w-0 flex-1"><b className="block text-[14px]">{title}</b><span className="block truncate text-[12px] text-muted">{detail}</span></span>
              {group.title === 'Today' && !notificationsRead && index < 4 && <span className="size-2 rounded-full bg-accent" aria-label="Unread" />}
            </Link>
          ))}
        </div>
      </section>)}
    </div>
  }

  if (view === 'members') {
    const selected = directoryMembers.find(member => member.name === selectedMember)
    return <div className="space-y-4 px-4 py-5">
      <div className="flex min-h-14 items-center gap-3">
        <button type="button" onClick={() => selected ? setSelectedMember(null) : goToView('profile')} aria-label={selected ? 'Back to members' : 'Back to profile'} className="grid size-11 place-items-center rounded-full border border-line bg-surface"><ArrowLeft size={21} /></button>
        <h1 className="flex-1 text-[21px] font-extrabold tracking-tight">{selected ? selected.name : 'Members'}</h1>
      </div>
      {selected ? <section className="space-y-3 rounded-[24px] border border-line bg-surface p-5 text-center">
        <HexAvatar size={72} skin="#C68642" bg="#CDEFE0" />
        <p className="font-bold">{selected.bio} · {selected.city}</p>
        <div className="flex justify-center gap-2"><span className="rounded-full bg-honey-soft px-3 py-1 text-xs font-bold">{selected.tier}</span><span className="rounded-full bg-soft px-3 py-1 text-xs font-bold">{selected.level}</span></div>
        <button type="button" onClick={() => goToView('messages')} className="h-11 w-full rounded-full bg-accent font-bold text-white">Message</button>
      </section> : <>
        <p className="text-sm text-muted">1,284 people in Halo House</p>
        <label className="flex h-12 items-center gap-2 rounded-full border border-line bg-surface px-4">
          <Search size={18} className="text-muted" />
          <input type="search" value={memberQuery} onChange={event => setMemberQuery(event.target.value)} placeholder="Search by name, city or skill" aria-label="Search members" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[['all', 'Everyone'], ['inner', 'Inner Circle'], ['near', 'In Lagos'], ['mods', 'Moderators']].map(([value, label]) => <button key={value} type="button" aria-pressed={memberFilter === value} onClick={() => setMemberFilter(value)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${memberFilter === value ? 'bg-accent text-white' : 'bg-surface text-ink'}`}>{label}</button>)}
        </div>
        {matchingMembers.length ? <div className="grid grid-cols-2 gap-3">
          {matchingMembers.map(member => <button key={member.name} type="button" onClick={() => setSelectedMember(member.name)} className="flex min-h-40 flex-col items-center gap-2 rounded-[22px] border border-line bg-surface p-4 text-center">
            <HexAvatar size={56} skin="#C68642" bg="#E3D7F7" />
            <b className="text-sm">{member.name}</b>
            <span className="text-xs text-muted">{member.bio}</span>
            <span className="flex gap-1"><span className="rounded-full bg-honey-soft px-2 py-1 text-[10px] font-bold">{member.tier}</span><span className="rounded-full bg-soft px-2 py-1 text-[10px] font-bold">{member.level}</span></span>
          </button>)}
        </div> : <p className="rounded-2xl bg-surface p-5 text-center text-sm text-muted">Nobody matches that yet. Try another name, city or skill.</p>}
      </>}
    </div>
  }

  if (view === 'settings') {
    return (
      <div className="space-y-4 px-4 py-5">
        <div className="flex min-h-14 items-center gap-3">
          <button
            type="button"
            onClick={() => goToView('profile')}
            aria-label="Back to profile"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface"
          >
            <ArrowLeft size={21} />
          </button>
          <h1 className="text-[21px] font-extrabold tracking-tight">Settings</h1>
        </div>

        <section className="rounded-[24px] border border-line bg-surface px-4 py-4">
          <h2 className="text-[13px] font-extrabold uppercase tracking-wide text-muted">ACCOUNT</h2>
          <div className="mt-3 space-y-3">
            <label className="block text-[13px] text-muted">
              Display name
              <input defaultValue="Tobi" className="mt-1.5 h-[46px] w-full rounded-[12px] border border-line bg-surface px-4 text-[15px] text-ink outline-none focus:border-accent" />
            </label>
            <label className="block text-[13px] text-muted">
              Username
              <input defaultValue="@tobi" className="mt-1.5 h-[46px] w-full rounded-[12px] border border-line bg-surface px-4 text-[15px] text-ink outline-none focus:border-accent" />
            </label>
            <label className="block text-[13px] text-muted">
              Email
              <input type="email" defaultValue="tobi@example.com" className="mt-1.5 h-[46px] w-full rounded-[12px] border border-line bg-surface px-4 text-[15px] text-ink outline-none focus:border-accent" />
            </label>
            <button type="button" onClick={() => router.push('/funmi-laughs/hive?editAvatar=1&returnTo=settings')} className="mt-1 rounded-full border border-ink px-5 py-2.5 text-[14px] font-semibold shadow-[0_3px_0_var(--ink)]">
              Edit avatar
            </button>
          </div>
        </section>

        <section className="rounded-[24px] border border-line bg-surface px-4 py-4">
          <h2 className="text-[13px] font-extrabold uppercase tracking-wide text-muted">NOTIFICATIONS</h2>
          <div className="mt-1 divide-y divide-line">
            {['New drops', 'Lives starting', 'Quest and streak reminders', 'Renewal reminders', 'Email from my communities', 'WhatsApp reminders'].map((label, index) => (
              <div key={label} className="flex min-h-[54px] items-center gap-3">
                <span className="flex-1 text-[15px]">{label}</span>
                <Switch
                  checked={notificationSettings[index]}
                  onCheckedChange={checked => setNotificationSettings(current => current.map((value, itemIndex) => itemIndex === index ? checked : value))}
                  aria-label={label}
                  className="h-7 w-[50px] data-[state=unchecked]:bg-muted data-[state=checked]:bg-primary"
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-[13px] leading-5 text-muted">Mute a single community from that community&apos;s page.</p>
        </section>

        <section className="rounded-[24px] border border-line bg-surface px-4 py-4">
          <h2 className="text-[13px] font-extrabold uppercase tracking-wide text-muted">PRIVACY</h2>
          <div className="mt-1 divide-y divide-line">
            {['Show me on leaderboards', 'Let members message me', 'Show what I bought in communities'].map((label, index) => (
              <div key={label} className="flex min-h-[54px] items-center gap-3">
                <span className="flex-1 text-[15px]">{label}</span>
                <Switch
                  checked={privacySettings[index]}
                  onCheckedChange={checked => setPrivacySettings(current => current.map((value, itemIndex) => itemIndex === index ? checked : value))}
                  aria-label={label}
                  className="h-7 w-[50px] data-[state=unchecked]:bg-muted data-[state=checked]:bg-primary"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[24px] border border-line bg-surface px-4 py-4">
          <h2 className="text-[13px] font-extrabold uppercase tracking-wide text-muted">APP</h2>
          <div className="mt-1 divide-y divide-line">
            <div className="flex min-h-[54px] items-center gap-3">
              <span className="flex-1 text-[15px]">Dark mode</span>
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={checked => setTheme(checked ? 'dark' : 'light')}
                aria-label="Dark mode"
                className="h-7 w-[50px] data-[state=unchecked]:bg-muted data-[state=checked]:bg-primary"
              />
            </div>
            <div className="flex min-h-[64px] items-center gap-3">
              <span className="flex-1 text-[15px] leading-5">Low data mode (audio-first, smaller images)</span>
              <Switch
                checked={lowData}
                onCheckedChange={setLowData}
                aria-label="Low data mode"
                className="h-7 w-[50px] data-[state=unchecked]:bg-muted data-[state=checked]:bg-primary"
              />
            </div>
            <label className="flex min-h-[54px] items-center gap-3 text-[15px]">
              <span className="flex-1">Language</span>
              <select
                value={language}
                onChange={event => setLanguage(event.target.value)}
                aria-label="Language"
                className="h-10 rounded-[10px] border border-line bg-surface px-3 text-[14px] text-ink"
              >
                <option>English</option>
                <option>Yorùbá</option>
                <option>Hausa</option>
                <option>Igbo</option>
                <option>Pidgin</option>
              </select>
            </label>
            <Link href="/wallet" className="flex min-h-[54px] items-center gap-3 text-[15px]">
              <span className="flex-1">Payment methods</span>
              <ChevronRight size={18} className="text-muted" />
            </Link>
          </div>
        </section>

        <button type="button" className="h-[52px] w-full rounded-full border border-ink bg-surface text-[15px] font-extrabold shadow-[0_4px_0_var(--ink)]">
          Download my data
        </button>
        <button type="button" className="h-11 w-full text-[15px] font-bold text-destructive">
          Delete account
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4 px-4 py-5">
      <FanPaymentAlert />
      <div className="flex items-center">
        <h1 className="flex-1 text-[22px] font-extrabold tracking-tight">Profile</h1>
        <button type="button" onClick={() => goToView('settings')} aria-label="Settings" className="grid size-10 place-items-center">
          <Settings size={21} />
        </button>
      </div>

      <section className="flex flex-col items-center rounded-[24px] border border-line bg-surface px-5 py-5 text-center">
        <HexAvatar size={96} skin="#C68642" bg="#CDEFE0" />
        <h2 className="mt-2 text-[20px] font-extrabold">Tobi</h2>
        <p className="mt-1 text-[13px] text-muted">@tobi · joined Oct 2026</p>
        <span className="mt-3 rounded-full bg-soft px-4 py-2 text-[13px] font-extrabold text-accent-deep">Level 3 · Super Fan</span>
        <div className="mt-4 w-full">
          <div className="h-3 overflow-hidden rounded-full bg-line">
            <div className="h-full w-[48%] rounded-full bg-accent" />
          </div>
          <p className="mt-2 text-[13px] text-muted">240/500 XP to level 4</p>
        </div>
        <button type="button" onClick={() => router.push('/funmi-laughs/hive?editAvatar=1&returnTo=profile')} className="mt-4 rounded-full border border-ink px-5 py-2.5 text-[14px] font-semibold shadow-[0_3px_0_var(--ink)]">
          Edit avatar
        </button>
      </section>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-[18px] border border-line bg-surface px-3 py-4">
          <span className="text-[13px] font-semibold text-muted">Streak</span>
          <b className="mt-1 block text-[18px] font-extrabold">{state.streak} days</b>
        </div>
        <div className="rounded-[18px] border border-line bg-surface px-3 py-4">
          <span className="text-[13px] font-semibold text-muted">Communities</span>
          <b className="mt-1 block text-[18px] font-extrabold">100</b>
        </div>
        <div className="rounded-[18px] border border-line bg-surface px-3 py-4">
          <span className="text-[13px] font-semibold text-muted">Badges</span>
          <b className="mt-1 block text-[18px] font-extrabold">4</b>
        </div>
      </div>

      <section className="rounded-[24px] border border-line bg-surface px-4 py-4">
        <h2 className="text-[13px] font-extrabold uppercase tracking-wide text-muted">BADGES</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            ['Early Bird', '#E09410'],
            ['Fan Council', '#3A7DF6'],
            ['Top Gifter', '#D93F44'],
            ['Masterclass Grad', '#1F8A5B'],
          ].map(([label, color]) => (
            <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1.5 text-[13px] font-bold">
              <Star size={14} fill={color} color={color} />
              {label}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-[24px] border border-line bg-surface px-4 py-4">
        <div className="flex items-center">
          <h2 className="flex-1 text-[13px] font-extrabold uppercase tracking-wide text-muted">TOP COMMUNITIES</h2>
          <Link href="/home" className="text-[14px] font-bold text-accent-deep">See all</Link>
        </div>
        <div className="mt-2 divide-y divide-line">
          {communities.map(community => (
            <Link key={community.slug} href={`/${community.slug}/hive`} className="flex min-h-[68px] items-center gap-3">
              <HexAvatar size={44} skin={community.skin} bg={community.bg} />
              <span className="min-w-0 flex-1">
                <b className="block text-[15px]">{community.name}</b>
                <span className="text-[13px] text-muted">{community.tier} · Level 4</span>
              </span>
              <ChevronRight size={18} className="text-muted" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

export default function ProfilePage() {
  return (
    <Suspense fallback={null}>
      <ProfileContent />
    </Suspense>
  )
}
