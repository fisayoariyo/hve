'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Hexagon, Users, Music, ArrowRight, ArrowLeft, Check } from 'lucide-react'
import { HiveChip } from '@/components/hive/HiveChip'
import {
  communitiesApi,
  creatorApi,
  getApiErrorMessage,
  isApiError,
  studioApi,
  type CreateCommunityRequest,
} from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'

const STEPS = ['Profile Setup', 'Community', 'First Release', 'Publish']

const CATEGORIES: { value: CreateCommunityRequest['category']; label: string }[] = [
  { value: 'music', label: 'Music' },
  { value: 'comedy', label: 'Comedy' },
  { value: 'coaching', label: 'Coaching' },
  { value: 'education', label: 'Education' },
  { value: 'fitness', label: 'Fitness' },
  { value: 'art', label: 'Art' },
  { value: 'film', label: 'Film' },
  { value: 'tech', label: 'Tech' },
]

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
}

export default function ArtisteOnboarding() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading, refreshCreator, setActiveCreatorCommunityId } = useHiveAuth()

  const [step, setStep] = useState(0)
  const [legalNameDraft, setLegalNameDraft] = useState<string | null>(null)
  const legalName = legalNameDraft ?? user?.display_name ?? ''
  const [communityName, setCommunityName] = useState('')
  const [slugInput, setSlugInput] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const slug = slugTouched ? slugInput : slugify(communityName)
  const [slugCheckResult, setSlugCheckResult] = useState<{ slug: string; status: 'available' | 'taken' } | null>(null)
  const [category, setCategory] = useState<CreateCommunityRequest['category']>('music')
  const [city, setCity] = useState('')
  const [about, setAbout] = useState('')
  const [tagline, setTagline] = useState('')
  const [rulesText, setRulesText] = useState('1. Be kind and constructive.\n2. Keep members-only drops inside the Hive.')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const normalizedSlug = slug.trim().toLowerCase()
  const slugStatus: 'idle' | 'checking' | 'available' | 'taken' | 'invalid' = !normalizedSlug
    ? 'idle'
    : !/^[a-z0-9-]{3,40}$/.test(normalizedSlug)
      ? 'invalid'
      : slugCheckResult?.slug === normalizedSlug
        ? slugCheckResult.status
        : isAuthenticated
          ? 'checking'
          : 'idle'

  useEffect(() => {
    if (!isAuthenticated || !normalizedSlug || !/^[a-z0-9-]{3,40}$/.test(normalizedSlug)) return
    let active = true
    const timer = window.setTimeout(() => {
      communitiesApi
        .checkSlug(normalizedSlug)
        .then(res => {
          if (active) {
            setSlugCheckResult({
              slug: normalizedSlug,
              status: res.available ? 'available' : 'taken',
            })
          }
        })
        .catch(() => {
          // Leave check status subtle on temporary error
        })
    }, 350)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [normalizedSlug, isAuthenticated])

  const handleNext = () => {
    setError('')
    if (step === 0) {
      if (communityName.trim().length < 2) {
        setError('Enter a community name (at least 2 characters).')
        return
      }
      if (!/^[a-z0-9-]{3,40}$/.test(slug.trim())) {
        setError('Address must be 3–40 lowercase letters, numbers, or hyphens.')
        return
      }
      if (slugStatus === 'taken') {
        setError('That community address is already taken.')
        return
      }
    }
    setStep(s => s + 1)
  }

  const handlePublish = async () => {
    if (!isAuthenticated) {
      router.push('/login?next=' + encodeURIComponent('/onboarding/artiste'))
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await creatorApi.onboardCreator({
        legal_name: legalName.trim() || undefined,
      })

      const created = await communitiesApi.createCommunity({
        name: communityName.trim(),
        slug: slug.trim().toLowerCase(),
        category,
        tagline: tagline.trim() || undefined,
        about: about.trim() || undefined,
        city: city.trim() || undefined,
        visibility: 'public',
      })

      const parsedRules = rulesText
        .split('\n')
        .map(line => line.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean)
        .slice(0, 15)

      if (parsedRules.length > 0) {
        await studioApi.updateCommunitySettings(created.id, {
          rules: parsedRules,
          require_rules: true,
        })
      }

      setActiveCreatorCommunityId(created.id)
      await refreshCreator()
      router.push('/dashboard')
    } catch (err) {
      if (isApiError(err) && Object.keys(err.fieldErrors).length > 0) {
        setError(Object.values(err.fieldErrors)[0])
      } else {
        setError(getApiErrorMessage(err, 'Could not create your community.'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (!isLoading && !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <div className="w-full max-w-md rounded-xl border border-border/50 bg-card p-6 text-center space-y-4">
          <Hexagon className="w-10 h-10 text-primary fill-primary/20 mx-auto" />
          <h1 className="font-display text-2xl font-bold">Sign in to launch your Hive</h1>
          <p className="text-sm text-muted-foreground">Create an account or log in first to set up your creator profile and community.</p>
          <div className="flex gap-2 justify-center">
            <Button asChild><Link href="/register?role=artiste">Sign up</Link></Button>
            <Button asChild variant="outline"><Link href="/login">Log in</Link></Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Hexagon className="w-10 h-10 text-primary fill-primary/20 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold">Set up your Hive</h1>
          <p className="text-sm text-muted-foreground">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
        </div>

        <div className="flex gap-2 mb-8">
          {STEPS.map((_: string, i: number) => (
            <div key={i} className={`flex-1 h-1.5 rounded-full ${i <= step ? 'bg-primary' : 'bg-muted'}`} />
          ))}
        </div>

        <div className="bg-card rounded-xl border border-border/50 p-6">
          {error && (
            <p role="alert" className="mb-4 rounded-lg border border-red/40 bg-red/10 p-3 text-sm text-red">
              {error}
            </p>
          )}

          {step === 0 && (
            <div className="space-y-4">
              <div>
                <Label>Community Name</Label>
                <Input
                  value={communityName}
                  onChange={e => setCommunityName(e.target.value)}
                  placeholder="e.g. Halo House"
                  maxLength={60}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>Community Link Slug</Label>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-xs text-muted-foreground shrink-0">hive /</span>
                  <Input
                    value={slug}
                    onChange={e => {
                      setSlugTouched(true)
                      setSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
                    }}
                    placeholder="halo-house"
                    maxLength={40}
                  />
                </div>
                {slugStatus === 'checking' && <p className="mt-1 text-xs text-muted-foreground">Checking availability…</p>}
                {slugStatus === 'available' && <p className="mt-1 text-xs text-good">Address is available</p>}
                {slugStatus === 'taken' && <p className="mt-1 text-xs text-red">That address is already taken</p>}
                {slugStatus === 'invalid' && <p className="mt-1 text-xs text-red">Use 3–40 lowercase letters, numbers, or hyphens.</p>}
              </div>
              <div>
                <Label>Category</Label>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {CATEGORIES.map(cat => (
                    <HiveChip key={cat.value} active={category === cat.value} onClick={() => setCategory(cat.value)}>
                      {cat.label}
                    </HiveChip>
                  ))}
                </div>
              </div>
              <div>
                <Label>About</Label>
                <Textarea
                  value={about}
                  onChange={e => setAbout(e.target.value)}
                  placeholder="Tell fans about yourself and your community..."
                  maxLength={5000}
                  className="mt-1.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Legal Name (for payouts)</Label>
                  <Input
                    value={legalName}
                    onChange={e => setLegalNameDraft(e.target.value)}
                    placeholder="Full legal name"
                    maxLength={120}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>City</Label>
                  <Input
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="Lagos"
                    maxLength={60}
                    className="mt-1.5"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <Users className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-lg">Create Your Community</h3>
                <p className="text-sm text-muted-foreground mt-2">Your Hive starts with a free &ldquo;Fan Club&rdquo; tier and default spaces ready for posts, polls, and updates.</p>
              </div>
              <div>
                <Label>Tagline / Welcome Note</Label>
                <Textarea
                  value={tagline}
                  onChange={e => setTagline(e.target.value)}
                  placeholder="Welcome to my Hive! Excited to have you here..."
                  maxLength={120}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>Community Rules (one per line)</Label>
                <Textarea
                  value={rulesText}
                  onChange={e => setRulesText(e.target.value)}
                  placeholder={'1. Be respectful\n2. No spam...'}
                  rows={4}
                  className="mt-1.5"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <Music className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-lg">Drop Your First Release</h3>
                <p className="text-sm text-muted-foreground mt-2">Direct audio uploads will be added once media endpoints are enabled. You can post updates and polls right away from your Studio.</p>
              </div>
              <p className="text-xs text-muted-foreground text-center">Click Next to review and publish your community.</p>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-8 space-y-2">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-display text-xl font-bold">Ready to launch {communityName || 'your Hive'}!</h3>
              <p className="text-sm text-muted-foreground">
                Join address: <span className="font-mono font-semibold">/{slug || 'your-hive'}/community</span>
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-between mt-6">
          {step > 0 ? (
            <Button variant="outline" disabled={submitting} onClick={() => setStep(step - 1)}>
              <ArrowLeft size={14} className="mr-1" /> Back
            </Button>
          ) : (
            <div />
          )}
          {step < 3 ? (
            <Button onClick={handleNext}>
              Next <ArrowRight size={14} className="ml-1" />
            </Button>
          ) : (
            <Button disabled={submitting} onClick={() => void handlePublish()}>
              {submitting ? 'Publishing…' : 'Launch Community'} <ArrowRight size={14} className="ml-1" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
