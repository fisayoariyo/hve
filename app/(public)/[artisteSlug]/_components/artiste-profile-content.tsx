'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Check, Crown, MapPin, Shield, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { communitiesApi, getApiErrorMessage } from '@/lib/api'
import { themeToCssVars } from '@/lib/theme-vars'

export function ArtisteProfileContent({ slug }: { slug: string }) {
  const communityQuery = useQuery({
    queryKey: ['public-community', slug],
    queryFn: () => communitiesApi.getCommunityBySlug(slug),
  })

  if (communityQuery.isLoading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center text-sm text-muted-foreground">
        Loading community profile…
      </div>
    )
  }

  if (communityQuery.isError || !communityQuery.data) {
    return (
      <div className="mx-auto max-w-[560px] px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Community not found</h1>
        <p className="text-sm text-muted-foreground">
          {communityQuery.error ? getApiErrorMessage(communityQuery.error) : 'This community may be private or no longer available.'}
        </p>
        <div className="flex justify-center gap-2">
          <Button asChild variant="outline"><Link href="/discover">Explore communities</Link></Button>
          <Button type="button" onClick={() => communityQuery.refetch()}>Try again</Button>
        </div>
      </div>
    )
  }

  const { community, tiers, rules, theme, viewer } = communityQuery.data
  const cssVars = themeToCssVars(theme)
  const orderedTiers = [...tiers].sort((a, b) => a.rank - b.rank)

  return (
    <div style={cssVars}>
      <div className="relative h-56 sm:h-72 bg-gradient-to-br from-[#394150] via-[var(--accent-deep)] to-[var(--accent)]">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>
      <div className="max-w-[1200px] mx-auto px-4 -mt-16 relative">
        <div className="flex flex-col sm:flex-row items-start gap-6 mb-8">
          <div className="grid w-28 h-28 rounded-full place-items-center border-4 border-background bg-soft font-display text-3xl font-extrabold text-accent-deep">
            {community.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold">{community.name}</h1>
              <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold capitalize text-accent-deep">
                {community.category}
              </span>
            </div>
            {community.tagline && <p className="text-primary text-sm mt-1">{community.tagline}</p>}
            {community.about && <p className="text-sm text-muted-foreground mt-2 max-w-lg">{community.about}</p>}
            <div className="flex flex-wrap items-center gap-6 mt-4 text-sm">
              <span className="flex items-center gap-1">
                <Users size={14} className="text-muted-foreground" /> {community.member_count.toLocaleString()} {community.member_word}
              </span>
              {community.city && (
                <span className="flex items-center gap-1">
                  <MapPin size={14} className="text-muted-foreground" /> {community.city}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild>
              <Link href={viewer?.is_member ? `/${slug}/hive` : `/${slug}/community`}>
                {viewer?.is_member ? 'Open community' : 'Join community'}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/${slug}/community`}>
                <Crown size={14} className="mr-2" /> View membership
              </Link>
            </Button>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="font-display text-xl font-bold mb-4">Membership Tiers</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {orderedTiers.map(tier => (
              <div key={tier.id} className="bg-card rounded-xl border border-border/50 p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-lg">{tier.name}</h3>
                  <span className="text-sm font-bold">
                    {tier.is_free ? 'Free' : tier.prices[0] ? `${tier.prices[0].price.display}/${tier.prices[0].interval === 'month' ? 'mo' : tier.prices[0].interval}` : 'Paid tier'}
                  </span>
                </div>
                {tier.perks.length > 0 && (
                  <ul className="space-y-1.5 text-sm text-muted-foreground">
                    {tier.perks.map(perk => (
                      <li key={perk} className="flex items-start gap-2">
                        <Check size={15} className="mt-0.5 shrink-0 text-accent" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {rules.length > 0 && (
          <div className="mb-8 bg-card rounded-xl border border-border/50 p-6 space-y-3">
            <div className="flex items-center gap-2 font-display text-lg font-bold">
              <Shield size={18} className="text-primary" /> Community Rules
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-sm text-muted-foreground">
              {rules.map((rule, index) => (
                <li key={index}>{rule}</li>
              ))}
            </ol>
          </div>
        )}

        <div className="bg-card rounded-xl border border-border/50 p-8 text-center mb-12">
          <Crown className="w-10 h-10 text-primary mx-auto mb-3" />
          <h3 className="font-display text-xl font-bold">Join {community.name}</h3>
          <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
            {community.tagline || 'Connect with fellow members, join discussions, and unlock exclusive content.'}
          </p>
          <Button asChild className="mt-4">
            <Link href={viewer?.is_member ? `/${slug}/hive` : `/${slug}/community`}>
              {viewer?.is_member ? 'Open Community' : 'View Community'}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
