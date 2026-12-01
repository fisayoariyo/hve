'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CoverArt, ProtoIcon } from '@/components/hive/PrototypeSVGs'
import { HiveChip } from '@/components/hive/HiveChip'
import { usePrototype, type ShopItem } from '@/lib/prototype-state'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

const types = ['All', 'Music', 'Masterclasses', 'Merch', 'Tickets', 'Kits', 'Video'] as const
type ShopType = (typeof types)[number]

type Product = {
  id: string
  hive: string
  hiveName: string
  title: string
  category: string
  price: number
  memberPrice: number
  tier: 'free' | 'inner'
  type: Exclude<ShopType, 'All'>
  seed?: number
  cover?: string
  artist?: string
  icon?: string
  color?: string
  tag?: string
}

const products: Product[] = [
  { id: 'early', hive: 'halo', hiveName: 'Halo House', title: 'Lagos Light (early release)', category: 'Exclusive music', price: 2500, memberPrice: 2000, tier: 'free', type: 'Music', seed: 1, cover: 'LAGOS LIGHT', artist: 'Ayo Halo', tag: 'Pre-order ends Friday' },
  { id: 'kit', hive: 'halo', hiveName: 'Halo House', title: 'Halo Drum Kit Vol. 1', category: 'Beats and samples', price: 12000, memberPrice: 9000, tier: 'free', type: 'Kits', seed: 3, cover: 'DRUM KIT 1', artist: 'Ayo Halo' },
  { id: 'class', hive: 'halo', hiveName: 'Halo House', title: 'Drum Mixing Masterclass', category: 'Masterclass · 6 lessons', price: 25000, memberPrice: 0, tier: 'inner', type: 'Masterclasses', icon: 'book', color: '#3A7DF6' },
  { id: 'tee', hive: 'halo', hiveName: 'Halo House', title: 'Halo House Tee', category: 'Merch · printed by Shipbubble', price: 15000, memberPrice: 13500, tier: 'free', type: 'Merch', icon: 'shirt', color: '#F5A524' },
  { id: 'stems', hive: 'halo', hiveName: 'Halo House', title: 'Lagos Light stems', category: 'Stems', price: 8000, memberPrice: 8000, tier: 'inner', type: 'Kits', seed: 7, cover: 'STEMS', artist: 'Ayo Halo' },
  { id: 'harm', hive: 'halo', hiveName: 'Halo House', title: 'Harmattan Tapes (EP)', category: 'EP · 5 tracks', price: 4000, memberPrice: 3000, tier: 'free', type: 'Music', seed: 2, cover: 'HARMATTAN TAPES', artist: 'Ayo Halo' },
  { id: 'llalb', hive: 'halo', hiveName: 'Halo House', title: 'Lagos Light (Album)', category: 'Album · 10 tracks · pre-order', price: 6000, memberPrice: 5000, tier: 'free', type: 'Music', seed: 1, cover: 'LAGOS LIGHT', artist: 'Ayo Halo' },
  { id: 'roast', hive: 'funmi', hiveName: 'Funmi Laughs', title: 'Roast Night: the series', category: 'Video series', price: 3500, memberPrice: 2500, tier: 'free', type: 'Video', seed: 3, cover: 'ROAST NIGHT', artist: 'Funmi Laughs' },
  { id: 'show', hive: 'funmi', hiveName: 'Funmi Laughs', title: 'Funmi Live in Lagos', category: 'Show ticket · 13 Dec', price: 10000, memberPrice: 8000, tier: 'inner', type: 'Tickets', icon: 'live', color: '#D6409F', tag: '120 tickets left' },
  { id: 'plan', hive: 'remi', hiveName: 'Coach Remi', title: '30-Day Strength Plan', category: 'Masterclass · 30 days', price: 18000, memberPrice: 0, tier: 'inner', type: 'Masterclasses', icon: 'book', color: '#1F8A5B' },
  { id: 'band', hive: 'remi', hiveName: 'Coach Remi', title: 'Resistance band set', category: 'Merch', price: 9500, memberPrice: 8500, tier: 'free', type: 'Merch', icon: 'shirt', color: '#1F8A5B' },
  { id: 'mix', hive: 'kilo', hiveName: 'DJ Kilo', title: 'Third Mainland (extended mix)', category: 'Exclusive music', price: 2000, memberPrice: 1500, tier: 'free', type: 'Music', seed: 4, cover: 'THIRD MAINLAND', artist: 'DJ Kilo' },
  { id: 'print', hive: 'zee', hiveName: 'Zee Paints', title: 'Gidi Nights art print', category: 'Merch · printed by Shipbubble', price: 20000, memberPrice: 17000, tier: 'free', type: 'Merch', seed: 0, cover: 'GIDI NIGHTS', artist: 'Zee Paints', tag: 'Limited run · 14 left' },
]

const hives = [
  { id: 'halo', name: 'Halo House' },
  { id: 'remi', name: 'Coach Remi' },
  { id: 'funmi', name: 'Funmi Laughs' },
  { id: 'kilo', name: 'DJ Kilo' },
  { id: 'zee', name: 'Zee Paints' },
]

const naira = (value: number) => `₦${value.toLocaleString('en-NG')}`

function toShopItem(product: Product): ShopItem {
  return {
    id: product.id,
    hiveId: product.hive,
    title: product.title,
    category: product.category,
    price: product.price,
    memberPrice: product.memberPrice,
    tierRequired: product.tier,
    color: product.color || '#3A7DF6',
    icon: product.icon || 'music',
    coverVariant: product.seed,
    artistName: product.artist || product.hiveName,
    tag: product.tag,
  }
}

export default function StorePage() {
  const { state, openCheckout, openModal } = usePrototype()
  const [hive, setHive] = useState<string | null>(null)
  const [type, setType] = useState<ShopType>('All')
  const [query, setQuery] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const hiveName = hives.find(item => item.id === hive)?.name
  const inner = (id: string) => (id === 'remi' ? true : state.fanTier === 'inner')
  const q = query.trim().toLowerCase()
  const list = products.filter(product => (!hive || product.hive === hive) && (type === 'All' || product.type === type) && (!q || `${product.title} ${product.hiveName} ${product.category}`.toLowerCase().includes(q)))
  const discovery = !hive && !q && type === 'All'
  const top = products.filter(product => ['halo', 'remi', 'funmi'].includes(product.hive) && !(product.tier === 'inner' && !inner(product.hive)))
  const deals = products.filter(product => inner(product.hive) && product.memberPrice < product.price)
  const ending = products.filter(product => product.tag)
  const newDrops = products.filter(product => product.cover)

  return (
    <>
    <div className="bg-page px-[18px] pb-8 pt-5 text-ink">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold leading-tight">Shop</h1>
          <p className="mt-1 text-[15px] text-muted">Across your 100 communities</p>
        </div>
        <Link href="/wallet" className="inline-flex items-center gap-1 rounded-full bg-[#fde7b8] px-3 py-1 text-sm font-bold text-[#6b4708]">
          <ProtoIcon name="coin" size={16} color="#6B4708" />
          <span className="tabular-nums">{state.coins}</span>
        </Link>
      </div>

      <label htmlFor="shop-search" className="sr-only">Search drops, merch, masterclasses</label>
      <input
        id="shop-search"
        type="search"
        value={query}
        onChange={event => setQuery(event.target.value)}
        placeholder="Search drops, merch, masterclasses..."
        className="mt-4 h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[15px] outline-none placeholder:text-[#9a9a9a] focus-visible:ring-2 focus-visible:ring-accent"
      />

      <div role="group" aria-label="Filter" className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {hiveName && (
          <HiveChip active onClick={() => setHive(null)} aria-label={`Clear filter: ${hiveName}`} className="h-10 px-3.5 text-[14px]">
            {hiveName} ✕
          </HiveChip>
        )}
        {types.map(label => (
          <HiveChip key={label} active={type === label} onClick={() => setType(label)} className="h-10 px-3.5 text-[14px]">
            {label}
          </HiveChip>
        ))}
      </div>

      {discovery ? (
        <div className="mt-4 flex flex-col gap-4">
          <section>
            <div className="flex items-center justify-between"><h2 className="text-[19px] font-bold">From your top communities</h2><button type="button" onClick={() => setHive(null)} className="text-sm font-bold text-accent-deep">See all</button></div>
            <div className="mt-3 flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {top.map(product => (
                <button key={product.id} type="button" onClick={() => setSelectedProduct(product)} className="w-[150px] shrink-0 snap-start text-left">
                  <ProductArt product={product} rounded="rounded-[18px]" />
                  <b className="mt-1.5 block text-[14px] leading-tight">{product.title}</b>
                  <span className="text-[12px] text-muted">{product.hiveName} · {naira(inner(product.hive) && product.memberPrice ? product.memberPrice : product.price)}</span>
                </button>
              ))}
            </div>
          </section>
          <section>
            <h2 className="text-[19px] font-bold">Member deals</h2>
            {deals.length ? <ProductGrid products={deals} showHive owned={state.ownedItems} inner={inner} onBuy={product => openCheckout(toShopItem(product))} onUnlock={() => openModal('upgrade')} /> : <p className="mt-2 text-[13px] text-muted">Join a paid tier to unlock member prices.</p>}
          </section>
          <section>
            <h2 className="text-[19px] font-bold">Ending soon</h2>
            <ProductGrid products={ending} showHive owned={state.ownedItems} inner={inner} onBuy={product => openCheckout(toShopItem(product))} onUnlock={() => openModal('upgrade')} />
          </section>
          <section>
            <h2 className="text-[19px] font-bold">New drops</h2>
            <div className="mt-3 flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {newDrops.map(product => (
                <button key={product.id} type="button" onClick={() => setSelectedProduct(product)} className="w-[150px] shrink-0 snap-start text-left">
                  <ProductArt product={product} rounded="rounded-[18px]" />
                  <b className="mt-1.5 block text-[14px] leading-tight">{product.title}</b>
                  <span className="text-[12px] text-muted">{product.hiveName}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="mt-4">
          <p className="text-[13px] text-muted tabular-nums">{list.length} result{list.length === 1 ? '' : 's'}{hiveName ? ` in ${hiveName}` : ' across your communities'}</p>
          {list.length === 0 ? (
            <div className="mt-3 rounded-[20px] border border-line bg-surface p-6 text-center">
              <b>Nothing found</b>
              <p className="mt-1 text-[13px] text-muted">Try another word or type.</p>
            </div>
          ) : (
            <ProductGrid products={list} showHive={!hive} owned={state.ownedItems} inner={inner} onBuy={product => openCheckout(toShopItem(product))} onUnlock={() => openModal('upgrade')} />
          )}
          {!hive && (
            <div className="mt-4 flex flex-wrap gap-2">
              {hives.map(item => (
                <HiveChip key={item.id} onClick={() => setHive(item.id)} className="h-10">{item.name}</HiveChip>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
    <Sheet open={selectedProduct !== null} onOpenChange={open => { if (!open) setSelectedProduct(null) }}>
      <SheetContent side="bottom" className="mx-auto max-h-[88dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[26px] bg-page px-[18px] pb-8 pt-5 text-ink">
        {selectedProduct && (() => {
          const product = selectedProduct
          const locked = product.tier === 'inner' && !inner(product.hive)
          const owned = state.ownedItems.includes(product.id)
          const price = inner(product.hive) ? (product.memberPrice === 0 ? 'Included' : naira(product.memberPrice)) : naira(product.price)
          return <>
            <SheetTitle className="text-xl font-bold">{product.title}</SheetTitle>
            <SheetDescription>{product.category} · {product.hiveName}</SheetDescription>
            <div className="mt-4"><ProductArt product={{ ...product, tier: locked ? 'inner' : 'free' }} rounded="rounded-[24px]" /></div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="rounded-full bg-soft px-3 py-1 text-xs font-bold">{product.type}</span>
              {locked ? <span className="text-sm font-bold text-accent-deep">Inner Circle only</span> : <b className="text-xl tabular-nums">{price}</b>}
            </div>
            <section className="mt-4 rounded-[20px] border border-line bg-surface p-4">
              <h3 className="font-bold">What you get</h3>
              <ul className="mt-2 space-y-2 text-sm text-muted">
                <li>Instant access in your library after purchase</li>
                <li>Made by {product.artist || product.hiveName} for the community</li>
                <li>{product.type === 'Music' ? 'Stream in the app and download for offline listening' : 'Access your purchase any time from the library'}</li>
              </ul>
            </section>
            <p className="mt-4 text-sm leading-6 text-muted">{product.category}. Members get early access and special pricing in the {product.hiveName} community.</p>
            {locked ? <button type="button" onClick={() => { setSelectedProduct(null); openModal('upgrade') }} className="mt-4 h-12 w-full rounded-full bg-accent font-bold text-white">Join Inner Circle to unlock</button>
              : owned ? <Link href="/library" onClick={() => setSelectedProduct(null)} className="mt-4 flex h-12 w-full items-center justify-center rounded-full border border-ink bg-surface font-bold shadow-[0_3px_0_#111]">In your library · Open</Link>
                : <button type="button" onClick={() => { setSelectedProduct(null); openCheckout(toShopItem(product)) }} className="mt-4 h-12 w-full rounded-full bg-accent font-bold text-white">{price === 'Included' ? 'Add to library' : `Buy · ${price}`}</button>}
          </>
        })()}
      </SheetContent>
    </Sheet>
    </>
  )
}

function ProductArt({ product, rounded = 'rounded-xl' }: { product: Product; rounded?: string }) {
  const locked = product.tier === 'inner'
  return (
    <span className={`relative block aspect-square overflow-hidden ${rounded}`} style={{ background: product.cover ? undefined : `${product.color}22` }}>
      {product.cover ? <CoverArt seed={product.seed} title={product.cover} artist={product.artist} /> : <span className="grid size-full place-items-center"><ProtoIcon name={product.icon || 'bag'} size={42} color={product.color} /></span>}
      {product.tag && <span className="absolute left-1.5 top-1.5 max-w-[calc(100%-12px)] truncate rounded-full bg-[#fce0e1] px-2 py-0.5 text-[11px] font-bold text-[#9e2328]">{product.tag}</span>}
      {locked && <span className="absolute right-1.5 top-1.5 grid size-[26px] place-items-center rounded-full bg-black/55" aria-hidden="true"><ProtoIcon name="lock" size={14} color="#fff" /></span>}
    </span>
  )
}

function ProductGrid({ products: list, showHive, owned, inner, onBuy, onUnlock }: { products: Product[]; showHive: boolean; owned: string[]; inner: (hive: string) => boolean; onBuy: (product: Product) => void; onUnlock: () => void }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-3">
      {list.map(product => {
        const locked = product.tier === 'inner' && !inner(product.hive)
        const isOwned = owned.includes(product.id)
        const member = inner(product.hive)
        const price = member ? (product.memberPrice === 0 ? 'Included' : naira(product.memberPrice)) : naira(product.price)
        return (
          <article key={product.id} className="flex min-w-0 flex-col gap-2 rounded-[18px] border border-line bg-surface p-2 pb-2.5">
            <ProductArt product={{ ...product, tier: locked ? 'inner' : 'free' }} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 px-1">
              <p className="truncate text-[11.5px] text-muted">{showHive ? `${product.hiveName} · ` : ''}{product.category}</p>
              <b className="line-clamp-2 text-[14.5px] leading-tight">{product.title}</b>
              <p className="mt-0.5 flex flex-col text-[13px]">
                {locked ? <span className="inline-flex items-center gap-1 text-[12px] font-bold text-accent-deep"><ProtoIcon name="lock" size={12} /> Inner Circle</span> : (
                  <>
                    <b className="tabular-nums">{price}</b>
                    {!member && product.memberPrice > 0 && product.memberPrice < product.price && <span className="text-[11.5px] text-muted tabular-nums">{naira(product.memberPrice)} members</span>}
                  </>
                )}
              </p>
            </div>
            {locked ? (
              <button type="button" onClick={onUnlock} className="mt-auto h-10 w-full rounded-full border-[1.5px] border-ink bg-surface text-[14px] font-semibold shadow-[0_3px_0_#111]">Unlock</button>
            ) : isOwned ? (
              <Link href="/library" className="mt-auto inline-flex h-10 w-full items-center justify-center gap-1 rounded-full border-[1.5px] border-ink bg-surface text-[14px] font-semibold shadow-[0_3px_0_#111]"><ProtoIcon name="check" size={16} /> Owned</Link>
            ) : (
              <button type="button" onClick={() => onBuy(product)} className="mt-auto h-10 w-full rounded-full bg-accent text-[14px] font-semibold text-white shadow-[0_3px_0_var(--accent-deep)]">{price === 'Included' ? 'Add' : 'Buy'}</button>
            )}
          </article>
        )
      })}
    </div>
  )
}
