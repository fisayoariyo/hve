'use client'

import Image from 'next/image'
import { Heart, MessageCircle, Pin, Megaphone, MessageSquare, Music, ThumbsUp } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface PostCardProps {
  post: { id: string; author: string; authorImage: string; content: string; timestamp: string; likes: number; comments: number; type: string; isPinned: boolean }
}

const TYPE_ICONS: Record<string, any> = { announcement: Megaphone, discussion: MessageSquare, feedback: Music, event: ThumbsUp }

export function CommunityPostCard({ post }: PostCardProps) {
  const [liked, setLiked] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [draft, setDraft] = useState('')
  const [comments, setComments] = useState<{ id: string; text: string }[]>([])
  const commentsId = useId()
  const Icon = TYPE_ICONS[post?.type ?? 'discussion'] ?? MessageSquare

  function addComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    const comment = { id: crypto.randomUUID(), text }
    setComments(current => [...current, comment])
    setDraft('')
  }

  return (
    <div className={`bg-card rounded-xl p-4 border border-border/50 ${post?.isPinned ? 'border-primary/30' : ''}`}>
      {post?.isPinned && <div className="flex items-center gap-1 text-xs text-primary mb-2"><Pin size={12} /> Pinned</div>}
      <div className="flex items-start gap-3">
        <div className="relative w-9 h-9 rounded-full overflow-hidden flex-shrink-0 bg-muted">
          {post.authorImage ? (
            <Image src={post.authorImage} alt="" fill className="object-cover" />
          ) : (
            <span aria-hidden="true" className="grid h-full place-items-center text-sm font-semibold">{post.author.charAt(0)}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{post?.author ?? ''}</span>
            <span className="text-xs text-muted-foreground">{post?.timestamp ?? ''}</span>
            <Icon size={12} className="text-muted-foreground" />
          </div>
          <p className="text-sm mt-1 text-secondary-foreground">{post?.content ?? ''}</p>
          <div className="flex items-center gap-4 mt-3">
            <button type="button" aria-pressed={liked} aria-label="Like post" onClick={() => setLiked(value => !value)} className={`flex items-center gap-1 text-xs transition-colors ${liked ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
              <Heart size={14} fill={liked ? 'currentColor' : 'none'} /> {post.likes + Number(liked)}
            </button>
            <button type="button" aria-label="Comments" aria-expanded={showComments} aria-controls={commentsId} onClick={() => setShowComments(value => !value)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <MessageCircle size={14} /> {post.comments + comments.length}
            </button>
          </div>
          <div id={commentsId} hidden={!showComments} className="mt-3 space-y-3">
            {comments.length > 0 && (
              <ul className="space-y-2">
                {comments.map(comment => <li key={comment.id} className="break-words text-sm"><strong>You</strong> {comment.text}</li>)}
              </ul>
            )}
            <form onSubmit={addComment} className="flex gap-2">
              <Input aria-label="New comment" placeholder="Write a comment..." value={draft} onChange={event => setDraft(event.target.value)} />
              <Button type="submit" size="sm" disabled={!draft.trim()}>Comment</Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
