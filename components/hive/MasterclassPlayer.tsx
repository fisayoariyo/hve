'use client'

import React, { useState, type FormEvent } from 'react'
import { Share2 } from 'lucide-react'
import { usePrototype } from '@/lib/prototype-state'
import { CoverArt, HexAvatar, ProtoIcon } from './PrototypeSVGs'

interface LessonItem {
  id: number
  title: string
  duration: string
}

interface ModuleItem {
  name: string
  lessons: LessonItem[]
}

type CourseTab = 'lessons' | 'resources' | 'discussion' | 'notes'
type CourseComment = { name: string; text: string; creator?: boolean }

const MODULES: ModuleItem[] = [
  {
    name: 'Foundations',
    lessons: [
      { id: 0, title: 'Welcome and setup', duration: '6 min' },
      { id: 1, title: 'Choosing your kick', duration: '12 min' },
    ],
  },
  {
    name: 'Building the kit',
    lessons: [
      { id: 2, title: 'Layering snares', duration: '14 min' },
      { id: 3, title: 'Bus compression', duration: '16 min' },
    ],
  },
  {
    name: 'Finishing',
    lessons: [
      { id: 4, title: 'Saturation and glue', duration: '11 min' },
      { id: 5, title: 'Final mix check', duration: '9 min' },
    ],
  },
]

const QUIZ_OPTIONS = [
  'Makes the drums louder only',
  'Glues the drum hits together',
  'Removes low end',
]

export function MasterclassPlayer({ onBack }: { onBack?: () => void }) {
  const { state, completeLesson, selectLesson, answerMasterclassQuiz, awardXp, setScreen, showToast, openModal } = usePrototype()
  const [speed, setSpeed] = useState<'1x' | '1.25x' | '1.5x' | '2x'>('1x')
  const [captionsOn, setCaptionsOn] = useState(false)
  const [transcriptOn, setTranscriptOn] = useState(false)
  const [audioOnly, setAudioOnly] = useState(false)
  const [activeTab, setActiveTab] = useState<CourseTab>('lessons')
  const [comments, setComments] = useState<CourseComment[]>([
    { name: 'Tolu', text: '08:20 is the key part. Rewatch it.' },
    { name: 'Ayo Halo', text: 'Exactly. Then try it on your own loop.', creator: true },
  ])
  const [commentDraft, setCommentDraft] = useState('')
  const [discussionDraft, setDiscussionDraft] = useState('')
  const [questionPosted, setQuestionPosted] = useState(false)
  const [notes, setNotes] = useState([
    { time: '02:14', text: 'Layer the clap 10ms after the snare' },
    { time: '07:40', text: 'Parallel bus: blend 30%' },
  ])
  const [noteDraft, setNoteDraft] = useState('')
  const [assignmentStatus, setAssignmentStatus] = useState<0 | 1 | 2>(0)
  const [rsvp, setRsvp] = useState(false)

  const allLessons = MODULES.flatMap(module => module.lessons)
  const current = allLessons[state.currentLesson] || allLessons[0]
  const next = allLessons[state.currentLesson + 1]
  const isDone = state.completedLessons.includes(current.id)
  const progressPercent = Math.round((state.completedLessons.length / allLessons.length) * 100)
  const courseXp = state.completedLessons.length * 30 + (state.quizAnswer === 1 ? 50 : 0)
  const commentCount = 12 + comments.length - 2
  const isFinishedAll = progressPercent === 100

  const handleNextSpeed = () => {
    const speeds: ('1x' | '1.25x' | '1.5x' | '2x')[] = ['1x', '1.25x', '1.5x', '2x']
    setSpeed(speeds[(speeds.indexOf(speed) + 1) % speeds.length])
  }

  const canInteract = (offlineMessage: string) => {
    if (state.x.guest) {
      openModal('account')
      return false
    }
    if (state.x.offline) {
      showToast(offlineMessage)
      return false
    }
    return true
  }

  const submitComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canInteract('No internet connection. Your comment was not posted.')) return
    const text = commentDraft.trim()
    if (!text) {
      showToast('Write a comment first.')
      return
    }
    setComments(current => [{ name: 'Tobi', text }, ...current])
    setCommentDraft('')
    awardXp(10)
    showToast('Comment posted · +10 XP')
  }

  const submitQuestion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canInteract('No internet connection. Your question was not posted.')) return
    if (!discussionDraft.trim()) {
      showToast('Write a question first.')
      return
    }
    setQuestionPosted(true)
    setDiscussionDraft('')
    showToast('Posted to the masterclass discussion')
  }

  const addNote = () => {
    if (state.x.offline) {
      showToast('No internet connection. Your note was not saved.')
      return
    }
    if (!noteDraft.trim()) {
      showToast('Write a note first.')
      return
    }
    setNotes(current => [...current, { time: '04:12', text: noteDraft.trim() }])
    setNoteDraft('')
    showToast('Note saved at 04:12')
  }

  const completeCurrentLesson = () => {
    if (isDone) {
      if (next) selectLesson(next.id)
      else showToast('Masterclass complete · certificate earned')
      return
    }
    completeLesson(current.id)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onBack ? onBack() : setScreen('home')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted hover:text-ink"
          aria-label={onBack ? 'Back to library' : 'Back to home'}
        >
          <ProtoIcon name="back" size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">Masterclass</span>
          <h2 className="truncate text-base font-extrabold leading-tight text-ink">Drum Mixing Masterclass</h2>
        </div>
        <button
          type="button"
          onClick={() => showToast('Masterclass link copied')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted hover:text-ink"
          aria-label="Share masterclass"
        >
          <Share2 size={16} />
        </button>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
        <CoverArt seed={1} title="DRUM MIXING" artist="Ayo Halo" className="size-[72px] shrink-0 rounded-xl" />
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-1.5 text-xs">
            <HexAvatar size={20} skin="#5A3A22" bg="#FDE7B8" />
            <b>Ayo Halo</b>
          </div>
          <p className="text-xs text-muted">Intermediate · 6 lessons · 1h 8m</p>
          <p className="text-xs text-muted">214 community members taking it</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          ['Progress', `${progressPercent}%`],
          ['XP earned', String(courseXp)],
          ['Streak', '3 days'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-surface p-3">
            <span className="block text-xs text-muted">{label}</span>
            <b className="mt-1 block text-lg tabular-nums">{value}</b>
          </div>
        ))}
      </div>

      <div className={`relative flex min-h-[190px] flex-col justify-between rounded-3xl p-5 text-white shadow-xl transition-all ${audioOnly ? 'bg-gradient-to-br from-[#1A1A1A] to-[#2D2D2D]' : 'bg-gradient-to-br from-[#1A2B4D] via-[#2A4D8F] to-[#3A7DF6]'}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-black/40 px-3 py-1 text-xs font-bold backdrop-blur-sm">
            Lesson {current.id + 1} of {allLessons.length} · {current.duration}
          </span>
          {audioOnly && (
            <span className="flex items-center gap-1 text-xs font-bold text-honey">
              <ProtoIcon name="mic" size={14} color="#F5A524" />
              Audio only · saves data
            </span>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink shadow-lg">
              <ProtoIcon name="play" size={24} color="#111" />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-tight">{current.title}</p>
              <p className="text-xs text-neutral-300">Ayo Halo · Inner Circle Exclusive</p>
            </div>
          </div>
          {captionsOn && (
            <div className="max-w-[90%] rounded-lg bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur-sm">
              &quot;...now blend the parallel bus to taste&quot;
            </div>
          )}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white transition-all" style={{ width: '32%' }} />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button onClick={handleNextSpeed} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-extrabold text-ink hover:bg-soft">{speed}</button>
        <button aria-pressed={captionsOn} onClick={() => setCaptionsOn(!captionsOn)} className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all ${captionsOn ? 'bg-ink text-white' : 'border border-line bg-surface text-muted'}`}>Captions</button>
        <button aria-pressed={transcriptOn} onClick={() => setTranscriptOn(!transcriptOn)} className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all ${transcriptOn ? 'bg-ink text-white' : 'border border-line bg-surface text-muted'}`}>Transcript</button>
        <button aria-pressed={audioOnly} onClick={() => setAudioOnly(!audioOnly)} className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all ${audioOnly ? 'bg-ink text-white' : 'border border-line bg-surface text-muted'}`}>Audio only</button>
      </div>

      {transcriptOn && (
        <div className="max-h-36 space-y-2 overflow-y-auto rounded-2xl border border-line bg-surface p-4 text-xs leading-relaxed">
          <p><strong>00:00</strong> Welcome back. Today we get the kit to feel like one unit.</p>
          <p><strong>01:12</strong> Send kick, snare and hats to a drum bus.</p>
          <p><strong>03:40</strong> Start with a slow attack so the transients punch through.</p>
          <p><strong>06:05</strong> Now duplicate the bus for parallel compression.</p>
        </div>
      )}

      <section className="space-y-3 rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold">Lesson comments</h3>
          <span className="text-sm text-muted">{commentCount}</span>
        </div>
        {comments.map((comment, index) => (
          <div key={`${comment.name}-${index}`} className="flex items-start gap-2">
            <HexAvatar size={28} skin={comment.creator ? '#5A3A22' : '#C68642'} bg={comment.creator ? '#FDE7B8' : '#CDEFE0'} />
            <p className="text-sm">
              <b>{comment.name}</b>
              {comment.creator && <span className="ml-1 rounded-full bg-ink px-2 py-0.5 text-[10px] text-white">Creator</span>}
              {' '}{comment.text}
            </p>
          </div>
        ))}
        <form onSubmit={submitComment} className="flex items-end gap-2">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Comment on this lesson</span>
            <input value={commentDraft} onChange={event => setCommentDraft(event.target.value)} placeholder="Comment on this lesson" className="h-10 w-full rounded-xl border border-line bg-page px-3 text-sm" />
          </label>
          <button type="submit" className="h-9 rounded-full bg-accent px-4 text-xs font-bold text-white">Post</button>
        </form>
      </section>

      <button onClick={completeCurrentLesson} className="h-12 w-full rounded-full bg-accent text-sm font-extrabold text-white shadow-md transition-all hover:bg-accent-deep">
        {isDone ? next ? 'Next lesson' : 'Masterclass complete' : 'Mark complete · +30 XP'}
      </button>
      {next && <p className="text-sm text-muted">Up next: {current.id + 2}. {next.title} · {next.duration}</p>}

      {isFinishedAll ? (
        <div className="space-y-3 rounded-3xl border-2 border-honey bg-gradient-to-r from-honey-soft to-soft p-5 text-center">
          <div className="flex justify-center"><ProtoIcon name="star" size={36} color="#F5A524" /></div>
          <b className="text-lg">Certificate earned</b>
          <p className="text-sm text-muted">Drum Mixing Masterclass · Ayo Halo · Halo House</p>
          <span className="inline-flex rounded-full bg-good/10 px-3 py-1 text-xs font-bold text-good">Masterclass Grad badge unlocked</span>
          <button type="button" onClick={() => showToast('Share card ready for WhatsApp and Instagram')} className="mx-auto block rounded-full bg-accent px-4 py-2 text-sm font-bold text-white">Share certificate</button>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
          <ProtoIcon name="star" size={20} color="#F5A524" />
          <span className="text-sm"><b>Certificate at 100%</b><br /><span className="text-muted">{allLessons.length - state.completedLessons.length} lessons to go</span></span>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto border-b border-line pb-2" role="tablist" aria-label="Masterclass sections">
        {(['lessons', 'resources', 'discussion', 'notes'] as const).map(tab => (
          <button key={tab} role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-extrabold capitalize transition-all ${activeTab === tab ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'lessons' && (
        <div className="space-y-4">
          {MODULES.map((module, moduleIndex) => (
            <div key={module.name} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between border-b border-line pb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-muted">Module {moduleIndex + 1} · {module.name}</span>
                <span className="text-[11px] font-bold text-accent-deep">{module.lessons.filter(lesson => state.completedLessons.includes(lesson.id)).length}/{module.lessons.length}</span>
              </div>
              <div className="space-y-2">
                {module.lessons.map(lesson => {
                  const done = state.completedLessons.includes(lesson.id)
                  const locked = lesson.id > state.completedLessons.length
                  const isCurrent = state.currentLesson === lesson.id
                  return (
                    <button
                      key={lesson.id}
                      disabled={locked}
                      onClick={() => selectLesson(lesson.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-2.5 text-left transition-all ${isCurrent ? 'border-accent bg-soft font-bold' : done ? 'border-line bg-page text-ink' : 'border-line bg-surface text-muted'} ${locked ? 'cursor-not-allowed opacity-55' : ''}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-extrabold ${done ? 'bg-good text-white' : isCurrent ? 'bg-accent text-white' : 'bg-line text-muted'}`}>{done ? '✓' : lesson.id + 1}</span>
                        <span>
                          <span className="block text-xs font-bold leading-tight text-ink">{lesson.id + 1}. {lesson.title}</span>
                          <span className="block text-[10px] text-muted">{locked ? `Finish lesson ${lesson.id} to unlock` : isCurrent ? `Now playing · ${lesson.duration}` : lesson.duration}</span>
                        </span>
                      </span>
                      <ProtoIcon name={locked ? 'lock' : 'play'} size={14} color={isCurrent ? '#2A5FC4' : '#636360'} />
                    </button>
                  )
                })}
              </div>

              {moduleIndex === 1 && (
                <div className="mt-3 space-y-2.5 rounded-xl border border-line bg-page p-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-honey-soft px-2 py-0.5 text-[10px] font-extrabold text-honey">Module quiz</span>
                    <span className="text-[11px] font-bold text-muted">+50 XP</span>
                  </div>
                  <p className="text-xs font-bold">What does bus compression mainly do?</p>
                  <div className="flex flex-col gap-1.5">
                    {QUIZ_OPTIONS.map((option, index) => (
                      <button
                        key={option}
                        disabled={state.quizAnswer !== null}
                        aria-pressed={state.quizAnswer === index}
                        onClick={() => answerMasterclassQuiz(index)}
                        className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${state.quizAnswer === index ? index === 1 ? 'border-good bg-good/15 font-bold text-good' : 'border-red bg-red/15 font-bold text-red' : 'border-line bg-surface text-ink'}`}
                      >
                        {option}{state.quizAnswer !== null && index === 1 ? ' ✓' : ''}
                      </button>
                    ))}
                  </div>
                  {state.quizAnswer !== null && (
                    <p className={`text-[11px] font-bold ${state.quizAnswer === 1 ? 'text-good' : 'text-red'}`}>
                      {state.quizAnswer === 1 ? 'Correct. +50 XP' : 'Not quite. It glues the hits so the kit sounds like one unit.'}
                    </p>
                  )}
                </div>
              )}

              {moduleIndex === 2 && (
                <div className="mt-3 space-y-2 rounded-xl border border-line bg-page p-3">
                  <span className="rounded-full bg-soft px-2 py-0.5 text-[10px] font-extrabold text-accent-deep">Assignment</span>
                  <b className="block text-xs">Upload your beat for feedback</b>
                  {assignmentStatus === 0 && (
                    <>
                      <p className="text-xs text-muted">Mix one 8-bar loop using lessons 1 to 6.</p>
                      <button type="button" onClick={() => { setAssignmentStatus(1); showToast('Beat uploaded · Ayo reviews within 3 days') }} className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-bold text-accent">Upload beat</button>
                    </>
                  )}
                  {assignmentStatus === 1 && <button type="button" onClick={() => setAssignmentStatus(2)} className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-bold text-accent">See feedback (demo)</button>}
                  {assignmentStatus === 2 && <div className="text-xs"><b>Ayo Halo:</b> Kick and snare sit well. Pull the hats down 2dB and you&apos;re there. <span className="rounded-full bg-good/10 px-2 py-0.5 font-bold text-good">Passed</span></div>}
                </div>
              )}
            </div>
          ))}
          <div className="space-y-3 rounded-2xl bg-ink p-4 text-white">
            <div className="flex items-center gap-3">
              <ProtoIcon name="live" size={20} color="#F5A524" />
              <span className="flex-1"><b>Live class: Mix Clinic</b><span className="block text-xs text-white/70">Thu 13 Nov · 7pm · bring your beat</span></span>
            </div>
            <button type="button" onClick={() => { setRsvp(!rsvp); if (!rsvp) showToast("You're going · reminder set for Thu 6:45pm") }} className={`rounded-full px-4 py-2 text-xs font-bold ${rsvp ? 'bg-white/10 text-white' : 'bg-honey text-ink'}`}>
              {rsvp ? '✓ Going · reminder set' : 'RSVP'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'resources' && (
        <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs text-muted">Downloads carry your name as a watermark.</p>
          {[
            { lesson: 0, name: 'Session template', detail: 'FL Studio project' },
            { lesson: 1, name: 'Kick samples', detail: '24 WAV files' },
            { lesson: 2, name: 'Snare layers project', detail: 'FL Studio project' },
            { lesson: 3, name: 'Bus compression cheat sheet', detail: 'PDF' },
            { lesson: 4, name: 'Saturation presets', detail: '6 presets' },
            { lesson: 5, name: 'Mix checklist', detail: 'PDF' },
          ].map(resource => {
            const locked = resource.lesson > state.completedLessons.length
            return (
              <div key={resource.name} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
                <ProtoIcon name={locked ? 'lock' : 'book'} size={20} color="#2A5FC4" />
                <span className="min-w-0 flex-1"><b className="block text-sm">{resource.name}</b><span className="text-xs text-muted">Lesson {resource.lesson + 1} · {resource.detail}</span></span>
                {locked
                  ? <span className="text-xs text-muted">Locked</span>
                  : <button type="button" onClick={() => showToast(`${resource.name} downloaded · watermarked with your name`)} className="rounded-full border border-line px-3 py-1.5 text-xs font-bold">Get</button>}
              </div>
            )
          })}
        </div>
      )}

      {activeTab === 'discussion' && (
        <div className="space-y-3">
          <div className="space-y-2 rounded-2xl border border-line bg-soft p-4">
            <div className="flex items-center gap-2"><span className="rounded-full bg-surface px-2 py-0.5 text-xs font-bold">Pinned</span><span className="text-xs text-muted">Lesson 3</span></div>
            <b>Why does my snare disappear in the mix?</b>
            <p className="text-xs text-muted">Bisi · 12 likes</p>
            <div className="flex items-start gap-2"><HexAvatar size={30} skin="#5A3A22" bg="#FDE7B8" /><p className="text-xs"><b>Ayo Halo</b> <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] text-white">Creator</span><br />Cut 300Hz on the clap layer and push 5kHz on the top. Lesson 3 at 08:20 shows it.</p></div>
          </div>
          <div className="space-y-2 rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center gap-2"><HexAvatar size={30} skin="#C68642" bg="#CDEFE0" /><b className="flex-1">Tolu</b><span className="text-xs text-muted">2h</span></div>
            <p className="text-sm">The parallel compression tip changed my mix. Here&apos;s my before and after.</p>
            <p className="text-xs text-muted">♡ 24 · 6 replies</p>
          </div>
          {questionPosted && <p role="status" className="rounded-xl bg-good/10 p-3 text-sm text-good">Your question was posted to the discussion.</p>}
          <form onSubmit={submitQuestion} className="space-y-2">
            <label className="block text-sm font-semibold">Ask the class or Ayo
              <textarea value={discussionDraft} onChange={event => setDiscussionDraft(event.target.value)} rows={2} placeholder="Write a question" className="mt-1 w-full rounded-xl border border-line bg-surface p-3 text-sm" />
            </label>
            <button type="submit" className="h-10 w-full rounded-full bg-accent text-sm font-bold text-white">Post question</button>
          </form>
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="mb-2 text-xs text-muted">Private to you. Tap a time to jump there.</p>
            {notes.map((note, index) => (
              <div key={`${note.time}-${index}`} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
                <button type="button" onClick={() => showToast(`Jumped to ${note.time}`)} className="rounded-full bg-soft px-2 py-1 text-xs font-bold">{note.time}</button>
                <span className="text-sm">{note.text}</span>
              </div>
            ))}
          </div>
          <label className="block text-sm font-semibold">New note at 04:12
            <input value={noteDraft} onChange={event => setNoteDraft(event.target.value)} placeholder="e.g. Try the saturation on the bus" className="mt-1 h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm" />
          </label>
          <button type="button" onClick={addNote} className="h-10 w-full rounded-full bg-accent text-sm font-bold text-white">Add note</button>
        </div>
      )}
    </div>
  )
}
