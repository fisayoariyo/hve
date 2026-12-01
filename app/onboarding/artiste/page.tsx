'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Hexagon, User, Users, Music, ArrowRight, ArrowLeft, Check } from 'lucide-react'
import { HiveChip } from '@/components/hive/HiveChip'
import { GENRES } from '@/lib/mock-data'

const STEPS = ['Profile Setup', 'Community', 'First Release', 'Publish']

export default function ArtisteOnboarding() {
  const [step, setStep] = useState(0)
  const [genre, setGenre] = useState('')
  const router = useRouter()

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
          {step === 0 && (
            <div className="space-y-4">
              <div><Label>Bio</Label><Textarea placeholder="Tell fans about yourself and your music..." className="mt-1.5" /></div>
              <div><Label>Genre</Label>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {GENRES.slice(0, 8).map((g: string) => (
                    <HiveChip key={g} active={genre === g} onClick={() => setGenre(g)}>{g}</HiveChip>
                  ))}
                </div>
              </div>
              <div><Label>Profile Image URL</Label><Input placeholder="https://assets.claude.com/593bab26196f2767d726c87ba5c3a5b5b7f0fb66.jpg?w=1920&q=75&fm=webp&fit=max..." className="mt-1.5" /></div>
              <div><Label>Cover Image URL</Label><Input placeholder="https://..." className="mt-1.5" /></div>
            </div>
          )}
          {step === 1 && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <Users className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-lg">Create Your Community</h3>
                <p className="text-sm text-muted-foreground mt-2">Your Hive comes with built-in community spaces: Announcements, Fan Discussions, Listening Room, and an Inner Circle for your most dedicated fans.</p>
              </div>
              <div><Label>Welcome Message</Label><Textarea placeholder="Welcome to my Hive! Excited to have you here..." className="mt-1.5" /></div>
              <div><Label>Community Rules</Label><Textarea placeholder="1. Be respectful\n2. No spam..." className="mt-1.5" /></div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <Music className="w-12 h-12 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-lg">Drop Your First Release</h3>
                <p className="text-sm text-muted-foreground mt-2">Upload your first track to get your community buzzing. You can always add more later.</p>
              </div>
              <div><Label>Track Title</Label><Input placeholder="Track name" className="mt-1.5" /></div>
              <div><Label>Description</Label><Textarea placeholder="About this track..." className="mt-1.5" /></div>
              <div><Label>Audio File</Label><Input type="file" accept="audio/*" className="mt-1.5" /></div>
              <p className="text-xs text-muted-foreground">You can skip this step and upload later from your dashboard.</p>
            </div>
          )}
          {step === 3 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-display text-xl font-bold">Your Hive is Ready!</h3>
              <p className="text-sm text-muted-foreground mt-2">You’ve reached the end of the setup preview. Head to the dashboard to explore creator tools.</p>
            </div>
          )}
        </div>

        <div className="flex justify-between mt-6">
          {step > 0 ? <Button variant="outline" onClick={() => setStep(step - 1)}><ArrowLeft size={14} className="mr-1" /> Back</Button> : <div />}
          {step < 3 ? (
            <Button onClick={() => setStep(step + 1)}>Next <ArrowRight size={14} className="ml-1" /></Button>
          ) : (
            <Button onClick={() => router.push('/dashboard')}>Go to Dashboard <ArrowRight size={14} className="ml-1" /></Button>
          )}
        </div>
      </div>
    </div>
  )
}
