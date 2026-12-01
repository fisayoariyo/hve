'use client'
import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { usePrototype } from '@/lib/prototype-state'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'

import { Users, Settings, Shield, PlusCircle } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const SPACES = [
  { name: 'Announcements', members: 1284, posts: 45 },
  { name: 'Wins', members: 1284, posts: 234 },
  { name: 'Studio Q&A', members: 872, posts: 89 },
  { name: 'Beat Feedback', members: 1284, posts: 156 },
  { name: 'Masterclass', members: 411, posts: 67 },
  { name: 'Events', members: 1284, posts: 24 },
  { name: 'Inner Circle Lounge', members: 411, posts: 67 },
]
const COMMUNITY_TABS = ['spaces', 'posts', 'polls', 'moderation', 'rules']

type DemoPoll = { id: string; question: string; options: { label: string; votes: number }[]; status: 'live' | 'ended'; audience: string; ends: string; announced: boolean }
const INITIAL_POLLS: DemoPoll[] = [
  { id: 'poll-1', question: 'Next sample to flip?', options: [{ label: 'Fela horns', votes: 48 }, { label: 'Highlife guitar', votes: 33 }, { label: 'Talking drum', votes: 19 }], status: 'live', audience: 'Everyone', ends: '2h left', announced: false },
  { id: 'poll-2', question: 'What should I teach next?', options: [{ label: 'Mixing vocals', votes: 68 }, { label: 'Build a drum kit', votes: 42 }], status: 'ended', audience: 'Inner Circle', ends: 'Ended', announced: true },
]

function CommunityManagerContent() {
  const { state, showToast, openModal } = usePrototype()
  const router = useRouter()
  const searchParams = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const [spaces, setSpaces] = useState(SPACES)
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [postDraft, setPostDraft] = useState('')
  const [posts, setPosts] = useState<{ id: string; text: string }[]>([])
  const [rules, setRules] = useState(['Be kind. Critique the work, not the person.', 'No selling or promo without asking first.', 'Members-only drops stay in the community.', 'Credit other people’s work and samples.'])
  const [editingRules, setEditingRules] = useState(false)
  const [activeTab, setActiveTab] = useState(requestedTab && COMMUNITY_TABS.includes(requestedTab) ? requestedTab : 'spaces')
  const [loadError, setLoadError] = useState(false)
  const [polls, setPolls] = useState<DemoPoll[]>(INITIAL_POLLS)
  const [creatingPoll, setCreatingPoll] = useState(false)
  const [pollQuestion, setPollQuestion] = useState('')
  const [pollOptions, setPollOptions] = useState(['', ''])
  const [pollAudience, setPollAudience] = useState('Everyone')
  const persistPolls = (next: DemoPoll[]) => {
    try {
      localStorage.setItem('nectrr-hive.creator-polls.v1', JSON.stringify(next))
      return true
    } catch {
      showToast('Poll changes could not be saved.')
      return false
    }
  }
  useEffect(() => {
    try {
      const storedSpaces = JSON.parse(localStorage.getItem('nectrr-hive.creator-spaces.v1') || 'null')
      const storedRules = JSON.parse(localStorage.getItem('nectrr-hive.creator-rules.v1') || 'null')
      if (Array.isArray(storedSpaces)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSpaces(storedSpaces)
      }
      if (Array.isArray(storedRules)) setRules(storedRules)
      const storedPosts = JSON.parse(localStorage.getItem('nectrr-hive.creator-posts.v1') || 'null')
      if (Array.isArray(storedPosts)) setPosts(storedPosts)
      const storedPolls = JSON.parse(localStorage.getItem('nectrr-hive.creator-polls.v1') || 'null')
      if (Array.isArray(storedPolls)) setPolls(storedPolls)
    } catch {
      setLoadError(true)
    }
  }, [])
  useEffect(() => {
    if (requestedTab && COMMUNITY_TABS.includes(requestedTab)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab(requestedTab)
    }
  }, [requestedTab])
  const changeTab = (tab: string) => {
    setActiveTab(tab)
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', tab)
    const query = params.toString()
    router.replace(`/dashboard/community${query ? `?${query}` : ''}`, { scroll: false })
  }
  const saveSpace = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.x.offline) return showToast('No internet connection. Space was not saved.')
    if (!name.trim()) return showToast('Name your space first.')
    const next = [...spaces, { name: name.trim(), members: 0, posts: 0 }]
    setSpaces(next); localStorage.setItem('nectrr-hive.creator-spaces.v1', JSON.stringify(next)); setName(''); setCreating(false); showToast('Space created.')
  }
  const savePoll = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Poll was not posted.')
    const options = pollOptions.map(label => label.trim()).filter(Boolean)
    if (!pollQuestion.trim() || options.length < 2) return showToast('Add a question and at least two options.')
    const next = [{ id: `poll-${Date.now()}`, question: pollQuestion.trim(), options: options.map(label => ({ label, votes: 0 })), status: 'live' as const, audience: pollAudience, ends: '7 days left', announced: false }, ...polls]
    if (!persistPolls(next)) return
    setPolls(next); setPollQuestion(''); setPollOptions(['', '']); setCreatingPoll(false); showToast('Poll posted.')
  }
  const updatePoll = (id: string, patch: Partial<DemoPoll>) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Poll was not updated.')
    const next = polls.map(poll => poll.id === id ? { ...poll, ...patch } : poll)
    if (persistPolls(next)) setPolls(next)
  }
  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl font-bold">Community Manager</h1><p className="text-sm text-muted">Manage your community spaces</p></div>
        <HiveButton onClick={() => state.x.guest ? openModal('account') : setCreating(true)}><PlusCircle size={16} className="mr-2" /> New Space</HiveButton>
      </div>
      {loadError && <p role="alert" className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">Some saved community data could not be loaded.</p>}
      {creating && <form onSubmit={saveSpace} className="mb-4 flex flex-wrap gap-2"><input aria-label="Space name" autoFocus placeholder="Space name" required value={name} onChange={e => setName(e.target.value)} className="rounded-lg border border-line bg-page p-2 text-sm" /><HiveButton type="submit">Create Space</HiveButton><HiveButton type="button" variant="ghost" onClick={() => setCreating(false)}>Cancel</HiveButton></form>}
      <Tabs value={activeTab} onValueChange={changeTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="spaces">Spaces</TabsTrigger>
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="polls">Polls</TabsTrigger>
          <TabsTrigger value="moderation">Moderation</TabsTrigger>
          <TabsTrigger value="rules">Rules</TabsTrigger>
        </TabsList>
        <TabsContent value="posts" className="space-y-3">
          <form onSubmit={event => {
            event.preventDefault()
            if (state.x.guest) return openModal('account')
            if (state.x.offline) return showToast('No internet connection. Post was not saved.')
            if (!postDraft.trim()) return showToast('Write a post first.')
            const next = [{ id: `demo-${Date.now()}`, text: postDraft.trim() }, ...posts]
            setPosts(next); localStorage.setItem('nectrr-hive.creator-posts.v1', JSON.stringify(next)); setPostDraft(''); showToast('Post published to your demo community.')
          }} className="space-y-2 rounded-2xl border border-line bg-surface p-4"><label htmlFor="creator-post" className="text-sm font-semibold">Write a post</label><textarea id="creator-post" value={postDraft} onChange={event => setPostDraft(event.target.value)} rows={4} className="w-full rounded-xl border border-line bg-page p-3 text-sm" placeholder="What would you like to share?" /><HiveButton type="submit">Publish Post</HiveButton></form>
          {state.x.empty || posts.length === 0 ? <p className="text-sm text-muted">No posts yet.</p> : posts.map(post => <HiveCard key={post.id} className="p-4"><p className="whitespace-pre-wrap text-sm">{post.text}</p></HiveCard>)}
        </TabsContent>
        <TabsContent value="spaces">
          <div className="grid sm:grid-cols-2 gap-4">
            {(state.x.empty ? [] : spaces).map((s) => (
              <HiveCard key={s.name} className="p-4 flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" />
                <div className="flex-1"><h3 className="font-semibold text-sm">{s.name}</h3><p className="text-xs text-muted">{s.members} members · {s.posts} posts</p></div>
                <HiveButton variant="icon" className="h-8 w-8" aria-label={`Settings for ${s.name}`} onClick={() => showToast(`${s.name}: ${s.members} members, ${s.posts} posts`)}><Settings size={14} /></HiveButton>
              </HiveCard>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="polls" className="space-y-3">
          <div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold">Polls</h2><p className="text-xs text-muted">Ask your community what to make next.</p></div><HiveButton onClick={() => state.x.guest ? openModal('account') : setCreatingPoll(true)}><PlusCircle size={15} className="mr-1" />New</HiveButton></div>
          {creatingPoll && <form onSubmit={savePoll} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
            <label className="block text-sm font-semibold">Question<input value={pollQuestion} onChange={event => setPollQuestion(event.target.value)} placeholder="What should I make next?" className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
            {pollOptions.map((option, index) => <label key={index} className="block text-sm">Option {index + 1}<input value={option} onChange={event => setPollOptions(current => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} placeholder={`Option ${index + 1}`} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>)}
            <label className="block text-sm">Who can vote<select value={pollAudience} onChange={event => setPollAudience(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option>Everyone</option><option>Inner Circle</option></select></label>
            <div className="flex gap-2"><HiveButton type="submit">Post poll</HiveButton><HiveButton type="button" variant="ghost" onClick={() => setCreatingPoll(false)}>Cancel</HiveButton></div>
          </form>}
          {(['live', 'ended'] as const).map(status => {
            const group = state.x.empty ? [] : polls.filter(poll => poll.status === status)
            return group.length > 0 && <section key={status} className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-muted">{status === 'live' ? 'Running' : 'Ended'}</h3>
              {group.map(poll => {
                const totalVotes = poll.options.reduce((total, option) => total + option.votes, 0)
                const leading = poll.options.reduce((bestIndex, option, index, list) => option.votes > list[bestIndex].votes ? index : bestIndex, 0)
                return <HiveCard key={poll.id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3"><b className="flex-1">{poll.question}</b><span className="text-xs text-muted">{status === 'live' ? poll.ends : 'Ended'}</span></div>
                  {poll.options.map((option, index) => {
                    const percent = totalVotes ? Math.round(option.votes / totalVotes * 100) : 0
                    return <div key={option.label}><div className="flex justify-between gap-2 text-sm"><span>{option.label}{index === leading && totalVotes ? ' · leading' : ''}</span><b>{percent}% · {option.votes}</b></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-line"><div className={`h-full rounded-full ${index === leading ? 'bg-accent' : 'bg-primary/40'}`} style={{ width: `${percent}%` }} /></div></div>
                  })}
                  <p className="text-xs text-muted">{totalVotes.toLocaleString()} votes · {poll.audience} · Halo House feed</p>
                  <div className="flex gap-2">{status === 'live' && <HiveButton variant="ghost" className="flex-1" onClick={() => updatePoll(poll.id, { status: 'ended', ends: 'Ended' })}>End now</HiveButton>}{poll.announced ? <span className="flex flex-1 items-center justify-center rounded-full bg-good/10 text-xs font-bold text-good">Winner announced</span> : <HiveButton className="flex-1" onClick={() => updatePoll(poll.id, { announced: true })}>Announce winner</HiveButton>}</div>
                </HiveCard>
              })}
            </section>
          })}
          {(state.x.empty || polls.length === 0) && <p className="text-sm text-muted">No polls yet. Start one to hear from your members.</p>}
        </TabsContent>
        <TabsContent value="moderation">
          <HiveCard className="p-6 text-center"><Shield className="w-10 h-10 text-primary mx-auto mb-3" /><h3 className="font-semibold">No pending moderation items</h3><p className="text-sm text-muted mt-1">All community content has been reviewed.</p></HiveCard>
        </TabsContent>
        <TabsContent value="rules">
          <HiveCard className="p-6 space-y-3">
            {rules.map((r: string, i: number) => (
              <div key={i} className="flex items-center gap-2 text-sm"><span className="text-primary font-bold">{i + 1}.</span>{r}</div>
            ))}
            {editingRules && <textarea aria-label="Community rules" rows={6} className="w-full rounded-lg border border-line bg-page p-2 text-sm" value={rules.join('\n')} onChange={e => setRules(e.target.value.split('\n'))} />}
            <HiveButton variant="ghost" className="mt-4" onClick={() => {
              if (state.x.guest) return openModal('account')
              if (state.x.offline) return showToast('No internet connection. Rules were not saved.')
              if (editingRules) { localStorage.setItem('nectrr-hive.creator-rules.v1', JSON.stringify(rules.filter(Boolean))); showToast('Rules saved.') }
              setEditingRules(!editingRules)
            }}>{editingRules ? 'Save Rules' : 'Edit Rules'}</HiveButton>
          </HiveCard>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default function CommunityManagerPage() {
  return <Suspense fallback={<div className="py-6 text-sm text-muted">Loading community…</div>}><CommunityManagerContent /></Suspense>
}
