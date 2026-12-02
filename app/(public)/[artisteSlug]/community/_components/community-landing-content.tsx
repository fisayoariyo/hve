'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, Shield, Upload } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { MembershipSheet } from '@/components/hive/MembershipSheet'
import { communitiesApi, getApiErrorMessage, isApiError, membershipApi } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
import { themeToCssVars } from '@/lib/theme-vars'

export function CommunityLandingContent({ slug }: { slug: string }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { isAuthenticated } = useHiveAuth()

  const [shareMessage, setShareMessage] = useState('')
  const [agreedRules, setAgreedRules] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [joinError, setJoinError] = useState('')

  const publicQuery = useQuery({
    queryKey: ['public-community', slug],
    queryFn: () => communitiesApi.getCommunityBySlug(slug),
  })

  const joinMutation = useMutation({
    mutationFn: async () => {
      if (!publicQuery.data) throw new Error('Community not loaded.')
      const { community, rules, join_questions } = publicQuery.data
      if (rules.length > 0 && !agreedRules) {
        throw new Error('Please agree to the community rules to join.')
      }
      if (join_questions.some(q => !(answers[q] || '').trim())) {
        throw new Error('Please answer all join questions before joining.')
      }
      return membershipApi.joinCommunity(community.id, {
        ...(rules.length > 0 ? { agreed_rules: agreedRules } : {}),
        ...(join_questions.length > 0 ? { answers } : {}),
      })
    },
    onSuccess: async () => {
      if (publicQuery.data) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['public-community', slug] }),
          queryClient.invalidateQueries({ queryKey: ['membership', publicQuery.data.community.id] }),
          queryClient.invalidateQueries({ queryKey: ['my-communities'] }),
        ])
      }
      router.push(`/${slug}/hive`)
    },
    onError: error => {
      setJoinError(
        isApiError(error) && error.code === 'rules_required'
          ? 'Please tick the box agreeing to the community rules.'
          : isApiError(error) && error.code === 'answers_required'
            ? 'Please answer all join questions.'
            : getApiErrorMessage(error)
      )
    },
  })

  if (publicQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-[520px] px-4 py-16 text-center text-sm text-muted">
        Loading community…
      </div>
    )
  }

  if (publicQuery.isError || !publicQuery.data) {
    return (
      <div className="mx-auto w-full max-w-[520px] px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold">Community not found</h1>
        <p className="text-sm text-muted">
          {publicQuery.error ? getApiErrorMessage(publicQuery.error) : 'This community is private or does not exist.'}
        </p>
        <div className="flex justify-center gap-2">
          <Link href="/discover" className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-bold">
            Explore communities
          </Link>
          <HiveButton type="button" onClick={() => publicQuery.refetch()}>Retry</HiveButton>
        </div>
      </div>
    )
  }

  const { community, tiers, theme, rules, join_questions, viewer } = publicQuery.data
  const cssVars = themeToCssVars(theme)
  const orderedTiers = [...tiers].sort((a, b) => a.rank - b.rank)
  const communityUrl = typeof window === 'undefined' ? '' : window.location.href

  return (
    <div style={cssVars} className="mx-auto w-full max-w-[520px] px-4 pb-8 pt-4 md:pt-8">
      <div className="mb-5 flex items-center gap-3">
        <Link href="/discover" aria-label="Back to communities" className="grid size-10 place-items-center rounded-full border border-line bg-surface">
          <ArrowLeft size={19} />
        </Link>
        <span className="flex-1" />
        <button
          type="button"
          aria-label="Share community"
          className="grid size-10 place-items-center rounded-full border border-line bg-surface"
          onClick={async () => {
            try {
              if (navigator.share) await navigator.share({ title: `Join ${community.name}`, url: communityUrl })
              else {
                await navigator.clipboard.writeText(communityUrl)
                setShareMessage('Link copied')
              }
            } catch (error) {
              if (!(error instanceof DOMException && error.name === 'AbortError')) setShareMessage('Could not share this link.')
            }
          }}
        >
          <Upload size={18} />
        </button>
      </div>

      <div className="flex flex-col items-center gap-2.5 text-center">
        <div className="grid size-24 place-items-center rounded-full bg-soft font-display text-2xl font-extrabold text-accent-deep">
          {community.name.slice(0, 2).toUpperCase()}
        </div>
        <h1 className="text-[30px] font-extrabold leading-tight">
          Join <em className="font-serif font-medium text-accent-deep">{community.name}</em>
        </h1>
        {community.tagline && (
          <p className="max-w-[390px] text-[14px] leading-5 text-muted">{community.tagline}</p>
        )}
        {community.about && (
          <p className="max-w-[390px] text-[13px] leading-5 text-muted">{community.about}</p>
        )}
        <span className="text-[12px] text-muted">
          {community.member_count.toLocaleString()} {community.member_word} · /{slug}
          {community.city ? ` · ${community.city}` : ''}
        </span>
      </div>

      {shareMessage && <p role="status" className="mt-2 text-center text-xs text-muted">{shareMessage}</p>}

      {viewer?.is_member && (
        <div className="mt-4 rounded-[20px] border border-good/30 bg-good/10 p-4 text-center space-y-2">
          <p className="text-sm font-bold text-good">You are a member of {community.name}</p>
          <Link href={`/${slug}/hive`} className="inline-flex min-h-10 items-center justify-center rounded-full bg-ink px-5 text-sm font-bold text-white">
            Open community feed
          </Link>
        </div>
      )}

      {rules.length > 0 && (
        <section className="mt-5 rounded-[22px] border border-line bg-surface p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Shield size={16} className="text-accent-deep" /> Community rules
          </div>
          <ol className="list-decimal list-inside space-y-1 text-[13px] text-muted">
            {rules.map((rule, index) => (
              <li key={index}>{rule}</li>
            ))}
          </ol>
          {isAuthenticated && !viewer?.is_member && (
            <label className="mt-2 flex items-start gap-2 pt-2 border-t border-line text-[13px]">
              <input
                type="checkbox"
                checked={agreedRules}
                onChange={e => {
                  setAgreedRules(e.target.checked)
                  setJoinError('')
                }}
                className="mt-0.5 size-4 accent-[var(--accent)]"
              />
              <span>I have read and agree to these rules</span>
            </label>
          )}
        </section>
      )}

      {isAuthenticated && !viewer?.is_member && join_questions.length > 0 && (
        <section className="mt-3 rounded-[22px] border border-line bg-surface p-4 space-y-3">
          <p className="text-sm font-bold">Questions to join</p>
          {join_questions.map(question => (
            <label key={question} className="block text-xs font-semibold">
              {question}
              <input
                value={answers[question] ?? ''}
                onChange={e => {
                  setAnswers(prev => ({ ...prev, [question]: e.target.value }))
                  setJoinError('')
                }}
                placeholder="Your answer"
                className="mt-1 h-10 w-full rounded-xl border border-line bg-page px-3 text-sm font-normal"
              />
            </label>
          ))}
        </section>
      )}

      {joinError && (
        <p role="alert" className="mt-3 rounded-xl bg-destructive/10 p-3 text-xs font-semibold text-destructive">
          {joinError}
        </p>
      )}

      <div className="mt-5 space-y-3">
        {orderedTiers.map(tier => {
          const primaryPrice = tier.prices[0]
          if (tier.is_free) {
            return (
              <section key={tier.id} className="rounded-[22px] border border-line bg-surface p-4">
                <div className="flex items-center">
                  <b className="flex-1 text-[16px]">{tier.name}</b>
                  <b className="text-[15px]">Free</b>
                </div>
                {tier.perks.length > 0 && (
                  <ul className="mt-3 space-y-1.5 text-[13px]">
                    {tier.perks.map(perk => (
                      <li key={perk} className="flex items-start gap-2">
                        <Check size={16} className="mt-0.5 shrink-0 text-[#1F8A5B]" />
                        {perk}
                      </li>
                    ))}
                  </ul>
                )}
                {viewer?.is_member ? (
                  <Link
                    href={`/${slug}/hive`}
                    className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full border border-ink bg-surface text-[14px] font-bold shadow-[0_3px_0_var(--ink)]"
                  >
                    Enter {community.name}
                  </Link>
                ) : isAuthenticated ? (
                  <button
                    type="button"
                    disabled={joinMutation.isPending}
                    onClick={() => joinMutation.mutate()}
                    className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full border border-ink bg-surface text-[14px] font-bold shadow-[0_3px_0_var(--ink)] disabled:opacity-60"
                  >
                    {joinMutation.isPending ? 'Joining…' : 'Join free'}
                  </button>
                ) : (
                  <Link
                    href={`/login?next=${encodeURIComponent(`/${slug}/community`)}`}
                    className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full border border-ink bg-surface text-[14px] font-bold shadow-[0_3px_0_var(--ink)]"
                  >
                    Sign in to join free
                  </Link>
                )}
              </section>
            )
          }

          return (
            <section key={tier.id} className="rounded-[22px] border-2 border-[#367BF5] bg-surface p-3.5">
              {tier.trial_days > 0 && (
                <span className="inline-flex rounded-full bg-[#FFF2CB] px-3 py-1 text-[11px] font-bold tracking-wide text-[#6B4708]">
                  {tier.trial_days}-DAY FREE TRIAL
                </span>
              )}
              <div className="mt-2 flex items-center">
                <b className="flex-1 text-[16px]">{tier.name}</b>
                {primaryPrice && (
                  <b className="text-[18px]">
                    {primaryPrice.price.display}
                    <span className="text-[12px] font-normal text-muted">
                      /{primaryPrice.interval === 'month' ? 'mo' : primaryPrice.interval === 'year' ? 'yr' : 'once'}
                    </span>
                  </b>
                )}
              </div>
              {tier.perks.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-[13px]">
                  {tier.perks.map(perk => (
                    <li key={perk} className="flex items-start gap-2">
                      <Check size={16} className="mt-0.5 shrink-0 text-[#1F8A5B]" />
                      {perk}
                    </li>
                  ))}
                </ul>
              )}
              {tier.prices.length > 0 ? (
                <MembershipSheet
                  community={community}
                  tiers={orderedTiers}
                  initialTierId={tier.id}
                  viewer={viewer}
                  rules={rules}
                  joinQuestions={join_questions}
                  onSubscribed={() => router.push(`/${slug}/hive`)}
                  trigger={
                    <button
                      type="button"
                      className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full bg-accent text-[14px] font-bold text-white shadow-[0_3px_0_var(--accent-deep)]"
                    >
                      {tier.trial_days > 0 ? `Join · ${tier.trial_days} days free` : `Join ${tier.name}`}
                    </button>
                  }
                />
              ) : (
                <p className="mt-3 text-xs text-muted">Pricing is being set up by the creator.</p>
              )}
            </section>
          )
        })}
        <p className="flex items-center justify-center gap-2 text-[12px] text-muted">
          <span aria-hidden="true">🔒</span>Card, transfer or USSD via Paystack. Cancel anytime.
        </p>
      </div>
    </div>
  )
}
