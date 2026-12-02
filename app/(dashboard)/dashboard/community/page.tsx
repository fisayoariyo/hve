'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Pin, PlusCircle, Settings, Shield, Trash2, Users } from 'lucide-react'
import { usePrototype } from '@/lib/prototype-state'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useHiveAuth } from '@/lib/hive-auth'
import {
  contentApi,
  getApiErrorMessage,
  moderationApi,
  studioApi,
  type PollRequest,
  type Space,
  type SpaceRequest,
} from '@/lib/api'

const COMMUNITY_TABS = ['spaces', 'posts', 'polls', 'moderation', 'rules']

function CommunityManagerContent() {
  const { showToast } = usePrototype()
  const { activeCreatorCommunity, isAuthenticated } = useHiveAuth()
  const cid = activeCreatorCommunity?.id ?? ''
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const requestedTab = searchParams.get('tab')

  const [tabOverride, setTabOverride] = useState<string | null>(null)
  const activeTab =
    requestedTab && COMMUNITY_TABS.includes(requestedTab)
      ? requestedTab
      : tabOverride ?? 'spaces'

  // Space create/edit state
  const [creatingSpace, setCreatingSpace] = useState(false)
  const [editingSpace, setEditingSpace] = useState<Space | null>(null)
  const [spaceForm, setSpaceForm] = useState<SpaceRequest>({
    name: '',
    description: '',
    type: 'feed',
    min_tier_rank: 0,
    post_policy: 'members',
    hidden: false,
  })
  const [savingSpace, setSavingSpace] = useState(false)

  // Posts state
  const [selectedSpaceId, setSelectedSpaceId] = useState('')
  const [postDraft, setPostDraft] = useState('')
  const [postMinRank, setPostMinRank] = useState(0)
  const [posting, setPosting] = useState(false)

  // Polls state
  const [creatingPoll, setCreatingPoll] = useState(false)
  const [pollQuestion, setPollQuestion] = useState('')
  const [pollOptions, setPollOptions] = useState(['', ''])
  const [pollAudienceRank, setPollAudienceRank] = useState(0)
  const [pollDays, setPollDays] = useState(7)
  const [savingPoll, setSavingPoll] = useState(false)

  // Rules & join questions state (draft overrides until saved)
  const [rulesDraft, setRulesDraft] = useState<string[] | null>(null)
  const [requireRulesDraft, setRequireRulesDraft] = useState<boolean | null>(null)
  const [joinQuestionsDraft, setJoinQuestionsDraft] = useState<string[] | null>(null)
  const [editingRules, setEditingRules] = useState(false)
  const [savingRules, setSavingRules] = useState(false)

  const studioQuery = useQuery({
    queryKey: ['studio', cid],
    queryFn: () => studioApi.getStudio(cid),
    enabled: Boolean(cid && isAuthenticated),
  })

  const spacesQuery = useQuery({
    queryKey: ['spaces', cid],
    queryFn: () => contentApi.listSpaces(cid),
    enabled: Boolean(cid && isAuthenticated),
  })

  const spaces = spacesQuery.data?.data ?? []
  const activeSpaceId = selectedSpaceId && spaces.some(s => s.id === selectedSpaceId)
    ? selectedSpaceId
    : spaces[0]?.id ?? ''

  const postsQuery = useQuery({
    queryKey: ['space-posts', cid, activeSpaceId],
    queryFn: () => contentApi.listSpacePosts(cid, activeSpaceId),
    enabled: Boolean(cid && activeSpaceId && isAuthenticated && activeTab === 'posts'),
  })

  const pollsQuery = useQuery({
    queryKey: ['polls', cid],
    queryFn: () => contentApi.listPolls(cid),
    enabled: Boolean(cid && isAuthenticated && activeTab === 'polls'),
  })

  const moderationQuery = useQuery({
    queryKey: ['moderation-queue', cid],
    queryFn: () => moderationApi.getModerationQueue(cid),
    enabled: Boolean(cid && isAuthenticated && activeTab === 'moderation'),
  })

  const rules = rulesDraft ?? studioQuery.data?.settings.rules ?? []
  const requireRules = requireRulesDraft ?? studioQuery.data?.settings.require_rules ?? false
  const joinQuestions = joinQuestionsDraft ?? studioQuery.data?.settings.join_questions ?? []

  const changeTab = (tab: string) => {
    setTabOverride(tab)
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', tab)
    router.replace(`/dashboard/community?${params.toString()}`, { scroll: false })
  }

  const handleSaveSpace = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cid) return
    const name = (spaceForm.name || '').trim()
    if (!name) return showToast('Name your space first.')
    setSavingSpace(true)
    try {
      if (editingSpace) {
        await contentApi.updateSpace(cid, editingSpace.id, {
          ...spaceForm,
          name,
          description: (spaceForm.description || '').trim(),
        })
        showToast('Space updated.')
      } else {
        await contentApi.createSpace(cid, {
          ...spaceForm,
          name,
          description: (spaceForm.description || '').trim(),
        })
        showToast('Space created.')
      }
      setCreatingSpace(false)
      setEditingSpace(null)
      setSpaceForm({ name: '', description: '', type: 'feed', min_tier_rank: 0, post_policy: 'members', hidden: false })
      await queryClient.invalidateQueries({ queryKey: ['spaces', cid] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save space.'))
    } finally {
      setSavingSpace(false)
    }
  }

  const handleDeleteSpace = async (space: Space) => {
    if (!cid) return
    try {
      await contentApi.deleteSpace(cid, space.id)
      showToast(`Deleted "${space.name}".`)
      await queryClient.invalidateQueries({ queryKey: ['spaces', cid] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete space.'))
    }
  }

  const handleMoveSpace = async (index: number, direction: -1 | 1) => {
    if (!cid) return
    const target = index + direction
    if (target < 0 || target >= spaces.length) return
    const ids = spaces.map(s => s.id)
    const [moved] = ids.splice(index, 1)
    ids.splice(target, 0, moved)
    try {
      await contentApi.reorderSpaces(cid, ids)
      await queryClient.invalidateQueries({ queryKey: ['spaces', cid] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not reorder spaces.'))
    }
  }

  const handleCreatePost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cid || !activeSpaceId) return
    if (!postDraft.trim()) return showToast('Write a post first.')
    setPosting(true)
    try {
      const created = await contentApi.createPost(cid, activeSpaceId, {
        body: postDraft.trim(),
        min_tier_rank: postMinRank > 0 ? postMinRank : undefined,
      })
      setPostDraft('')
      showToast(created.status === 'held' ? 'Post held for moderation review.' : 'Post published.')
      await queryClient.invalidateQueries({ queryKey: ['space-posts', cid, activeSpaceId] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not publish post.'))
    } finally {
      setPosting(false)
    }
  }

  const handleSavePoll = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cid) return
    const options = pollOptions.map(label => label.trim()).filter(Boolean)
    if (!pollQuestion.trim() || options.length < 2) {
      return showToast('Add a question and at least two options.')
    }
    setSavingPoll(true)
    try {
      const endsAt = new Date(Date.now() + Math.max(1, pollDays) * 24 * 60 * 60 * 1000).toISOString()
      const payload: PollRequest = {
        question: pollQuestion.trim(),
        options,
        ends_at: endsAt,
        kind: 'single',
        results: 'after_vote',
        voter_min_rank: pollAudienceRank,
      }
      await contentApi.createPoll(cid, payload)
      setPollQuestion('')
      setPollOptions(['', ''])
      setCreatingPoll(false)
      showToast('Poll posted.')
      await queryClient.invalidateQueries({ queryKey: ['polls', cid] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not create poll.'))
    } finally {
      setSavingPoll(false)
    }
  }

  const handleEndPoll = async (pollId: string) => {
    try {
      await contentApi.endPoll(pollId)
      showToast('Poll ended.')
      await queryClient.invalidateQueries({ queryKey: ['polls', cid] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not end poll.'))
    }
  }

  const handleModerate = async (targetType: 'post' | 'comment', targetId: string, action: 'approve' | 'remove') => {
    if (!cid) return
    try {
      await moderationApi.moderate(cid, { target_type: targetType, target_id: targetId, action })
      showToast(action === 'approve' ? 'Content approved.' : 'Content removed.')
      await queryClient.invalidateQueries({ queryKey: ['moderation-queue', cid] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Moderation action failed.'))
    }
  }

  const handleSaveRules = async () => {
    if (!cid) return
    if (!editingRules) {
      setEditingRules(true)
      return
    }
    setSavingRules(true)
    try {
      await studioApi.updateCommunitySettings(cid, {
        rules: rules.map(r => r.trim()).filter(Boolean),
        require_rules: requireRules,
        join_questions: joinQuestions.map(q => q.trim()).filter(Boolean),
      })
      setEditingRules(false)
      setRulesDraft(null)
      setRequireRulesDraft(null)
      setJoinQuestionsDraft(null)
      showToast('Community rules & join settings saved.')
      await queryClient.invalidateQueries({ queryKey: ['studio', cid] })
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not save rules.'))
    } finally {
      setSavingRules(false)
    }
  }

  if (!cid) {
    return (
      <div className="py-6 space-y-4">
        <h1 className="font-display text-2xl font-bold">Community Manager</h1>
        <HiveCard className="p-6 text-center text-sm text-muted">
          Select or create a community in your Dashboard overview first.
        </HiveCard>
      </div>
    )
  }

  const postsList = [
    ...(postsQuery.data?.pinned ?? []),
    ...(postsQuery.data?.data ?? []).filter(p => !p.pinned),
  ]
  const polls = pollsQuery.data?.data ?? []
  const modQueue = moderationQuery.data

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Community Manager</h1>
          <p className="text-sm text-muted">
            {activeCreatorCommunity?.name} · {activeCreatorCommunity?.role}
          </p>
        </div>
        <HiveButton
          onClick={() => {
            setEditingSpace(null)
            setSpaceForm({ name: '', description: '', type: 'feed', min_tier_rank: 0, post_policy: 'members', hidden: false })
            setCreatingSpace(true)
          }}
        >
          <PlusCircle size={16} className="mr-2" /> New Space
        </HiveButton>
      </div>

      {(creatingSpace || editingSpace) && (
        <form onSubmit={e => void handleSaveSpace(e)} className="mb-4 space-y-3 rounded-2xl border border-line bg-surface p-4">
          <h2 className="font-semibold text-sm">{editingSpace ? `Edit ${editingSpace.name}` : 'Create space'}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block text-xs font-semibold">
              Name
              <input
                aria-label="Space name"
                autoFocus
                placeholder="Space name"
                required
                maxLength={40}
                value={spaceForm.name ?? ''}
                onChange={e => setSpaceForm(f => ({ ...f, name: e.target.value }))}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-page px-3 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold">
              Type
              <select
                value={spaceForm.type ?? 'feed'}
                onChange={e => setSpaceForm(f => ({ ...f, type: e.target.value as SpaceRequest['type'] }))}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-page px-3 text-sm"
              >
                <option value="feed">Feed</option>
                <option value="announcements">Announcements</option>
                <option value="chat">Chat</option>
              </select>
            </label>
            <label className="block text-xs font-semibold">
              Who can post
              <select
                value={spaceForm.post_policy ?? 'members'}
                onChange={e => setSpaceForm(f => ({ ...f, post_policy: e.target.value as SpaceRequest['post_policy'] }))}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-page px-3 text-sm"
              >
                <option value="members">All members</option>
                <option value="staff">Staff only</option>
              </select>
            </label>
            <label className="block text-xs font-semibold">
              Minimum tier rank (0 = free)
              <input
                type="number"
                min={0}
                max={20}
                value={spaceForm.min_tier_rank ?? 0}
                onChange={e => setSpaceForm(f => ({ ...f, min_tier_rank: Number(e.target.value) }))}
                className="mt-1 h-10 w-full rounded-lg border border-line bg-page px-3 text-sm"
              />
            </label>
          </div>
          <label className="block text-xs font-semibold">
            Description
            <input
              maxLength={300}
              value={spaceForm.description ?? ''}
              onChange={e => setSpaceForm(f => ({ ...f, description: e.target.value }))}
              placeholder="What happens in this space?"
              className="mt-1 h-10 w-full rounded-lg border border-line bg-page px-3 text-sm"
            />
          </label>
          <div className="flex gap-2">
            <HiveButton type="submit" disabled={savingSpace}>{savingSpace ? 'Saving…' : 'Save Space'}</HiveButton>
            <HiveButton type="button" variant="ghost" onClick={() => { setCreatingSpace(false); setEditingSpace(null) }}>Cancel</HiveButton>
          </div>
        </form>
      )}

      <Tabs value={activeTab} onValueChange={changeTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="spaces">Spaces</TabsTrigger>
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="polls">Polls</TabsTrigger>
          <TabsTrigger value="moderation">Moderation</TabsTrigger>
          <TabsTrigger value="rules">Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="spaces">
          {spacesQuery.isLoading ? (
            <p className="text-sm text-muted">Loading spaces…</p>
          ) : spacesQuery.isError ? (
            <p role="alert" className="text-sm text-red">{getApiErrorMessage(spacesQuery.error)}</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {spaces.map((s, index) => (
                <HiveCard key={s.id} className="p-4 flex items-center gap-3">
                  <Users className="w-8 h-8 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">{s.name}</h3>
                    <p className="text-xs text-muted truncate">
                      {s.type} · {s.min_tier_rank > 0 ? `Rank ${s.min_tier_rank}+` : 'Free'} · {s.post_policy === 'staff' ? 'Staff only' : 'Members'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <HiveButton variant="icon" className="h-8 w-8" disabled={index === 0} aria-label={`Move ${s.name} up`} onClick={() => void handleMoveSpace(index, -1)}><ArrowUp size={13} /></HiveButton>
                    <HiveButton variant="icon" className="h-8 w-8" disabled={index === spaces.length - 1} aria-label={`Move ${s.name} down`} onClick={() => void handleMoveSpace(index, 1)}><ArrowDown size={13} /></HiveButton>
                    <HiveButton
                      variant="icon"
                      className="h-8 w-8"
                      aria-label={`Settings for ${s.name}`}
                      onClick={() => {
                        setEditingSpace(s)
                        setCreatingSpace(false)
                        setSpaceForm({
                          name: s.name,
                          description: s.description,
                          type: s.type,
                          min_tier_rank: s.min_tier_rank,
                          post_policy: s.post_policy,
                          hidden: s.hidden,
                        })
                      }}
                    >
                      <Settings size={14} />
                    </HiveButton>
                    <HiveButton variant="icon" className="h-8 w-8 text-red" aria-label={`Delete ${s.name}`} onClick={() => void handleDeleteSpace(s)}><Trash2 size={14} /></HiveButton>
                  </div>
                </HiveCard>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="posts" className="space-y-3">
          {spaces.length > 0 && (
            <label className="block text-xs font-semibold text-muted">
              Space
              <select
                value={activeSpaceId}
                onChange={e => setSelectedSpaceId(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink"
              >
                {spaces.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          )}
          <form onSubmit={e => void handleCreatePost(e)} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
            <label htmlFor="creator-post" className="text-sm font-semibold">Write a post</label>
            <textarea
              id="creator-post"
              value={postDraft}
              onChange={event => setPostDraft(event.target.value)}
              rows={4}
              maxLength={10000}
              className="w-full rounded-xl border border-line bg-page p-3 text-sm"
              placeholder="What would you like to share?"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs text-muted flex items-center gap-2">
                Minimum tier rank
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={postMinRank}
                  onChange={e => setPostMinRank(Number(e.target.value))}
                  className="h-9 w-16 rounded-lg border border-line bg-page px-2 text-sm text-ink"
                />
              </label>
              <HiveButton type="submit" disabled={posting || !activeSpaceId}>{posting ? 'Publishing…' : 'Publish Post'}</HiveButton>
            </div>
          </form>

          {postsQuery.isLoading ? (
            <p className="text-sm text-muted">Loading posts…</p>
          ) : postsQuery.isError ? (
            <p role="alert" className="text-sm text-red">{getApiErrorMessage(postsQuery.error)}</p>
          ) : postsList.length === 0 ? (
            <p className="text-sm text-muted">No posts in this space yet.</p>
          ) : (
            postsList.map(post => (
              <HiveCard key={post.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span><b className="text-ink">{post.author.display_name}</b> · {new Date(post.created_at).toLocaleString()}</span>
                  <div className="flex items-center gap-2">
                    {post.pinned && <span className="rounded-full bg-soft px-2 py-0.5 font-bold text-accent-deep">Pinned</span>}
                    <button
                      type="button"
                      aria-label={post.pinned ? 'Unpin post' : 'Pin post'}
                      onClick={() => void contentApi.updatePost(post.id, { pinned: !post.pinned }).then(() => queryClient.invalidateQueries({ queryKey: ['space-posts', cid, activeSpaceId] }))}
                      className="text-muted hover:text-ink"
                    >
                      <Pin size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete post"
                      onClick={() => void contentApi.deletePost(post.id).then(() => queryClient.invalidateQueries({ queryKey: ['space-posts', cid, activeSpaceId] }))}
                      className="text-red"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm">{post.body ?? '(Locked teaser)'}</p>
                <p className="text-xs text-muted">{post.like_count} reactions · {post.comment_count} comments</p>
              </HiveCard>
            ))
          )}
        </TabsContent>

        <TabsContent value="polls" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="font-semibold">Polls</h2><p className="text-xs text-muted">Ask your community what to make next.</p></div>
            <HiveButton onClick={() => setCreatingPoll(true)}><PlusCircle size={15} className="mr-1" />New</HiveButton>
          </div>
          {creatingPoll && (
            <form onSubmit={e => void handleSavePoll(e)} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
              <label className="block text-sm font-semibold">
                Question
                <input
                  value={pollQuestion}
                  onChange={event => setPollQuestion(event.target.value)}
                  maxLength={200}
                  placeholder="What should I make next?"
                  className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                />
              </label>
              {pollOptions.map((option, index) => (
                <label key={index} className="block text-sm">
                  Option {index + 1}
                  <input
                    value={option}
                    maxLength={80}
                    onChange={event => setPollOptions(current => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))}
                    placeholder={`Option ${index + 1}`}
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
              ))}
              {pollOptions.length < 10 && (
                <button type="button" onClick={() => setPollOptions(curr => [...curr, ''])} className="text-xs font-bold text-accent-deep">
                  + Add option
                </button>
              )}
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm">
                  Minimum rank to vote
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={pollAudienceRank}
                    onChange={e => setPollAudienceRank(Number(e.target.value))}
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
                <label className="block text-sm">
                  Duration (days)
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={pollDays}
                    onChange={e => setPollDays(Number(e.target.value))}
                    className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"
                  />
                </label>
              </div>
              <div className="flex gap-2">
                <HiveButton type="submit" disabled={savingPoll}>{savingPoll ? 'Posting…' : 'Post poll'}</HiveButton>
                <HiveButton type="button" variant="ghost" onClick={() => setCreatingPoll(false)}>Cancel</HiveButton>
              </div>
            </form>
          )}
          {pollsQuery.isLoading ? (
            <p className="text-sm text-muted">Loading polls…</p>
          ) : pollsQuery.isError ? (
            <p role="alert" className="text-sm text-red">{getApiErrorMessage(pollsQuery.error)}</p>
          ) : polls.length === 0 ? (
            <p className="text-sm text-muted">No polls yet. Start one to hear from your members.</p>
          ) : (
            polls.map(poll => {
              const totalVotes = poll.total_votes ?? poll.options.reduce((sum, opt) => sum + (opt.vote_count ?? 0), 0)
              return (
                <HiveCard key={poll.id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <b className="flex-1">{poll.question}</b>
                    <span className="text-xs text-muted">{poll.ended ? 'Ended' : `Ends ${new Date(poll.ends_at).toLocaleDateString()}`}</span>
                  </div>
                  {poll.options.map(option => {
                    const count = option.vote_count ?? 0
                    const percent = totalVotes ? Math.round((count / totalVotes) * 100) : 0
                    return (
                      <div key={option.id}>
                        <div className="flex justify-between gap-2 text-sm">
                          <span>{option.label}</span>
                          <b>{poll.show_results ? `${percent}% · ${count}` : 'Hidden'}</b>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-line">
                          <div className="h-full rounded-full bg-accent" style={{ width: `${poll.show_results ? percent : 0}%` }} />
                        </div>
                      </div>
                    )
                  })}
                  <p className="text-xs text-muted">{totalVotes.toLocaleString()} votes · Min rank {poll.voter_min_rank}</p>
                  {!poll.ended && (
                    <HiveButton variant="ghost" className="w-full" onClick={() => void handleEndPoll(poll.id)}>
                      End now
                    </HiveButton>
                  )}
                </HiveCard>
              )
            })
          )}
        </TabsContent>

        <TabsContent value="moderation" className="space-y-3">
          {moderationQuery.isLoading ? (
            <p className="text-sm text-muted">Loading moderation queue…</p>
          ) : moderationQuery.isError ? (
            <p role="alert" className="text-sm text-red">{getApiErrorMessage(moderationQuery.error)}</p>
          ) : !modQueue || (modQueue.held_posts.length === 0 && modQueue.held_comments.length === 0 && modQueue.reports.length === 0) ? (
            <HiveCard className="p-6 text-center">
              <Shield className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="font-semibold">No pending moderation items</h3>
              <p className="text-sm text-muted mt-1">All community content has been reviewed.</p>
            </HiveCard>
          ) : (
            <>
              {modQueue.held_posts.map(post => (
                <HiveCard key={post.id} className="space-y-3 p-4">
                  <p className="text-xs text-muted">Held post · {post.author.display_name} · {post.held_reason || 'review'}</p>
                  <p className="text-sm">{post.body}</p>
                  <div className="flex gap-2">
                    <HiveButton variant="ghost" className="flex-1" onClick={() => void handleModerate('post', post.id, 'approve')}>Approve</HiveButton>
                    <HiveButton className="flex-1" onClick={() => void handleModerate('post', post.id, 'remove')}>Remove</HiveButton>
                  </div>
                </HiveCard>
              ))}
              {modQueue.held_comments.map(comment => (
                <HiveCard key={comment.id} className="space-y-3 p-4">
                  <p className="text-xs text-muted">Held comment · {comment.author.display_name}</p>
                  <p className="text-sm">{comment.body}</p>
                  <div className="flex gap-2">
                    <HiveButton variant="ghost" className="flex-1" onClick={() => void handleModerate('comment', comment.id, 'approve')}>Approve</HiveButton>
                    <HiveButton className="flex-1" onClick={() => void handleModerate('comment', comment.id, 'remove')}>Remove</HiveButton>
                  </div>
                </HiveCard>
              ))}
              {modQueue.reports.map(report => (
                <HiveCard key={report.id} className="space-y-3 p-4">
                  <p className="text-xs text-muted">Report ({report.reason}) · {report.target_type}</p>
                  {report.details && <p className="text-sm">{report.details}</p>}
                  <div className="flex gap-2">
                    <HiveButton
                      variant="ghost"
                      className="flex-1"
                      onClick={() => void handleModerate(report.target_type === 'comment' ? 'comment' : 'post', report.target_id, 'approve')}
                    >
                      Keep / Dismiss
                    </HiveButton>
                    <HiveButton
                      className="flex-1"
                      onClick={() => void handleModerate(report.target_type === 'comment' ? 'comment' : 'post', report.target_id, 'remove')}
                    >
                      Remove
                    </HiveButton>
                  </div>
                </HiveCard>
              ))}
            </>
          )}
        </TabsContent>

        <TabsContent value="rules">
          <HiveCard className="p-6 space-y-3">
            {studioQuery.isLoading ? (
              <p className="text-sm text-muted">Loading rules…</p>
            ) : (
              <>
                {rules.length === 0 ? (
                  <p className="text-sm text-muted">No rules configured yet.</p>
                ) : (
                  rules.map((r: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <span className="text-primary font-bold">{i + 1}.</span>{r}
                    </div>
                  ))
                )}
                {editingRules && (
                  <div className="space-y-3 pt-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={requireRules}
                        onChange={e => setRequireRulesDraft(e.target.checked)}
                      />
                      Require members to agree to rules before joining
                    </label>
                    <label className="block text-xs font-semibold text-muted">
                      Rules (one per line, max 15)
                      <textarea
                        aria-label="Community rules"
                        rows={6}
                        className="mt-1 w-full rounded-lg border border-line bg-page p-2 text-sm text-ink"
                        value={rules.join('\n')}
                        onChange={e => setRulesDraft(e.target.value.split('\n'))}
                      />
                    </label>
                    <label className="block text-xs font-semibold text-muted">
                      Join questions (one per line, max 5)
                      <textarea
                        aria-label="Join questions"
                        rows={3}
                        className="mt-1 w-full rounded-lg border border-line bg-page p-2 text-sm text-ink"
                        value={joinQuestions.join('\n')}
                        onChange={e => setJoinQuestionsDraft(e.target.value.split('\n'))}
                      />
                    </label>
                  </div>
                )}
                <HiveButton variant="ghost" disabled={savingRules} className="mt-4" onClick={() => void handleSaveRules()}>
                  {savingRules ? 'Saving…' : editingRules ? 'Save Rules' : 'Edit Rules'}
                </HiveButton>
              </>
            )}
          </HiveCard>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default function CommunityManagerPage() {
  return <Suspense fallback={<div className="py-6 text-sm text-muted">Loading community…</div>}><CommunityManagerContent /></Suspense>
}
