'use client'

import { useState } from 'react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'

type Lesson = { title: string; detail: string; status: 'Published' | 'Scheduled · Mon 10 Nov' | 'Draft' }
type Module = { title: string; lessons: Lesson[] }

const initialModules: Module[] = [
  { title: 'Foundations', lessons: [{ title: 'Welcome and setup', detail: '6 min', status: 'Published' }, { title: 'Choosing your kick', detail: '12 min', status: 'Published' }] },
  { title: 'Building the kit', lessons: [{ title: 'Layering snares', detail: '14 min', status: 'Published' }, { title: 'Bus compression', detail: '16 min', status: 'Scheduled · Mon 10 Nov' }] },
  { title: 'Finishing', lessons: [{ title: 'Saturation and glue', detail: '11 min', status: 'Draft' }, { title: 'Final mix check', detail: '9 min', status: 'Draft' }] },
]

const formatNaira = (amount: number) => `${amount < 0 ? '-' : ''}₦${Math.abs(amount).toLocaleString('en-NG')}`

export function CreatorMasterclassBuilder({ onBack, showToast }: { onBack: () => void; showToast: (message: string) => void }) {
  const [title, setTitle] = useState('Drum Mixing Masterclass')
  const [modules, setModules] = useState(initialModules)
  const [published, setPublished] = useState(false)
  const [release, setRelease] = useState('Unlock after the previous lesson')
  const [quizModules, setQuizModules] = useState<number[]>([])
  const [quizModule, setQuizModule] = useState<number | null>(null)
  const [quizQuestion, setQuizQuestion] = useState('What does a compressor do?')

  const addModule = () => setModules(current => [...current, { title: `New module ${current.length - 2}`, lessons: [] }])
  const addLesson = (moduleIndex: number) => setModules(current => current.map((module, index) =>
    index === moduleIndex ? { ...module, lessons: [...module.lessons, { title: `New lesson ${module.lessons.length + 1}`, detail: '0 min', status: 'Draft' }] } : module
  ))

  return (
    <div className="space-y-4 py-6">
      <header className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <button type="button" onClick={onBack} className="mb-1 text-sm font-semibold text-accent">← Products</button>
          <h1 className="truncate text-xl font-bold">Masterclass builder</h1>
        </div>
        {published
          ? <span className="shrink-0 rounded-full bg-good/10 px-3 py-2 text-xs font-bold text-good">Published</span>
          : <HiveButton className="shrink-0" onClick={() => { setPublished(true); showToast('Masterclass published · students see the changes now') }}>Publish</HiveButton>}
      </header>

      <div className="grid grid-cols-3 gap-2">
        {[['Students', '214'], ['Avg. done', '46%'], ['Quiz pass', '78%']].map(([label, value]) => (
          <HiveCard key={label} className="min-w-0 p-3">
            <p className="truncate text-[11px] font-semibold text-muted">{label}</p>
            <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
          </HiveCard>
        ))}
      </div>

      <HiveCard className="space-y-3 p-4">
        <label className="block text-xs font-bold uppercase tracking-wide text-muted">Course title
          <input value={title} onChange={event => setTitle(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-line bg-page px-3 text-base font-semibold text-ink" />
        </label>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-soft px-3 py-1.5 font-semibold">Masterclass</span>
          <span className="rounded-full bg-soft px-3 py-1.5 font-semibold">{modules.reduce((count, module) => count + module.lessons.length, 0)} lessons</span>
          <span className={`rounded-full px-3 py-1.5 font-semibold ${published ? 'bg-good/10 text-good' : 'bg-honey-soft text-honey'}`}>{published ? 'Published' : 'Draft'}</span>
        </div>
      </HiveCard>

      <label className="block text-sm font-semibold">Release
        <select value={release} onChange={event => setRelease(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-line bg-surface px-3">
          <option>Unlock after the previous lesson</option>
          <option>All at once</option>
          <option>One lesson a day</option>
          <option>One lesson a week</option>
          <option>Custom date for each lesson</option>
        </select>
      </label>

      <div className="space-y-3">
        {modules.map((module, moduleIndex) => (
          <HiveCard key={`${module.title}-${moduleIndex}`} className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="min-w-0 flex-1 truncate font-bold">Module {moduleIndex + 1} · {module.title}</h2>
              <span className="shrink-0 text-xs text-muted">{module.lessons.length} lessons</span>
            </div>
            <ol className="space-y-2">
              {module.lessons.map((lesson, lessonIndex) => (
                <li key={`${lesson.title}-${lessonIndex}`} className="flex min-h-12 items-center gap-3 rounded-lg bg-page px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1"><b className="block truncate">{lesson.title}</b><span className="text-xs text-muted">{lesson.detail} · video + resources</span></span>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${lesson.status === 'Published' ? 'bg-good/10 text-good' : lesson.status === 'Draft' ? 'bg-soft text-muted' : 'bg-honey-soft text-honey'}`}>{lesson.status}</span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-2">
              <HiveButton variant="ghost" className="h-btn-sm" onClick={() => addLesson(moduleIndex)}>+ Add lesson</HiveButton>
              <HiveButton variant="ghost" className="h-btn-sm" onClick={() => {
                if (!quizModules.includes(moduleIndex)) setQuizModules(current => [...current, moduleIndex])
                setQuizModule(current => current === moduleIndex ? null : moduleIndex)
              }}>{quizModules.includes(moduleIndex) ? 'Edit quiz' : '+ Quiz'}</HiveButton>
            </div>
            {quizModule === moduleIndex && <div className="space-y-2 rounded-xl bg-honey-soft p-3">
              <label className="block text-xs font-bold">Quiz question
                <input value={quizQuestion} onChange={event => setQuizQuestion(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm font-normal" />
              </label>
              <p className="text-xs text-muted">1 question · pass mark 70% · +50 XP</p>
              <HiveButton variant="ghost" className="h-btn-sm" onClick={() => { setQuizModule(null); showToast('Quiz saved.') }}>Save quiz</HiveButton>
            </div>}
          </HiveCard>
        ))}
      </div>
      <HiveButton variant="ghost" className="w-full" onClick={addModule}>+ Add module</HiveButton>
    </div>
  )
}

const merchOptions = [
  { label: 'Tee', cost: 8500 },
  { label: 'Hoodie', cost: 16000 },
  { label: 'Cap', cost: 6000 },
  { label: 'Poster', cost: 3500 },
]

export function CreatorMerchBuilder({ onBack, onSave, showToast }: {
  onBack: () => void
  onSave: (name: string, price: number) => void
  showToast: (message: string) => void
}) {
  const [product, setProduct] = useState(merchOptions[0])
  const [priceInput, setPriceInput] = useState('15000')
  const price = Number(priceInput) || 0
  const fee = Math.round(price * 0.05)
  const earnings = price - product.cost - fee

  return (
    <div className="space-y-4 py-6">
      <header>
        <button type="button" onClick={onBack} className="mb-1 text-sm font-semibold text-accent">← Products</button>
        <h1 className="text-xl font-bold">Merch</h1>
        <p className="text-sm text-muted">Printed and shipped by Shipbubble</p>
      </header>

      <HiveCard className="items-center space-y-3 p-4 text-center">
        <div className="grid size-40 place-items-center rounded-3xl bg-soft text-center text-sm font-extrabold tracking-widest text-accent">HALO<br />HOUSE</div>
        <HiveButton variant="ghost" className="h-btn-sm" onClick={() => showToast('Jenny AI made 3 designs from your logo')}>Ask Jenny AI for a design</HiveButton>
      </HiveCard>

      <HiveCard className="space-y-3 p-4">
        <h2 className="font-bold">Choose a product</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {merchOptions.map(option => <button
            type="button"
            key={option.label}
            aria-pressed={product.label === option.label}
            onClick={() => setProduct(option)}
            className={`min-h-12 rounded-xl border px-3 text-sm font-semibold ${product.label === option.label ? 'border-accent bg-soft text-accent' : 'border-line bg-page'}`}
          >{option.label}</button>)}
        </div>
      </HiveCard>

      <HiveCard className="space-y-3 p-4">
        <label className="block text-sm font-semibold">Your price (₦)
          <div className="mt-1 flex items-center rounded-lg border border-line bg-page px-3">
            <span className="text-muted">₦</span>
            <input aria-label="Your price" type="number" min="0" step="500" value={priceInput} onChange={event => setPriceInput(event.target.value)} className="h-11 min-w-0 flex-1 bg-transparent px-2 text-ink outline-none" />
          </div>
        </label>
        <div className="divide-y divide-line rounded-xl bg-page px-3">
          <div className="flex min-h-11 items-center justify-between gap-3 text-sm"><span>Fan pays</span><b>{formatNaira(price)}</b></div>
          <div className="flex min-h-11 items-center justify-between gap-3 text-sm"><span>Shipbubble print and ship</span><span>-{formatNaira(product.cost)}</span></div>
          <div className="flex min-h-11 items-center justify-between gap-3 text-sm"><span>Nectrr Hive fee</span><span>-{formatNaira(fee)}</span></div>
          <div className="flex min-h-11 items-center justify-between gap-3 text-sm font-bold"><span>You earn per item</span><span className={earnings > 0 ? 'text-good' : 'text-red'}>{formatNaira(earnings)}</span></div>
        </div>
      </HiveCard>
      <p className="text-xs text-muted">🔒 No Shipbubble sign-up. Your shop runs under ID HVV-000123.</p>
      <HiveButton className="w-full" onClick={() => onSave(`Halo House ${product.label}`, price)} disabled={!priceInput || price <= 0}>Add to store</HiveButton>
    </div>
  )
}
