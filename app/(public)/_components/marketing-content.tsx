import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Crown, Disc3, Music, Radio, Users, Wallet } from 'lucide-react'
import { ARTISTES, MEMBERSHIP_TIERS, formatNumber } from '@/lib/mock-data'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HiveWordmark } from '@/components/hive/AppBar'

const features = [
  { icon: Music, title: 'Exclusive music', text: 'Share unreleased tracks, EPs, and albums with your most dedicated fans.' },
  { icon: Users, title: 'Fan communities', text: 'Build spaces for announcements, discussions, feedback, and listening rooms.' },
  { icon: Radio, title: 'Live sessions', text: 'Host listening parties and live sessions with chat and reactions.' },
  { icon: Wallet, title: 'Earn revenue', text: 'Sell music, merchandise, tickets, and memberships.' },
  { icon: Crown, title: 'Membership tiers', text: 'Offer a free Fan Club and an Inner Circle with exclusive benefits.' },
  { icon: Disc3, title: 'Smart releases', text: 'Schedule releases, set access levels, and track performance.' },
]
const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })

export function MarketingContent() {
  return (
    <div className="bg-page text-ink">
      <section className="mx-auto grid min-h-[min(650px,85dvh)] max-w-[1200px] place-items-center gap-7 px-5 py-14 text-center sm:px-8 md:py-20">
        <div className="space-y-6">
          <HiveWordmark />
          <h1 className="mx-auto max-w-4xl font-display text-[clamp(2.6rem,7vw,4.4rem)] font-bold leading-[1.08] tracking-tight">
            Your music brings them in.<br className="hidden sm:block" /> Your <em className="text-accent-deep">Hive</em> brings them closer.
          </h1>
          <p className="mx-auto max-w-xl text-base text-muted sm:text-lg">Build your fan community, share exclusive music, host live sessions, and earn in one place.</p>
          <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
            <HiveButton asChild><Link href="/register?role=artiste">Start as Artiste <ArrowRight size={16} /></Link></HiveButton>
            <HiveButton asChild variant="ghost"><Link href="/register?role=fan">Join as Fan</Link></HiveButton>
          </div>
          <Link href="/welcome" className="inline-flex min-h-11 items-center text-sm font-bold text-accent-deep hover:underline">Explore communities</Link>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 md:py-16">
          <h2 className="mb-7 text-center font-display text-3xl font-bold">Everything you need to build your Hive</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => <HiveCard key={title} className="space-y-2"><Icon size={22} className="text-accent-deep" aria-hidden="true" /><h3 className="font-bold">{title}</h3><p className="text-sm text-muted">{text}</p></HiveCard>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] space-y-6 px-5 py-12 sm:px-8 md:py-16">
        <h2 className="text-center font-display text-3xl font-bold">Featured artistes</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {ARTISTES.slice(0, 3).map(artiste => (
            <Link href={'/' + artiste.slug} key={artiste.id} className="group block rounded-card focus-visible:ring-2 focus-visible:ring-accent">
              <div className="relative flex aspect-[4/3] items-end overflow-hidden rounded-card bg-media-dark p-4 text-on-color sm:aspect-[3/4]">
                <Image src={artiste.coverImage} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover transition-transform group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-media-dark via-media-dark/30 to-transparent" />
                <div className="relative"><p className="text-xs">{artiste.genre}</p><h3 className="font-display text-xl font-bold">{artiste.name}</h3><p className="text-xs">{formatNumber(artiste.followers)} followers</p></div>
              </div>
            </Link>
          ))}
        </div>
        <div className="text-center"><HiveButton asChild variant="ghost"><Link href="/discover">Discover all artistes</Link></HiveButton></div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-[1000px] space-y-6 px-5 py-12 sm:px-8">
          <h2 className="text-center font-display text-3xl font-bold">Membership tiers</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {MEMBERSHIP_TIERS.map(tier => <HiveCard key={tier.id} variant={tier.id === 'inner' ? 'pop' : undefined} className="space-y-2">
              <h3 className="font-bold">{tier.name}</h3><p className="text-xl font-bold">{tier.price ? currency.format(tier.price) : 'Free'} <span className="text-xs font-normal text-muted">{tier.price ? tier.period : ''}</span></p>
              <ul className="list-inside list-disc space-y-1 text-sm text-muted">{tier.benefits.map(benefit => <li key={benefit}>{benefit}</li>)}</ul>
            </HiveCard>)}
          </div>
        </div>
      </section>
      <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-8">
        <HiveWordmark /><Link href="/welcome" className="text-sm font-bold text-accent-deep">Explore communities</Link>
      </footer>
    </div>
  )
}
