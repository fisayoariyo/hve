'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Edit, PlusCircle, ShoppingBag } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HivePill } from '@/components/hive/HivePill'
import { usePrototype } from '@/lib/prototype-state'
import { CreatorMasterclassBuilder, CreatorMerchBuilder } from '@/components/hive/CreatorProductBuilders'

type Visibility = 'all' | 'inner' | 'hidden'
type CreatorProduct = {
  id: string
  name: string
  category: string
  price: number
  sold: number
  visibility: Visibility
  paused: boolean
  lessons?: string[]
}

const INITIAL_PRODUCTS: CreatorProduct[] = [
  { id: 'early', name: 'Lagos Light (early release)', category: 'Music', price: 2500, sold: 412, visibility: 'all', paused: false },
  { id: 'kit', name: 'Halo Drum Kit Vol. 1', category: 'Digital download', price: 12000, sold: 166, visibility: 'all', paused: false },
  { id: 'class', name: 'Drum Mixing Masterclass', category: 'Masterclass', price: 25000, sold: 214, visibility: 'inner', paused: false, lessons: ['Welcome and setup', 'Choosing your kick', 'Layering snares', 'Bus compression', 'Saturation and glue', 'Final mix check'] },
  { id: 'tee', name: 'Halo House Tee', category: 'Merch', price: 15000, sold: 58, visibility: 'all', paused: false },
  { id: 'stems', name: 'Lagos Light stems', category: 'Digital download', price: 8000, sold: 91, visibility: 'inner', paused: false },
]

const formatNaira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`

export default function StoreManagerPage() {
  const { state, showToast, openModal } = usePrototype()
  const [products, setProducts] = useState<CreatorProduct[]>(INITIAL_PRODUCTS)
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState({ name: '', category: 'Digital download', price: '', lessons: '' })
  const [specialScreen, setSpecialScreen] = useState<'masterclass' | 'merch' | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nectrr-hive.creator-products.v1') || 'null')
      if (Array.isArray(saved)) {
        const valid = saved.filter((item): item is CreatorProduct =>
          typeof item?.id === 'string' && typeof item?.name === 'string' && typeof item?.category === 'string' && Number.isFinite(item?.price)
        )
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setProducts(valid.map(item => ({ ...item, sold: Number(item.sold) || 0, visibility: item.visibility || 'all', paused: Boolean(item.paused) })))
      }
      const params = new URLSearchParams(window.location.search)
      const newType = params.get('new')
      if (newType === 'masterclass' || newType === 'merch') {
        setSpecialScreen(newType)
      } else if (newType === 'product') {
        setDraft({
          name: params.get('name') || '',
          category: params.get('category') || 'Digital download',
          price: params.get('price') || '',
          lessons: '',
        })
        setEditing('new')
      }
    } catch {
      // Keep the guide examples available and report the persistence issue in the UI.
      setLoadError(true)
    } finally {
      setLoaded(true)
    }
  }, [])

  const persist = (next: CreatorProduct[]) => {
    setProducts(next)
    try {
      localStorage.setItem('nectrr-hive.creator-products.v1', JSON.stringify(next))
    } catch {
      showToast('Product changes could not be saved.')
    }
  }

  const start = (id: string | null) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Product editing is unavailable.')
    const item = products.find(product => product.id === id)
    setDraft(item ? { name: item.name, category: item.category, price: String(item.price), lessons: item.lessons?.join('\n') || '' } : { name: '', category: 'Digital download', price: '', lessons: '' })
    setEditing(id || 'new')
  }

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (state.x.offline) return showToast('No internet connection. Product was not saved.')
    const price = Number(draft.price)
    if (!draft.name.trim() || !Number.isFinite(price) || price < 0 || draft.price === '') return showToast('Enter a name and valid price.')
    const lessons = draft.lessons.split('\n').map(value => value.trim()).filter(Boolean)
    if (draft.category === 'Masterclass' && lessons.length === 0) return showToast('Add at least one lesson.')
    const next = editing === 'new'
      ? [{ id: `demo-${Date.now()}`, name: draft.name.trim(), category: draft.category, price, sold: 0, visibility: 'all' as const, paused: false, lessons }, ...products]
      : products.map(product => product.id === editing ? { ...product, name: draft.name.trim(), category: draft.category, price, lessons } : product)
    persist(next)
    setEditing(null)
    showToast('Product saved.')
  }

  const updateProduct = (id: string, patch: Partial<CreatorProduct>) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Product was not updated.')
    persist(products.map(product => product.id === id ? { ...product, ...patch } : product))
  }

  const saveMerch = (name: string, price: number) => {
    if (state.x.guest) return openModal('account')
    if (state.x.offline) return showToast('No internet connection. Merch was not added.')
    persist([{ id: `demo-${Date.now()}`, name, category: 'Merch', price, sold: 0, visibility: 'all', paused: false }, ...products])
    setSpecialScreen(null)
    showToast('Merch added to your store.')
  }

  if (specialScreen === 'masterclass') return <CreatorMasterclassBuilder onBack={() => setSpecialScreen(null)} showToast={showToast} />
  if (specialScreen === 'merch') return <CreatorMerchBuilder onBack={() => setSpecialScreen(null)} onSave={saveMerch} showToast={showToast} />

  return (
    <div className="space-y-4 py-6">
      {loadError && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">Saved product data could not be loaded.</p>}
      <header className="flex items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Products</h1><p className="text-sm text-muted">Manage what your community can buy</p></div>
        <HiveButton onClick={() => start(null)}><PlusCircle size={16} className="mr-2" />New</HiveButton>
      </header>
      {editing && <form onSubmit={save} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
        <h2 className="font-semibold">{editing === 'new' ? 'New product' : 'Edit product'}</h2>
        <label className="block text-sm">Name<input aria-label="Product name" placeholder="Product name" required value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
        <label className="block text-sm">Type<select aria-label="Product category" value={draft.category} onChange={event => setDraft({ ...draft, category: event.target.value })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3"><option>Music</option><option>Digital download</option><option>Masterclass</option><option>Merch</option><option>Tickets</option><option>Video</option></select></label>
        <label className="block text-sm">Price (₦)<input aria-label="Product price" type="number" min="0" placeholder="Price in naira" required value={draft.price} onChange={event => setDraft({ ...draft, price: event.target.value })} className="mt-1 h-11 w-full rounded-lg border border-line bg-page px-3" /></label>
        {draft.category === 'Masterclass' && <label className="block text-sm">Lessons<textarea aria-label="Masterclass lessons" rows={4} value={draft.lessons} onChange={event => setDraft({ ...draft, lessons: event.target.value })} placeholder="One lesson title per line" className="mt-1 w-full rounded-lg border border-line bg-page p-3" /></label>}
        <div className="flex gap-2"><HiveButton type="submit">Save</HiveButton><HiveButton type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</HiveButton></div>
      </form>}

      {state.x.empty ? <HiveCard className="p-6 text-center"><ShoppingBag className="mx-auto mb-2 text-muted" /><b>No products yet</b><p className="mt-1 text-sm text-muted">Your first product is one tap away.</p></HiveCard> : <div className="space-y-3">
        {(loaded ? products : INITIAL_PRODUCTS).map(product => <HiveCard key={product.id} className={`space-y-3 p-4 ${product.paused ? 'opacity-70' : ''}`}>
          <div className="flex items-center gap-3">
            <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-soft text-accent"><ShoppingBag size={22} /></div>
            <div className="min-w-0 flex-1"><b className="block truncate">{product.name}</b><div className="mt-1 flex flex-wrap items-center gap-2"><HivePill>{product.category}</HivePill><span className="text-xs text-muted">{formatNaira(product.price)} · {product.sold} sold · {formatNaira(product.sold * product.price)}</span></div></div>
            <Badge variant={product.paused ? 'secondary' : 'default'}>{product.paused ? 'Paused' : 'Live'}</Badge>
          </div>
          {product.lessons?.length ? <p className="text-xs text-muted">{product.lessons.length} lessons</p> : null}
          <label className="block text-xs font-semibold text-muted">Who can see it<select aria-label={`Who can see ${product.name}`} value={product.visibility} onChange={event => updateProduct(product.id, { visibility: event.target.value as Visibility })} className="mt-1 h-10 w-full rounded-lg border border-line bg-page px-3 text-sm text-ink"><option value="all">All members</option><option value="inner">Inner Circle only</option><option value="hidden">Hidden (link only)</option></select></label>
          <div className="flex gap-2"><HiveButton variant="ghost" className="flex-1" onClick={() => start(product.id)}><Edit size={14} className="mr-1" />Edit</HiveButton><HiveButton variant="ghost" className="flex-1" onClick={() => updateProduct(product.id, { paused: !product.paused })}>{product.paused ? 'Resume' : 'Pause'}</HiveButton></div>
        </HiveCard>)}
      </div>}

      <HiveCard className="space-y-3 p-4">
        <div className="flex items-center justify-between"><h2 className="font-bold">Discount codes</h2><HiveButton asChild variant="ghost"><Link href="/dashboard/tools?screen=coupons">+ Code</Link></HiveButton></div>
        <div className="divide-y divide-line">
          {[['HALO20', '20% off the drum kit', '48 used'], ['PREORDER', '₦500 off pre-orders', '12 used']].map(([code, detail, used]) => <div key={code} className="flex min-h-12 items-center gap-3"><span className="rounded-full bg-honey-soft px-3 py-1 text-xs font-bold text-honey">{code}</span><span className="flex-1 text-sm">{detail}</span><span className="text-xs text-muted">{used}</span></div>)}
        </div>
      </HiveCard>
    </div>
  )
}
