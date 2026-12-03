'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Coins, Send } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HivePill } from '@/components/hive/HivePill'
import { Input } from '@/components/ui/input'
import { getApiErrorMessage, moderationApi, type ModerationAction } from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
import { usePrototype } from '@/lib/prototype-state'

type InboxTab = 'paid' | 'messages' | 'reports'
type Conversation = { id: string; name: string; lastMessage: string; time: string; unread: boolean; tier: string }

const PAID_DMS = [
  { id: 'pd1', name: 'Kemi', question: 'How do you sidechain the bass without killing the kick?', coins: 300, remaining: '2d 4h' },
  { id: 'pd2', name: 'Femi', question: 'Would you listen to my beat and give 2 notes?', coins: 500, remaining: '1d 9h' },
  { id: 'pd3', name: 'Ada', question: 'What interface do you use?', coins: 300, remaining: '6h' },
]

const CONVERSATIONS: Conversation[] = [
  { id: '1', name: 'Kay', lastMessage: 'Saturday can’t come fast enough!', time: '20m', unread: true, tier: 'Inner Circle' },
  { id: '2', name: 'Bisi', lastMessage: 'Thank you for the shout-out on live', time: '1h', unread: false, tier: 'Inner Circle' },
  { id: '3', name: 'Musa', lastMessage: 'When is the next masterclass?', time: 'Yesterday', unread: false, tier: 'Fan Club' },
]

export default function InboxPage() {
  const { state, showToast, openModal } = usePrototype()
  const queryClient = useQueryClient()
  const { activeCreatorCommunityId, activeCreatorCommunity, isAuthenticated } = useHiveAuth()
  const [tab, setTab] = useState<InboxTab>('paid')
  const [conversation, setConversation] = useState(CONVERSATIONS[0])
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const [replies, setReplies] = useState<Record<string, string[]>>({})
  const [read, setRead] = useState<Record<string, boolean>>({})
  const [paidDrafts, setPaidDrafts] = useState<Record<string, string>>({})
  const [answered, setAnswered] = useState<Record<string, string>>({})
  const [loadError, setLoadError] = useState(false)

  const queueQuery = useQuery({
    queryKey: ['moderation-queue', activeCreatorCommunityId],
    queryFn: () => moderationApi.getModerationQueue(activeCreatorCommunityId!),
    enabled: isAuthenticated && Boolean(activeCreatorCommunityId),
  })

  const moderateMutation = useMutation({
    mutationFn: (payload: ModerationAction) =>
      moderationApi.moderate(activeCreatorCommunityId!, payload),
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['moderation-queue', activeCreatorCommunityId] }),
        queryClient.invalidateQueries({ queryKey: ['feed', activeCreatorCommunityId] }),
      ])
      showToast(variables.action === 'approve' ? 'Approved and kept.' : 'Item removed.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const queue = queueQuery.data
  const moderationCount = queue
    ? queue.held_posts.length + queue.held_comments.length + queue.reports.length
    : 0

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.creator-inbox.v1') || '{}')
      if (saved && typeof saved === 'object') {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setReplies(saved.replies || {})
        setRead(saved.read || {})
        setAnswered(saved.answered || {})
      }
    } catch {
      // Keep the inbox usable and show that persisted demo data was unavailable.
      setLoadError(true)
    }
  }, [])

  const persist = (next: { replies: Record<string, string[]>; read: Record<string, boolean>; answered: Record<string, string> }) => {
    try {
      localStorage.setItem('nectrr-hive.creator-inbox.v1', JSON.stringify(next))
      return true
    } catch {
      showToast('Inbox changes could not be saved.')
      return false
    }
  }

  const selectConversation = (item: Conversation) => {
    const nextRead = { ...read, [item.id]: true }
    setConversation(item)
    setRead(nextRead)
    persist({ replies, read: nextRead, answered })
  }

  const sendReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Reply was not sent.')
    const text = draft.trim()
    if (!text) return showToast('Write a reply first.')
    const nextReplies = { ...replies, [conversation.id]: [...(replies[conversation.id] || []), text] }
    setReplies(nextReplies)
    setDraft('')
    persist({ replies: nextReplies, read, answered })
    showToast('Reply sent.')
  }

  const sendPaidReply = (id: string) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Reply was not sent.')
    const text = (paidDrafts[id] || '').trim()
    if (!text) return showToast('Write a reply first.')
    const nextAnswered = { ...answered, [id]: text }
    setAnswered(nextAnswered)
    setPaidDrafts(current => ({ ...current, [id]: '' }))
    persist({ replies, read, answered: nextAnswered })
    showToast('Paid DM answered. Coins released to your wallet.')
  }

  const visibleConversations = (state.x.empty ? [] : CONVERSATIONS).filter(item => item.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <div className="space-y-4 py-6">
      {loadError && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">Saved inbox data could not be loaded.</p>}
      <header><h1 className="text-2xl font-bold">Inbox</h1><p className="text-sm text-muted">Paid DMs, member messages and reports</p></header>
      <div role="tablist" aria-label="Inbox type" className="flex gap-2 overflow-x-auto">
        {([
          ['paid', `Paid DMs · ${PAID_DMS.filter(item => !answered[item.id]).length}`],
          ['messages', 'Messages'],
          ['reports', `Reports · ${moderationCount}`],
        ] as const).map(([value, label]) => <button key={value} role="tab" aria-selected={tab === value} onClick={() => setTab(value)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${tab === value ? 'bg-ink text-white' : 'bg-surface text-muted'}`}>{label}</button>)}
      </div>

      {tab === 'paid' && (state.x.empty ? <HiveCard className="p-6 text-center text-sm text-muted">No paid DMs waiting.</HiveCard> : <div className="space-y-3">
        {PAID_DMS.map(item => <HiveCard key={item.id} className="space-y-3 p-4">
          <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-soft font-bold">{item.name[0]}</span><b className="flex-1">{item.name}</b><HivePill variant="honey"><Coins size={12} className="mr-1" />{item.coins}</HivePill></div>
          <p className="text-sm">{item.question}</p>
          {answered[item.id] ? <div className="rounded-xl bg-good/10 p-3 text-sm"><b className="block text-good">Answered · +{item.coins} coins</b><span>{answered[item.id]}</span></div> : <>
            <p className={`text-xs font-semibold ${item.remaining === '6h' ? 'text-destructive' : 'text-muted'}`}>Reply within {item.remaining} or {item.name} is refunded</p>
            <label htmlFor={`paid-reply-${item.id}`} className="sr-only">Reply to {item.name}</label>
            <Input id={`paid-reply-${item.id}`} value={paidDrafts[item.id] || ''} onChange={event => setPaidDrafts(current => ({ ...current, [item.id]: event.target.value }))} placeholder="Write a reply" />
            <div className="flex gap-2"><HiveButton onClick={() => sendPaidReply(item.id)} disabled={!(paidDrafts[item.id] || '').trim()}>Send reply</HiveButton><HiveButton variant="ghost" onClick={() => setPaidDrafts(current => ({ ...current, [item.id]: 'Try raising the sidechain ratio slightly, then adjust the attack until the kick stays clear.' }))}>Jenny AI draft</HiveButton></div>
          </>}
        </HiveCard>)}
      </div>)}

      {tab === 'messages' && <div className="grid gap-4 lg:grid-cols-3">
        <HiveCard className="space-y-3 p-3">
          <Input aria-label="Search conversations" placeholder="Search chats" value={search} onChange={event => setSearch(event.target.value)} />
          {visibleConversations.length ? visibleConversations.map(item => <button key={item.id} type="button" aria-pressed={conversation.id === item.id} onClick={() => selectConversation(item)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left ${conversation.id === item.id ? 'bg-soft' : ''}`}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-soft font-bold">{item.name[0]}</span><span className="min-w-0 flex-1"><b className="block text-sm">{item.name}</b><span className="block truncate text-xs text-muted">{item.lastMessage}</span></span><span className="text-[10px] text-muted">{item.time}</span>{item.unread && !read[item.id] && <span className="size-2 rounded-full bg-accent" />}
          </button>) : <p className="p-3 text-sm text-muted">No conversations found.</p>}
        </HiveCard>
        <HiveCard className="flex min-h-[360px] flex-col gap-3 p-4 lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-line pb-3"><b className="flex-1">{conversation.name}</b><HivePill>{conversation.tier}</HivePill></div>
          <div className="flex-1 space-y-3" role="log" aria-label={`Conversation with ${conversation.name}`}>
            <p className="w-fit max-w-[85%] rounded-2xl bg-soft p-3 text-sm">{conversation.lastMessage}</p>
            {(replies[conversation.id] || []).map((reply, index) => <p key={`${conversation.id}-${index}`} className="ml-auto w-fit max-w-[85%] rounded-2xl bg-accent p-3 text-sm text-white">{reply}</p>)}
          </div>
          <form onSubmit={sendReply} className="flex gap-2"><Input aria-label="Reply" placeholder="Write a reply" value={draft} onChange={event => setDraft(event.target.value)} /><HiveButton type="submit" variant="icon" aria-label="Send reply" disabled={!draft.trim()}><Send size={16} /></HiveButton></form>
          <p className="text-xs text-muted">Fan-to-creator messages are on for Inner Circle only.</p>
        </HiveCard>
      </div>}

      {tab === 'reports' && (
        !isAuthenticated || !activeCreatorCommunityId ? (
          <HiveCard className="p-6 text-center text-sm text-muted">
            Sign in with a creator community to review held posts, comments and reports.
          </HiveCard>
        ) : queueQuery.isLoading ? (
          <HiveCard className="p-6 text-center text-sm text-muted">
            Loading moderation queue for {activeCreatorCommunity?.name ?? 'your community'}…
          </HiveCard>
        ) : queueQuery.isError ? (
          <HiveCard className="space-y-3 p-6 text-center">
            <p className="text-sm text-destructive">{getApiErrorMessage(queueQuery.error)}</p>
            <HiveButton variant="ghost" onClick={() => queueQuery.refetch()}>Retry</HiveButton>
          </HiveCard>
        ) : moderationCount === 0 ? (
          <HiveCard className="flex flex-col items-center gap-2 p-6 text-center">
            <Check className="text-good" />
            <b>All clear</b>
            <p className="text-sm text-muted">No held posts, comments, or open reports in {activeCreatorCommunity?.name ?? 'this community'}.</p>
          </HiveCard>
        ) : (
          <div className="space-y-3">
            {queue?.held_posts.map(post => (
              <HiveCard key={post.id} className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <b>Held post · {post.author.display_name}</b>
                  <HivePill variant="honey">{post.held_reason || 'Held for review'}</HivePill>
                </div>
                <p className="rounded-xl border border-line bg-page p-3 text-sm">{post.body ?? 'Content held for review'}</p>
                <div className="flex flex-wrap gap-2">
                  <HiveButton
                    disabled={moderateMutation.isPending}
                    onClick={() => moderateMutation.mutate({ target_type: 'post', target_id: post.id, action: 'approve' })}
                  >
                    Approve
                  </HiveButton>
                  <HiveButton
                    variant="ghost"
                    disabled={moderateMutation.isPending}
                    onClick={() => moderateMutation.mutate({ target_type: 'post', target_id: post.id, action: 'remove' })}
                  >
                    Remove
                  </HiveButton>
                </div>
              </HiveCard>
            ))}

            {queue?.held_comments.map(comment => (
              <HiveCard key={comment.id} className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <b>Held comment · {comment.author.display_name}</b>
                  <HivePill variant="honey">Held comment</HivePill>
                </div>
                <p className="rounded-xl border border-line bg-page p-3 text-sm">{comment.body}</p>
                <div className="flex flex-wrap gap-2">
                  <HiveButton
                    disabled={moderateMutation.isPending}
                    onClick={() => moderateMutation.mutate({ target_type: 'comment', target_id: comment.id, action: 'approve' })}
                  >
                    Approve
                  </HiveButton>
                  <HiveButton
                    variant="ghost"
                    disabled={moderateMutation.isPending}
                    onClick={() => moderateMutation.mutate({ target_type: 'comment', target_id: comment.id, action: 'remove' })}
                  >
                    Remove
                  </HiveButton>
                </div>
              </HiveCard>
            ))}

            {queue?.reports.map(report => {
              const targetType = report.target_type === 'comment' ? 'comment' : 'post'
              return (
                <HiveCard key={report.id} className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <b>Reported {targetType}</b>
                    <HivePill variant="honey">{report.reason}{report.automatic ? ' · Auto' : ''}</HivePill>
                  </div>
                  {report.details && <p className="rounded-xl border border-line bg-page p-3 text-sm">{report.details}</p>}
                  <div className="flex flex-wrap gap-2">
                    <HiveButton
                      disabled={moderateMutation.isPending}
                      onClick={() => moderateMutation.mutate({ target_type: targetType, target_id: report.target_id, action: 'remove' })}
                    >
                      Remove
                    </HiveButton>
                    <HiveButton
                      variant="ghost"
                      disabled={moderateMutation.isPending}
                      onClick={() => moderateMutation.mutate({ target_type: targetType, target_id: report.target_id, action: 'approve' })}
                    >
                      Keep &amp; resolve
                    </HiveButton>
                  </div>
                </HiveCard>
              )
            })}
          </div>
        )
      )}
    </div>
  )
}
