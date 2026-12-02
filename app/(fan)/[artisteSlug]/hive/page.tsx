'use client'

import { Suspense, use, useMemo, useState, type FormEvent } from 'react'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  Flame,
  Heart,
  Lock,
  MessageCircle,
  Pencil,
  Play,
  Shield,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import { MembershipSheet } from '@/components/hive/MembershipSheet'
import { CoverArt, HexAvatar } from '@/components/hive/PrototypeSVGs'
import {
  communitiesApi,
  contentApi,
  getApiErrorMessage,
  isApiError,
  membershipApi,
  moderationApi,
  type Comment,
  type Poll,
  type Post,
  type PublicCommunity,
  type ReactionRequest,
  type ReportRequest,
  type Space,
} from '@/lib/api'
import { useHiveAuth } from '@/lib/hive-auth'
import { usePrototype } from '@/lib/prototype-state'
import { themeToCssVars } from '@/lib/theme-vars'

type Tab = 'Feed' | 'Spaces' | 'Store' | 'Classes' | 'Lives' | 'People'
type Extra = 'none' | 'glasses' | 'cap' | 'phones' | 'gele'
const skins = ['#5A3A22', '#8D5524', '#C68642', '#E0AC69', '#F1C27D', '#FFDBAC']
const backgrounds = ['#D6E4FD', '#FDE7B8', '#CDEFE0', '#F9D3E4', '#E3D7F7', '#111111']
const tabs: Tab[] = ['Feed', 'Spaces', 'Store', 'Classes', 'Lives', 'People']
const card = 'rounded-[24px] border border-[#dedede] bg-white'

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000))
  if (diffSec < 60) return 'now'
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function Avatar({ skin, bg, extra, size = 200 }: { skin: string; bg: string; extra: Extra; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={`Avatar with ${extra === 'none' ? 'no accessory' : extra}`}>
    <polygon points="100,6 186,54 186,146 100,194 14,146 14,54" fill={bg}/>
    <path d="M44 196 Q100 150 156 196 Z" fill="#111"/>
    <circle cx="100" cy="104" r="46" fill={skin}/>
    <path d="M56 98 Q58 54 100 54 Q142 54 144 98 Q130 76 100 76 Q70 76 56 98 Z" fill="#1c1917"/>
    <circle cx="84" cy="108" r="5" fill="#111"/><circle cx="116" cy="108" r="5" fill="#111"/>
    <path d="M88 126 Q100 136 112 126" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round"/>
    {extra === 'glasses' && <g fill="none" stroke="#111" strokeWidth="4"><circle cx="84" cy="108" r="13"/><circle cx="116" cy="108" r="13"/><path d="M97 106 Q100 102 103 106"/></g>}
    {extra === 'cap' && <><path d="M54 91 Q57 49 100 49 Q143 49 146 91 Z" fill="#367bf5"/><path d="M139 88 L168 91 L143 95 Z" fill="#367bf5"/></>}
    {extra === 'phones' && <><path d="M57 108 V91 Q57 48 100 48 Q143 48 143 91 V108" fill="none" stroke="#111" strokeWidth="7"/><path d="M61 88 Q66 59 100 59 Q134 59 139 88" fill="none" stroke="#111" strokeWidth="5"/><rect x="50" y="94" width="16" height="28" rx="7" fill="#f5a524"/><rect x="134" y="94" width="16" height="28" rx="7" fill="#f5a524"/></>}
    {extra === 'gele' && <><path d="M54 98 Q59 39 103 42 Q143 38 149 94 Q130 68 100 71 Q72 70 54 98 Z" fill="#d83d9e"/><path d="M127 57 Q163 55 157 78 L144 70 Z" fill="#d83d9e"/></>}
  </svg>
}

function Back({ onClick, label = 'Back' }: { onClick: () => void; label?: string }) {
  return <button type="button" aria-label={label} onClick={onClick} className="grid size-14 shrink-0 place-items-center rounded-full border border-[#dedede] bg-white"><ChevronLeft size={23}/></button>
}

function AvatarEditor({ onBack, onSave, community }: { onBack: () => void; onSave: () => void; community: string }) {
  const [skin, setSkin] = useState(skins[2]), [bg, setBg] = useState(backgrounds[2]), [extra, setExtra] = useState<Extra>('none')
  return <div className="px-[18px] pb-7 pt-5">
    <div className="mb-[18px] flex items-center gap-3"><Back onClick={onBack} label={`Back to ${community}`}/><h1 className="text-[23px] font-bold">Edit avatar</h1></div>
    <div className={`flex h-[254px] items-center justify-center ${card}`}><Avatar skin={skin} bg={bg} extra={extra}/></div>
    <div className="mt-5 text-sm font-bold uppercase tracking-wide text-[#666]">Skin</div>
    <div className="mt-4 flex justify-between gap-1">{skins.map(color=><button key={color} type="button" aria-label={`Skin ${color}`} aria-pressed={skin===color} onClick={()=>setSkin(color)} style={{background:color}} className="size-[52px] rounded-full border-[3px] border-white shadow-[0_0_0_1px_#ddd] aria-pressed:shadow-[0_0_0_3px_#111]"/>)}</div>
    <div className="mt-6 text-sm font-bold uppercase tracking-wide text-[#666]">Background</div>
    <div className="mt-4 flex justify-between gap-1">{backgrounds.map(color=><button key={color} type="button" aria-label={`Background ${color}`} aria-pressed={bg===color} onClick={()=>setBg(color)} style={{background:color}} className="size-[52px] rounded-full border-[3px] border-white shadow-[0_0_0_1px_#ddd] aria-pressed:shadow-[0_0_0_3px_#111]"/>)}</div>
    <div className="mt-6 text-sm font-bold uppercase tracking-wide text-[#666]">Extras</div>
    <div className="mt-4 flex flex-wrap gap-2">{([['none','None'],['glasses','Glasses'],['cap','Cap'],['phones','Headphones'],['gele','Gele']] as const).map(([value,label])=><button key={value} type="button" aria-pressed={extra===value} onClick={()=>setExtra(value)} className="rounded-full border border-[#dedede] bg-white px-4 py-2.5 aria-pressed:border-[#111] aria-pressed:bg-[#111] aria-pressed:text-white">{label}</button>)}</div>
    <button type="button" onClick={onSave} className="mt-5 w-full rounded-full bg-[#367bf5] py-4 font-bold text-white shadow-[0_4px_0_#285cba]">Save avatar</button>
  </div>
}

function ReportForm({
  targetType,
  targetId,
  onDone,
}: {
  targetType: ReportRequest['target_type']
  targetId: string
  onDone: () => void
}) {
  const { showToast } = usePrototype()
  const [reason, setReason] = useState<ReportRequest['reason']>('spam')
  const [details, setDetails] = useState('')
  const reportMutation = useMutation({
    mutationFn: () =>
      moderationApi.report({
        target_type: targetType,
        target_id: targetId,
        reason,
        ...(details.trim() ? { details: details.trim() } : {}),
      }),
    onSuccess: () => {
      showToast('Report submitted for moderator review.')
      onDone()
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        reportMutation.mutate()
      }}
      className="mt-3 space-y-2 rounded-xl border border-line bg-page p-3 text-xs"
    >
      <div className="flex items-center justify-between">
        <b>Report {targetType}</b>
        <button type="button" onClick={onDone} className="text-muted underline">Cancel</button>
      </div>
      <select
        value={reason}
        onChange={e => setReason(e.target.value as ReportRequest['reason'])}
        className="h-9 w-full rounded-lg border border-line bg-surface px-2 text-xs"
      >
        <option value="spam">Spam</option>
        <option value="harassment">Harassment</option>
        <option value="scam">Scam</option>
        <option value="nsfw">NSFW</option>
        <option value="copyright">Copyright</option>
        <option value="other">Other</option>
      </select>
      <input
        value={details}
        maxLength={1000}
        onChange={e => setDetails(e.target.value)}
        placeholder="Optional context…"
        className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 text-xs"
      />
      <button
        type="submit"
        disabled={reportMutation.isPending}
        className="rounded-full bg-ink px-4 py-1.5 text-xs font-bold text-white"
      >
        {reportMutation.isPending ? 'Sending…' : 'Submit report'}
      </button>
    </form>
  )
}

function CommentsSection({
  postId,
  communityId,
  spaceId,
  currentUserId,
  isStaff,
  isMuted,
}: {
  postId: string
  communityId: string
  spaceId: string
  currentUserId?: string
  isStaff: boolean
  isMuted: boolean
}) {
  const { showToast } = usePrototype()
  const queryClient = useQueryClient()
  const [draft, setDraft] = useState('')
  const [replyTo, setReplyTo] = useState<Comment | null>(null)
  const [reportingCommentId, setReportingCommentId] = useState<string | null>(null)

  const commentsQuery = useQuery({
    queryKey: ['comments', postId],
    queryFn: () => contentApi.listComments(postId, { limit: 50 }),
  })

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['comments', postId] }),
      queryClient.invalidateQueries({ queryKey: ['feed', communityId] }),
      queryClient.invalidateQueries({ queryKey: ['space-posts', communityId, spaceId] }),
    ])
  }

  const createCommentMutation = useMutation({
    mutationFn: () =>
      contentApi.createComment(postId, {
        body: draft.trim(),
        ...(replyTo ? { parent_id: replyTo.id } : {}),
      }),
    onSuccess: async comment => {
      setDraft('')
      setReplyTo(null)
      await invalidate()
      if (comment.status === 'held') {
        showToast('Your comment was held for moderator review.')
      }
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: string) => contentApi.deleteComment(commentId),
    onSuccess: async () => {
      await invalidate()
      showToast('Comment deleted.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const reactCommentMutation = useMutation({
    mutationFn: ({ commentId, active }: { commentId: string; active: boolean }) =>
      active
        ? contentApi.unreactToComment(commentId)
        : contentApi.reactToComment(commentId, { kind: 'heart' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comments', postId] }),
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const comments = commentsQuery.data?.data ?? []

  return (
    <div className="mt-3 space-y-2.5 border-t border-line pt-3">
      {commentsQuery.isLoading ? (
        <p className="text-xs text-muted">Loading comments…</p>
      ) : commentsQuery.isError ? (
        <p className="text-xs text-destructive">{getApiErrorMessage(commentsQuery.error)}</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-muted">No comments yet. Start the conversation.</p>
      ) : (
        <div className="space-y-2">
          {comments.map(comment => {
            const canDelete = isStaff || comment.author.id === currentUserId
            const isReply = Boolean(comment.parent_id)
            return (
              <div
                key={comment.id}
                className={`rounded-xl bg-page p-3 text-sm ${isReply ? 'ml-5 border-l-2 border-accent/40' : ''}`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span>
                    <b>{comment.author.display_name}</b>
                    {comment.status === 'held' && (
                      <span className="ml-2 rounded-full bg-honey-soft px-2 py-0.5 font-bold text-honey">
                        Held for review
                      </span>
                    )}
                  </span>
                  <span className="text-muted">{formatRelativeTime(comment.created_at)}</span>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-sm">{comment.body}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">
                  <button
                    type="button"
                    onClick={() =>
                      reactCommentMutation.mutate({
                        commentId: comment.id,
                        active: comment.my_reaction !== null,
                      })
                    }
                    className={`inline-flex items-center gap-1 ${comment.my_reaction ? 'font-bold text-accent-deep' : ''}`}
                  >
                    <Heart size={13} fill={comment.my_reaction ? 'currentColor' : 'none'} />
                    {comment.like_count}
                  </button>
                  {!comment.parent_id && !isMuted && (
                    <button
                      type="button"
                      onClick={() => setReplyTo(comment)}
                      className="font-semibold hover:text-ink"
                    >
                      Reply
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setReportingCommentId(reportingCommentId === comment.id ? null : comment.id)}
                    className="hover:text-ink"
                  >
                    Report
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      disabled={deleteCommentMutation.isPending}
                      onClick={() => deleteCommentMutation.mutate(comment.id)}
                      className="text-destructive hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>
                {reportingCommentId === comment.id && (
                  <ReportForm
                    targetType="comment"
                    targetId={comment.id}
                    onDone={() => setReportingCommentId(null)}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}

      {!isMuted && (
        <form
          onSubmit={e => {
            e.preventDefault()
            if (!draft.trim()) return
            createCommentMutation.mutate()
          }}
          className="space-y-1.5"
        >
          {replyTo && (
            <div className="flex items-center justify-between text-xs text-muted">
              <span>Replying to <b>{replyTo.author.display_name}</b></span>
              <button type="button" onClick={() => setReplyTo(null)} className="underline">Cancel</button>
            </div>
          )}
          <div className="flex gap-2">
            <input
              aria-label="Write a comment"
              placeholder={replyTo ? `Reply to ${replyTo.author.display_name}…` : 'Write a comment…'}
              value={draft}
              onChange={e => setDraft(e.target.value)}
              maxLength={4000}
              className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm"
            />
            <button
              type="submit"
              disabled={!draft.trim() || createCommentMutation.isPending}
              className="rounded-xl bg-ink px-4 text-xs font-bold text-white disabled:opacity-50"
            >
              {createCommentMutation.isPending ? 'Sending…' : 'Reply'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

function PostCard({
  post,
  currentUserId,
  isStaff,
  isMuted,
  onUpgrade,
}: {
  post: Post
  currentUserId?: string
  isStaff: boolean
  isMuted: boolean
  onUpgrade: () => void
}) {
  const { showToast } = usePrototype()
  const queryClient = useQueryClient()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editDraft, setEditDraft] = useState(post.body ?? '')
  const [reporting, setReporting] = useState(false)

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['feed', post.community_id] }),
      queryClient.invalidateQueries({ queryKey: ['space-posts', post.community_id, post.space_id] }),
    ])
  }

  const reactMutation = useMutation({
    mutationFn: (kind: ReactionRequest['kind']) =>
      post.my_reaction === kind
        ? contentApi.unreactToPost(post.id)
        : contentApi.reactToPost(post.id, { kind }),
    onSuccess: invalidate,
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const updateMutation = useMutation({
    mutationFn: () => contentApi.updatePost(post.id, { body: editDraft.trim() }),
    onSuccess: async () => {
      setEditing(false)
      await invalidate()
      showToast('Post updated.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const deleteMutation = useMutation({
    mutationFn: () => contentApi.deletePost(post.id),
    onSuccess: async () => {
      await invalidate()
      showToast('Post deleted.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const isOwnPost = Boolean(currentUserId && post.author.id === currentUserId)
  const isLocked = post.locked || post.body === null

  return (
    <article className={`${card} p-4`}>
      <div className="flex items-center gap-3">
        <HexAvatar size={40} skin="#5A3A22" bg="#FDE7B8" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <b className="truncate">{post.author.display_name}</b>
            {post.author.username && <span className="text-xs text-muted">@{post.author.username}</span>}
            {post.pinned && (
              <span className="rounded-full bg-[#e9f0ff] px-2 py-0.5 text-[11px] font-bold text-[#1556c0]">
                Pinned
              </span>
            )}
            {post.status === 'held' && (
              <span className="rounded-full bg-[#fde7b8] px-2 py-0.5 text-[11px] font-bold text-[#6b4708]">
                Held · {post.held_reason || 'pending review'}
              </span>
            )}
          </div>
          <span className="text-xs text-[#666]">{formatRelativeTime(post.created_at)}</span>
        </div>
        {post.required_rank > 0 && (
          <span className="rounded-full bg-[#111] px-3 py-1 text-xs font-semibold text-white">
            Tier {post.required_rank}+
          </span>
        )}
      </div>

      {isLocked ? (
        <div className="mt-3 flex min-h-[155px] flex-col items-center justify-center gap-2 rounded-[16px] bg-[repeating-linear-gradient(135deg,#e9f0ff_0px,#e9f0ff_12px,#dce8fc_12px,#dce8fc_24px)] p-4 text-center">
          <Lock size={18} className="text-[#2563d7]" />
          <b>Members-only post (Tier {post.required_rank}+)</b>
          <button
            type="button"
            onClick={onUpgrade}
            className="rounded-full bg-[#367bf5] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_0_#285cba]"
          >
            Upgrade to unlock
          </button>
        </div>
      ) : editing ? (
        <form
          onSubmit={e => {
            e.preventDefault()
            if (!editDraft.trim()) return
            updateMutation.mutate()
          }}
          className="mt-3 space-y-2"
        >
          <textarea
            rows={3}
            required
            value={editDraft}
            onChange={e => setEditDraft(e.target.value)}
            className="w-full rounded-xl border border-line bg-page p-3 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-white"
            >
              {updateMutation.isPending ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full border border-line px-4 py-1.5 text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <p className="my-3 whitespace-pre-wrap text-[16px] leading-relaxed">{post.body}</p>
      )}

      {!isLocked && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {([
            ['heart', Heart],
            ['fire', Flame],
            ['hype', Sparkles],
          ] as const).map(([kind, Icon]) => {
            const active = post.my_reaction === kind
            return (
              <button
                key={kind}
                type="button"
                aria-label={`React with ${kind}`}
                disabled={reactMutation.isPending}
                onClick={() => reactMutation.mutate(kind)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  active ? 'border-accent bg-soft text-accent-deep' : 'border-[#dedede] text-[#444]'
                }`}
              >
                <Icon size={15} fill={kind === 'heart' && active ? 'currentColor' : 'none'} />
                {kind === 'heart' ? post.like_count : kind}
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => setCommentsOpen(open => !open)}
            className="flex items-center gap-1.5 rounded-full border border-[#dedede] px-3 py-1.5 text-xs font-semibold text-[#444]"
          >
            <MessageCircle size={15} />
            {post.comment_count}
          </button>

          <span className="flex-1" />

          {isOwnPost && !editing && (
            <button
              type="button"
              aria-label="Edit post"
              onClick={() => {
                setEditDraft(post.body ?? '')
                setEditing(true)
              }}
              className="grid size-8 place-items-center rounded-full text-muted hover:bg-page hover:text-ink"
            >
              <Pencil size={14} />
            </button>
          )}
          {(isOwnPost || isStaff) && (
            <button
              type="button"
              aria-label="Delete post"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
              className="grid size-8 place-items-center rounded-full text-muted hover:bg-page hover:text-destructive"
            >
              <Trash2 size={14} />
            </button>
          )}
          {!isOwnPost && (
            <button
              type="button"
              aria-label="Report post"
              onClick={() => setReporting(prev => !prev)}
              className="grid size-8 place-items-center rounded-full text-muted hover:bg-page hover:text-ink"
            >
              <Flag size={14} />
            </button>
          )}
        </div>
      )}

      {reporting && (
        <ReportForm
          targetType="post"
          targetId={post.id}
          onDone={() => setReporting(false)}
        />
      )}

      {commentsOpen && !isLocked && (
        <CommentsSection
          postId={post.id}
          communityId={post.community_id}
          spaceId={post.space_id}
          currentUserId={currentUserId}
          isStaff={isStaff}
          isMuted={isMuted}
        />
      )}
    </article>
  )
}

function PollCard({
  poll,
  canAdminPoll,
}: {
  poll: Poll
  canAdminPoll: boolean
}) {
  const { showToast } = usePrototype()
  const queryClient = useQueryClient()
  const [multiSelection, setMultiSelection] = useState<string[]>([])

  const voteMutation = useMutation({
    mutationFn: (optionIds: string[]) => contentApi.votePoll(poll.id, { option_ids: optionIds }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['polls', poll.community_id] })
      showToast('Vote recorded.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const endPollMutation = useMutation({
    mutationFn: () => contentApi.endPoll(poll.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['polls', poll.community_id] })
      showToast('Poll ended.')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const canVote = poll.can_vote && !poll.ended
  const totalVotes = poll.total_votes ?? 0

  return (
    <article className={`${card} p-4`}>
      <div className="flex items-center justify-between gap-2 text-xs text-muted">
        <span className="rounded-full bg-[#e9f0ff] px-3 py-1 font-semibold text-[#2563d7]">
          Poll · {poll.kind === 'multi' ? 'Multiple choice' : 'Single choice'}
        </span>
        <span>
          {poll.ended ? 'Ended' : `Ends ${new Date(poll.ends_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`}
        </span>
      </div>
      <h2 className="mt-3 font-semibold">{poll.question}</h2>

      <div className="mt-3 space-y-2">
        {poll.options.map(option => {
          const isVoted = poll.my_votes.includes(option.id)
          const isSelected = multiSelection.includes(option.id)
          const pct =
            poll.show_results && option.vote_count !== null && totalVotes > 0
              ? Math.round((option.vote_count / totalVotes) * 100)
              : null

          return (
            <button
              key={option.id}
              type="button"
              disabled={!canVote || voteMutation.isPending}
              aria-pressed={isVoted || isSelected}
              onClick={() => {
                if (!canVote) return
                if (poll.kind === 'single') {
                  voteMutation.mutate([option.id])
                } else {
                  setMultiSelection(prev =>
                    prev.includes(option.id) ? prev.filter(id => id !== option.id) : [...prev, option.id]
                  )
                }
              }}
              className={`relative block w-full overflow-hidden rounded-[17px] border px-4 py-3.5 text-left ${
                isVoted || isSelected ? 'border-accent font-semibold' : 'border-[#ddd]'
              } disabled:cursor-default`}
            >
              {pct !== null && (
                <span
                  className={`absolute inset-y-0 left-0 ${isVoted ? 'bg-[#dcf5e8]' : 'bg-[#e9f0ff]'}`}
                  style={{ width: `${pct}%` }}
                />
              )}
              <div className="relative flex justify-between gap-2">
                <span>{option.label}{isVoted ? ' ✓' : ''}</span>
                {pct !== null && <b>{pct}%</b>}
              </div>
            </button>
          )
        })}
      </div>

      {poll.kind === 'multi' && canVote && multiSelection.length > 0 && (
        <button
          type="button"
          disabled={voteMutation.isPending}
          onClick={() => voteMutation.mutate(multiSelection)}
          className="mt-3 rounded-full bg-accent px-4 py-2 text-xs font-bold text-white"
        >
          {voteMutation.isPending ? 'Submitting…' : 'Submit vote'}
        </button>
      )}

      <div className="mt-3 flex items-center justify-between text-xs text-[#666]">
        <span>
          {poll.total_votes !== null ? `${poll.total_votes} votes` : poll.results === 'on_end' ? 'Results shown when poll ends' : 'Vote to see results'}
        </span>
        {canAdminPoll && !poll.ended && (
          <button
            type="button"
            disabled={endPollMutation.isPending}
            onClick={() => endPollMutation.mutate()}
            className="font-bold text-destructive hover:underline"
          >
            End poll
          </button>
        )}
      </div>
    </article>
  )
}

function SpaceDetailView({
  space,
  communityId,
  communityName,
  currentUserId,
  isStaff,
  isMuted,
  onBack,
  onUpgrade,
}: {
  space: Space
  communityId: string
  communityName: string
  currentUserId?: string
  isStaff: boolean
  isMuted: boolean
  onBack: () => void
  onUpgrade: () => void
}) {
  const { showToast } = usePrototype()
  const queryClient = useQueryClient()
  const [draft, setDraft] = useState('')
  const [postError, setPostError] = useState('')

  const spaceFeedQuery = useInfiniteQuery({
    queryKey: ['space-posts', communityId, space.id],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => contentApi.listSpacePosts(communityId, space.id, { limit: 20, cursor: pageParam }),
    getNextPageParam: last => last.next_cursor || undefined,
  })

  const createPostMutation = useMutation({
    mutationFn: () => contentApi.createPost(communityId, space.id, { body: draft.trim() }),
    onSuccess: async post => {
      setDraft('')
      setPostError('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['space-posts', communityId, space.id] }),
        queryClient.invalidateQueries({ queryKey: ['feed', communityId] }),
      ])
      if (post.status === 'held') {
        showToast('Your post was held for moderator review before appearing.')
      } else {
        showToast(`Posted to ${space.name}`)
      }
    },
    onError: error => setPostError(getApiErrorMessage(error)),
  })

  const canPost = !isMuted && (space.post_policy === 'members' || isStaff)
  const posts = spaceFeedQuery.data?.pages.flatMap(p => p.data) ?? []
  const pinned = spaceFeedQuery.data?.pages[0]?.pinned ?? []

  return (
    <div className="space-y-[18px] px-[18px] pb-8 pt-4">
      <div className="flex items-center gap-3">
        <Back onClick={onBack} label={`Back to ${communityName}`} />
        <div>
          <h1 className="text-xl font-semibold">{space.name}</h1>
          <p className="text-[14px] leading-5 text-[#666]">{communityName}{space.description ? ` · ${space.description}` : ''}</p>
        </div>
      </div>

      {canPost ? (
        <form
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault()
            if (!draft.trim()) return
            createPostMutation.mutate()
          }}
          className={`${card} p-4`}
        >
          <div className="flex items-start gap-3">
            <HexAvatar size={36} skin={skins[2]} bg={backgrounds[2]} />
            <textarea
              aria-label={`Share something in ${space.name}`}
              placeholder={`Share something in ${space.name}`}
              value={draft}
              onChange={e => setDraft(e.target.value)}
              maxLength={10000}
              className="h-[84px] min-w-0 flex-1 resize-none rounded-[18px] border border-[#dedede] p-4 outline-none placeholder:text-[#888]"
            />
          </div>
          {postError && <p role="alert" className="mt-2 text-xs font-semibold text-destructive">{postError}</p>}
          <div className="mt-3 flex items-center justify-end">
            <button
              type="submit"
              disabled={!draft.trim() || createPostMutation.isPending}
              className="rounded-full bg-[#367bf5] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_0_#285cba] disabled:opacity-50"
            >
              {createPostMutation.isPending ? 'Posting…' : 'Post'}
            </button>
          </div>
        </form>
      ) : (
        <div className={`${card} p-4 text-xs text-muted`}>
          {isMuted ? 'You are muted in this community and cannot post right now.' : 'Only community staff can post in this space.'}
        </div>
      )}

      {spaceFeedQuery.isLoading ? (
        <div className={`${card} p-6 text-center text-sm text-muted`}>Loading posts…</div>
      ) : spaceFeedQuery.isError ? (
        <div className={`${card} space-y-2 p-6 text-center`}>
          <p className="text-sm text-destructive">{getApiErrorMessage(spaceFeedQuery.error)}</p>
          <button type="button" onClick={() => spaceFeedQuery.refetch()} className="text-sm font-bold underline">Retry</button>
        </div>
      ) : pinned.length === 0 && posts.length === 0 ? (
        <div className={`${card} p-6 text-center text-sm text-muted`}>No posts in {space.name} yet.</div>
      ) : (
        <div className="space-y-[18px]">
          {pinned.map(post => (
            <PostCard
              key={`pinned-${post.id}`}
              post={post}
              currentUserId={currentUserId}
              isStaff={isStaff}
              isMuted={isMuted}
              onUpgrade={onUpgrade}
            />
          ))}
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={currentUserId}
              isStaff={isStaff}
              isMuted={isMuted}
              onUpgrade={onUpgrade}
            />
          ))}
          {spaceFeedQuery.hasNextPage && (
            <button
              type="button"
              disabled={spaceFeedQuery.isFetchingNextPage}
              onClick={() => spaceFeedQuery.fetchNextPage()}
              className="w-full rounded-full border border-line bg-surface py-3 text-sm font-bold"
            >
              {spaceFeedQuery.isFetchingNextPage ? 'Loading more…' : 'Load more posts'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function GuestHivePreview({
  slug,
  data,
  isAuthenticated,
}: {
  slug: string
  data: PublicCommunity
  isAuthenticated: boolean
}) {
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<'Posts' | 'Tiers' | 'Rules' | 'About'>('Posts')
  const [agreedRules, setAgreedRules] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [joinError, setJoinError] = useState('')
  const { community, tiers, rules, join_questions, viewer } = data

  const orderedTiers = [...tiers].sort((a, b) => a.rank - b.rank)
  const paidTiers = orderedTiers.filter(t => !t.is_free && t.prices.length > 0)

  const joinMutation = useMutation({
    mutationFn: async () => {
      if (rules.length > 0 && !agreedRules) {
        throw new Error('Agree to the community rules first.')
      }
      if (join_questions.some(q => !(answers[q] || '').trim())) {
        throw new Error('Please answer all join questions.')
      }
      return membershipApi.joinCommunity(community.id, {
        ...(rules.length > 0 ? { agreed_rules: agreedRules } : {}),
        ...(join_questions.length > 0 ? { answers } : {}),
      })
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['public-community', slug] }),
        queryClient.invalidateQueries({ queryKey: ['membership', community.id] }),
        queryClient.invalidateQueries({ queryKey: ['my-communities'] }),
      ])
    },
    onError: error => {
      setJoinError(
        isApiError(error) && error.code === 'rules_required'
          ? 'Please agree to the community rules first.'
          : isApiError(error) && error.code === 'answers_required'
            ? 'Please answer all join questions.'
            : getApiErrorMessage(error)
      )
    },
  })

  return (
    <div className="mx-auto w-full max-w-[820px] px-4 pb-8 pt-4 md:px-8 md:pt-8">
      <div className="relative h-[112px] rounded-[22px] bg-gradient-to-br from-[#5A3A22] to-[#3A7DF6]">
        <div className="absolute -bottom-7 left-4 rounded-full border-4 border-page">
          <HexAvatar size={68} skin="#5A3A22" bg="#FDE7B8" />
        </div>
      </div>
      <div className="mt-9">
        <h1 className="text-[22px] font-extrabold">{community.name}</h1>
        <p className="mt-1 text-[14px] capitalize text-muted">
          {community.category} · {community.member_count.toLocaleString()} {community.member_word}
        </p>

        {isAuthenticated && (rules.length > 0 || join_questions.length > 0) && (
          <div className="mt-4 space-y-2 rounded-[18px] border border-line bg-surface p-3.5 text-sm">
            {rules.length > 0 && (
              <>
                <div className="flex items-center gap-1.5 text-xs font-bold"><Shield size={14} /> Rules</div>
                <ol className="list-decimal list-inside space-y-1 text-xs text-muted">
                  {rules.map((r, i) => <li key={i}>{r}</li>)}
                </ol>
                <label className="flex items-center gap-2 pt-1 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={agreedRules}
                    onChange={e => { setAgreedRules(e.target.checked); setJoinError('') }}
                    className="size-4 accent-[var(--accent)]"
                  />
                  I agree to the community rules
                </label>
              </>
            )}
            {join_questions.map(q => (
              <label key={q} className="block text-xs font-semibold">
                {q}
                <input
                  value={answers[q] ?? ''}
                  onChange={e => { setAnswers(prev => ({ ...prev, [q]: e.target.value })); setJoinError('') }}
                  className="mt-1 h-9 w-full rounded-lg border border-line bg-page px-2.5 text-xs font-normal"
                />
              </label>
            ))}
          </div>
        )}

        {joinError && <p role="alert" className="mt-3 text-xs font-semibold text-destructive">{joinError}</p>}

        <div className="mt-4 grid grid-cols-2 gap-3">
          {isAuthenticated ? (
            <button
              type="button"
              disabled={joinMutation.isPending}
              onClick={() => joinMutation.mutate()}
              className="rounded-full bg-accent px-4 py-3 text-center text-[15px] font-bold text-white shadow-[0_4px_0_var(--accent-deep)] disabled:opacity-60"
            >
              {joinMutation.isPending ? 'Joining…' : 'Join free'}
            </button>
          ) : (
            <Link
              href={`/login?next=${encodeURIComponent(`/${slug}/hive`)}`}
              className="rounded-full bg-accent px-4 py-3 text-center text-[15px] font-bold text-white shadow-[0_4px_0_var(--accent-deep)]"
            >
              Join free
            </Link>
          )}
          {paidTiers.length > 0 ? (
            <MembershipSheet
              community={community}
              tiers={orderedTiers}
              viewer={viewer}
              rules={rules}
              joinQuestions={join_questions}
              trigger={
                <button
                  type="button"
                  className="rounded-full border border-ink bg-surface px-4 py-3 text-center text-[15px] font-semibold shadow-[0_4px_0_var(--ink)]"
                >
                  {paidTiers[0].name}
                </button>
              }
            />
          ) : (
            <Link
              href={`/${slug}/community`}
              className="rounded-full border border-ink bg-surface px-4 py-3 text-center text-[15px] font-semibold shadow-[0_4px_0_var(--ink)]"
            >
              View tiers
            </Link>
          )}
        </div>
      </div>

      <div role="tablist" aria-label="Community sections" className="mt-4 flex h-12 items-stretch gap-6 border-b border-line">
        {(['Posts', 'Tiers', 'Rules', 'About'] as const).map(item => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            onClick={() => setTab(item)}
            className={`border-b-2 px-1 text-[14px] ${tab === item ? 'border-ink font-bold text-ink' : 'border-transparent text-muted'}`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="space-y-3 pt-3">
        {tab === 'Posts' && (
          <section className="relative flex min-h-[190px] flex-col items-center justify-center overflow-hidden rounded-[22px] border border-line bg-surface px-4 text-center">
            <Lock size={20} />
            <b className="mt-2 text-[15px]">Join {community.name} to view the feed</b>
            <p className="mt-1 text-[13px] text-muted">
              Chat with {community.member_count.toLocaleString()} {community.member_word}, vote in polls, and browse spaces.
            </p>
          </section>
        )}
        {tab === 'Tiers' && (
          <div className="space-y-3">
            {orderedTiers.map(tier => (
              <div key={tier.id} className="rounded-[22px] border border-line bg-surface p-4">
                <div className="flex items-center justify-between">
                  <b>{tier.name}</b>
                  <span className="text-sm font-bold">
                    {tier.is_free ? 'Free' : tier.prices[0] ? `${tier.prices[0].price.display}/${tier.prices[0].interval}` : 'Paid'}
                  </span>
                </div>
                {tier.perks.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-muted">
                    {tier.perks.map(p => <li key={p}>• {p}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
        {tab === 'Rules' && (
          <section className="rounded-[22px] border border-line bg-surface p-4">
            {rules.length > 0 ? (
              <ol className="list-decimal list-inside space-y-1.5 text-sm">
                {rules.map((r, i) => <li key={i}>{r}</li>)}
              </ol>
            ) : (
              <p className="text-sm text-muted">No custom rules posted yet.</p>
            )}
          </section>
        )}
        {tab === 'About' && (
          <section className="rounded-[22px] border border-line bg-surface p-4">
            <p className="text-[15px] leading-6">{community.about || community.tagline || `${community.name} on Hive.`}</p>
            <div className="mt-4 divide-y divide-line text-[14px]">
              <div className="flex justify-between py-3"><span className="text-muted">Members</span><b>{community.member_count.toLocaleString()}</b></div>
              {community.city && <div className="flex justify-between py-3"><span className="text-muted">City</span><b>{community.city}</b></div>}
              <div className="flex justify-between py-3"><span className="text-muted">Visibility</span><b className="capitalize">{community.visibility}</b></div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function HiveContent({ params }: { params: Promise<{ artisteSlug: string }> }) {
  const { artisteSlug } = use(params)
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const returnTo = searchParams.get('returnTo')
  const { user, isAuthenticated, isLoading: authLoading } = useHiveAuth()
  const { showToast } = usePrototype()

  const [screen, setScreen] = useState<'home' | 'editor' | 'space'>(searchParams.get('editAvatar') === '1' ? 'editor' : 'home')
  const [selectedSpaceId, setSelectedSpaceId] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('Feed')
  const [welcome, setWelcome] = useState(true)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [rsvp, setRsvp] = useState(false)

  const publicQuery = useQuery({
    queryKey: ['public-community', artisteSlug],
    queryFn: () => communitiesApi.getCommunityBySlug(artisteSlug),
  })

  const cid = publicQuery.data?.community.id
  const isMember = Boolean(isAuthenticated && publicQuery.data?.viewer?.is_member)

  const membershipQuery = useQuery({
    queryKey: ['membership', cid],
    queryFn: () => membershipApi.getMembership(cid!),
    enabled: Boolean(cid && isMember),
  })

  const spacesQuery = useQuery({
    queryKey: ['spaces', cid],
    queryFn: () => contentApi.listSpaces(cid!),
    enabled: Boolean(cid && isMember),
  })

  const pollsQuery = useQuery({
    queryKey: ['polls', cid],
    queryFn: () => contentApi.listPolls(cid!),
    enabled: Boolean(cid && isMember),
  })

  const feedQuery = useInfiniteQuery({
    queryKey: ['feed', cid],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => contentApi.getFeed(cid!, { limit: 20, cursor: pageParam }),
    getNextPageParam: last => last.next_cursor || undefined,
    enabled: Boolean(cid && isMember),
  })

  const leaveMutation = useMutation({
    mutationFn: () => membershipApi.leaveCommunity(cid!),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['public-community', artisteSlug] }),
        queryClient.invalidateQueries({ queryKey: ['my-communities'] }),
      ])
      showToast('Left community.')
      router.push('/home')
    },
    onError: error => showToast(getApiErrorMessage(error)),
  })

  const orderedSpaces = useMemo(
    () => [...(spacesQuery.data?.data ?? [])].sort((a, b) => a.position - b.position),
    [spacesQuery.data]
  )
  const activeSpace = orderedSpaces.find(s => s.id === selectedSpaceId) ?? null

  if (publicQuery.isLoading || authLoading) {
    return <div className="px-[18px] py-16 text-center text-sm text-muted">Loading community…</div>
  }

  if (publicQuery.isError || !publicQuery.data) {
    return (
      <div className="mx-auto max-w-[480px] space-y-4 px-[18px] py-16 text-center">
        <h1 className="text-2xl font-bold">Community unavailable</h1>
        <p className="text-sm text-muted">
          {publicQuery.error ? getApiErrorMessage(publicQuery.error) : 'This community could not be found.'}
        </p>
        <div className="flex justify-center gap-2">
          <Link href="/discover" className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold">Discover</Link>
          <button type="button" onClick={() => publicQuery.refetch()} className="rounded-full bg-accent px-4 py-2 text-sm font-bold text-white">Retry</button>
        </div>
      </div>
    )
  }

  const { community, tiers, theme, rules, join_questions, viewer } = publicQuery.data
  const cssVars = themeToCssVars(theme)
  const orderedTiers = [...tiers].sort((a, b) => a.rank - b.rank)
  const paidTiers = orderedTiers.filter(t => !t.is_free && t.prices.length > 0)

  const refreshAllCommunityQueries = async () => {
    if (!cid) return
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['public-community', artisteSlug] }),
      queryClient.invalidateQueries({ queryKey: ['membership', cid] }),
      queryClient.invalidateQueries({ queryKey: ['spaces', cid] }),
      queryClient.invalidateQueries({ queryKey: ['feed', cid] }),
      queryClient.invalidateQueries({ queryKey: ['polls', cid] }),
      queryClient.invalidateQueries({ queryKey: ['space-posts', cid] }),
    ])
  }

  if (!isMember) {
    return (
      <div style={cssVars}>
        <GuestHivePreview slug={artisteSlug} data={publicQuery.data} isAuthenticated={isAuthenticated} />
      </div>
    )
  }

  if (screen === 'editor') {
    return (
      <div style={cssVars}>
        <AvatarEditor
          community={community.name}
          onBack={() => returnTo === 'settings' ? router.push('/profile?settings=1') : returnTo === 'profile' ? router.push('/profile') : setScreen('home')}
          onSave={() => {
            showToast('Avatar saved')
            if (returnTo === 'settings') router.push('/profile?settings=1')
            else if (returnTo === 'profile') router.push('/profile')
            else setScreen('home')
          }}
        />
      </div>
    )
  }

  const membership = membershipQuery.data
  const isStaff = Boolean(viewer?.role && ['owner', 'admin', 'moderator'].includes(viewer.role))
  const canAdminPoll = Boolean(viewer?.role && ['owner', 'admin'].includes(viewer.role))
  const isMuted = membership?.status === 'muted'

  if (screen === 'space' && activeSpace && cid) {
    return (
      <div style={cssVars}>
        <SpaceDetailView
          space={activeSpace}
          communityId={cid}
          communityName={community.name}
          currentUserId={user?.id}
          isStaff={isStaff}
          isMuted={isMuted}
          onBack={() => setScreen('home')}
          onUpgrade={() => setUpgradeOpen(true)}
        />
        <MembershipSheet
          community={community}
          tiers={orderedTiers}
          viewer={viewer}
          rules={rules}
          joinQuestions={join_questions}
          onSubscribed={refreshAllCommunityQueries}
          open={upgradeOpen}
          onOpenChange={setUpgradeOpen}
        />
      </div>
    )
  }

  const pinnedPosts = feedQuery.data?.pages[0]?.pinned ?? []
  const feedPosts = feedQuery.data?.pages.flatMap(p => p.data) ?? []
  const polls = pollsQuery.data?.data ?? []
  const goPoll = () => {
    setTab('Feed')
    requestAnimationFrame(() => setTimeout(() => document.getElementById('community-poll')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50))
  }

  return (
    <div style={cssVars} className="px-[18px] pb-8">
      <div className="relative -mx-[18px] h-[130px] overflow-hidden bg-[#394150]">
        <svg viewBox="0 0 390 130" preserveAspectRatio="xMidYMid slice" className="absolute size-full" aria-hidden="true">
          <rect width="390" height="130" fill="#394150" />
          {Array.from({ length: 30 }, (_, i) => {
            const x = (i % 9) * 52 + (Math.floor(i / 9) % 2 ? 26 : 0) - 15
            const y = Math.floor(i / 9) * 44 + 6
            return <polygon key={i} points={`${x},${y + 12} ${x + 20},${y} ${x + 40},${y + 12} ${x + 40},${y + 34} ${x + 20},${y + 46} ${x},${y + 34}`} fill="none" stroke={i % 5 === 0 ? '#F5A524' : '#B4AA95'} strokeWidth="2" opacity=".8" />
          })}
        </svg>
        <Link href="/home" aria-label="Back to home" className="absolute left-[18px] top-2 grid size-14 place-items-center rounded-full bg-white">
          <ChevronLeft size={24} />
        </Link>
        {viewer?.role && (
          <span className="absolute right-[18px] top-4 rounded-full bg-[#e9f0ff] px-3 py-1 text-xs font-bold capitalize text-[#1556c0]">
            {viewer.role}
          </span>
        )}
      </div>

      <div className="relative -mt-[40px] flex items-end justify-between">
        <span className="rounded-[30px] bg-[#f4f4f4] p-2">
          <HexAvatar size={80} skin={skins[0]} bg={backgrounds[1]} />
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#e9f0ff] px-3 py-1 text-sm text-[#1556c0]">
            {membership?.tier.name ?? 'Member'}
          </span>
          {paidTiers.length > 0 && (membership?.tier.rank ?? 0) === 0 && (
            <button
              type="button"
              onClick={() => setUpgradeOpen(true)}
              className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-white"
            >
              Upgrade
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 flex items-start justify-between gap-2">
        <div>
          <h1 className="text-[24px] font-semibold">{community.name}</h1>
          <p className="mt-1 text-[15px] capitalize text-[#666]">
            {community.category} · {community.member_count.toLocaleString()} {community.member_word}
          </p>
        </div>
        {viewer?.role !== 'owner' && (
          <button
            type="button"
            disabled={leaveMutation.isPending}
            onClick={() => leaveMutation.mutate()}
            className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-muted hover:text-destructive"
          >
            {leaveMutation.isPending ? 'Leaving…' : 'Leave'}
          </button>
        )}
      </div>

      {isMuted && (
        <div role="alert" className="mt-4 rounded-[18px] border border-honey/40 bg-honey-soft p-3 text-xs font-semibold text-[#6b4708]">
          Your account is currently muted in {community.name}. You can read posts, but posting and commenting are paused.
        </div>
      )}

      {welcome && (
        <div className="mt-8 rounded-[24px] border border-[#f0cb79] bg-[#fde7b8] p-[18px]">
          <div className="flex items-start gap-3">
            <Star size={21} className="mt-1 shrink-0 text-[#b37b13]" />
            <div className="flex-1">
              <b className="text-[18px]">Welcome to {community.name}</b>
              <p className="text-[15px] leading-[22px]">{community.tagline || community.about || 'Glad to have you here.'}</p>
            </div>
            <button type="button" aria-label="Close welcome note" onClick={() => setWelcome(false)}><X size={19} /></button>
          </div>
          <b className="mt-3 block text-[15px]">Start here</b>
          <div className="mt-3 overflow-hidden rounded-[18px] bg-white/55 px-3">
            {([
              ['Set your avatar', () => setScreen('editor')],
              ['Explore community spaces', () => setTab('Spaces')],
              ...(polls.length > 0 ? [['Vote in the latest poll', goPoll] as const] : []),
            ] as const).map(([label, action]) => (
              <button key={label} type="button" onClick={action} className="flex h-[55px] w-full items-center gap-3 border-b border-[#edca86] text-left last:border-0">
                <span className="size-[27px] rounded-full border-2 border-[#e0a42f]" />
                <span className="flex-1">{label}</span>
                <ChevronRight size={21} className="text-[#666]" />
              </button>
            ))}
          </div>
        </div>
      )}

      {membership && (
        <div className="mt-[18px] rounded-[24px] bg-[#111] p-[18px] text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[14px] text-white/70">Your spot in {community.name}</p>
              <b className="text-[20px]">Level {membership.level} · {membership.tier.name}</b>
            </div>
            <span className="rounded-full bg-[#fde7b8] px-3 py-1 text-sm font-semibold text-[#6b4708]">
              {membership.streak_days}d streak
            </span>
          </div>
          <div className="my-4 h-[11px] rounded-full bg-[#333]">
            <div className="h-full rounded-full bg-[#f5a524]" style={{ width: `${Math.min(100, Math.max(10, membership.xp % 100))}%` }} />
          </div>
          <p className="text-[15px] text-white/70">{membership.xp.toLocaleString()} XP total</p>
        </div>
      )}

      <nav aria-label="Community sections" className="mt-[18px] flex gap-5 overflow-x-auto border-b border-[#ddd]">
        {tabs.map(item => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`shrink-0 border-b-[3px] pb-3 text-[16px] ${tab === item ? 'border-[#111] font-semibold' : 'border-transparent font-semibold text-[#666]'}`}
          >
            {item}
          </button>
        ))}
      </nav>

      <div className="mt-[18px] space-y-[18px]">
        {tab === 'Feed' && (
          <>
            {polls.map((poll, idx) => (
              <div key={poll.id} id={idx === 0 ? 'community-poll' : undefined} className="scroll-mt-24">
                <PollCard poll={poll} canAdminPoll={canAdminPoll} />
              </div>
            ))}

            {feedQuery.isLoading ? (
              <div className={`${card} p-6 text-center text-sm text-muted`}>Loading feed…</div>
            ) : feedQuery.isError ? (
              <div className={`${card} space-y-2 p-6 text-center`}>
                <p className="text-sm text-destructive">{getApiErrorMessage(feedQuery.error)}</p>
                <button type="button" onClick={() => feedQuery.refetch()} className="text-sm font-bold underline">Retry</button>
              </div>
            ) : pinnedPosts.length === 0 && feedPosts.length === 0 && polls.length === 0 ? (
              <div className={`${card} p-6 text-center text-sm text-muted`}>
                No posts in {community.name} yet. Open a space to share the first post!
              </div>
            ) : (
              <>
                {pinnedPosts.map(post => (
                  <PostCard
                    key={`pin-${post.id}`}
                    post={post}
                    currentUserId={user?.id}
                    isStaff={isStaff}
                    isMuted={isMuted}
                    onUpgrade={() => setUpgradeOpen(true)}
                  />
                ))}
                {feedPosts.map(post => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserId={user?.id}
                    isStaff={isStaff}
                    isMuted={isMuted}
                    onUpgrade={() => setUpgradeOpen(true)}
                  />
                ))}
                {feedQuery.hasNextPage && (
                  <button
                    type="button"
                    disabled={feedQuery.isFetchingNextPage}
                    onClick={() => feedQuery.fetchNextPage()}
                    className="w-full rounded-full border border-line bg-surface py-3 text-sm font-bold"
                  >
                    {feedQuery.isFetchingNextPage ? 'Loading more…' : 'Load more'}
                  </button>
                )}
              </>
            )}
          </>
        )}

        {tab === 'Spaces' && (
          spacesQuery.isLoading ? (
            <div className={`${card} p-6 text-center text-sm text-muted`}>Loading spaces…</div>
          ) : spacesQuery.isError ? (
            <div className={`${card} space-y-2 p-6 text-center`}>
              <p className="text-sm text-destructive">{getApiErrorMessage(spacesQuery.error)}</p>
              <button type="button" onClick={() => spacesQuery.refetch()} className="text-sm font-bold underline">Retry</button>
            </div>
          ) : orderedSpaces.length === 0 ? (
            <div className={`${card} p-6 text-center text-sm text-muted`}>No spaces created yet.</div>
          ) : (
            orderedSpaces.map(space => (
              <button
                key={space.id}
                type="button"
                onClick={() => {
                  if (space.locked) {
                    setUpgradeOpen(true)
                  } else {
                    setSelectedSpaceId(space.id)
                    setScreen('space')
                  }
                }}
                className={`${card} flex w-full items-center gap-3 p-4 text-left`}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#e9f0ff] text-[#367bf5]">
                  {space.locked ? <Lock size={19} /> : <MessageCircle size={19} />}
                </span>
                <span className="min-w-0 flex-1">
                  <b>{space.name}</b>
                  <span className="block text-sm text-[#666]">{space.description || `${space.type} space`}</span>
                </span>
                <span className="shrink-0 rounded-full bg-[#e9f0ff] px-2 py-1 text-xs text-[#2563d7]">
                  {space.locked ? `Tier ${space.min_tier_rank}+` : space.type}
                </span>
              </button>
            ))
          )
        )}

        {tab === 'Store' && (
          <div className={`${card} p-6 text-center space-y-2`}>
            <b>{community.name} Store</b>
            <p className="text-sm text-muted">Digital drops and merchandise for {community.name} will appear here.</p>
          </div>
        )}

        {tab === 'Classes' && (
          <div className={`${card} p-6 text-center space-y-2`}>
            <b>{community.name} Classroom</b>
            <p className="text-sm text-muted">Courses and masterclasses will appear here.</p>
          </div>
        )}

        {tab === 'Lives' && (
          <>
            <div className={`${card} border-2 border-[#367bf5] p-4`}>
              <span className="rounded-full bg-[#fce0e1] px-3 py-1 text-sm text-red-700">Upcoming</span>
              <h2 className="mt-4 font-semibold">{community.name} live session</h2>
              <p className="my-3 text-sm text-[#666]">Community live sessions &amp; Q&amp;As</p>
              <button type="button" onClick={() => setRsvp(!rsvp)} className="w-full rounded-full bg-[#367bf5] py-3 text-white shadow-[0_4px_0_#285cba]">
                {rsvp ? '✓ Going' : 'RSVP'}
              </button>
            </div>
            <b className="block text-sm uppercase text-[#666]">Replays</b>
            {['Live replay #1', 'Behind the scenes'].map((name, index) => (
              <button key={name} type="button" onClick={() => showToast(`Playing replay: ${name}`)} className={`${card} flex w-full items-center gap-3 p-4 text-left`}>
                <span className="size-16 shrink-0 overflow-hidden rounded-2xl"><CoverArt seed={[9, 6][index]} title="REPLAY" artist={community.name} /></span>
                <span className="flex-1"><b>{name}</b><span className="block text-sm text-[#666]">{['1h 12m', '38m'][index]}</span></span>
                <Play size={20} />
              </button>
            ))}
          </>
        )}

        {tab === 'People' && (
          <div className={`${card} p-4 space-y-2`}>
            <b>{community.member_count.toLocaleString()} {community.member_word}</b>
            <p className="text-sm text-[#666]">
              You are on <b>{membership?.tier.name ?? 'Free'}</b> · Level {membership?.level ?? 1} ({membership?.xp ?? 0} XP).
            </p>
            {paidTiers.length > 0 && (
              <button type="button" onClick={() => setUpgradeOpen(true)} className="mt-2 rounded-full bg-accent px-4 py-2 text-xs font-bold text-white">
                Explore membership tiers
              </button>
            )}
          </div>
        )}
      </div>

      <MembershipSheet
        community={community}
        tiers={orderedTiers}
        viewer={viewer}
        rules={rules}
        joinQuestions={join_questions}
        onSubscribed={refreshAllCommunityQueries}
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
      />
    </div>
  )
}

export default function HivePage({ params }: { params: Promise<{ artisteSlug: string }> }) {
  return (
    <Suspense fallback={null}>
      <HiveContent params={params} />
    </Suspense>
  )
}
