'use client'

import Image from 'next/image'
import { ShoppingBag } from 'lucide-react'
import { HiveButton } from '@/components/hive/HiveButton'
import { HiveCard } from '@/components/hive/HiveCard'
import { HivePill } from '@/components/hive/HivePill'
import { usePrototype } from '@/lib/prototype-state'

const currency = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })

interface ProductCardProps {
  product: { id: string; name: string; artiste: string; price: number; image: string; category: string; inStock: boolean }
}

export function ProductCard({ product }: ProductCardProps) {
  const { openCheckout } = usePrototype()

  const handleBuy = () => {
    openCheckout({
      id: product.id,
      hiveId: 'halo',
      title: product.name,
      category: product.category,
      price: product.price,
      memberPrice: Math.round(product.price * 0.8),
      tierRequired: 'free',
      color: '#3A7DF6',
      icon: 'bag',
      artistName: product.artiste,
    })
  }

  return (
    <HiveCard className="group overflow-hidden p-0">
      <div className="relative aspect-video bg-line">
        <Image src={product?.image ?? ''} alt={product?.name ?? ''} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
        {!product?.inStock && <div className="absolute inset-0 bg-media-dark text-on-color flex items-center justify-center"><span className="text-sm font-medium">Sold Out</span></div>}
        <HivePill className="absolute right-2 top-2">{product?.category ?? ''}</HivePill>
      </div>
      <div className="p-3 space-y-2">
        <p className="text-xs text-muted">{product?.artiste ?? ''}</p>
        <h3 className="font-semibold text-sm">{product?.name ?? ''}</h3>
        <div className="flex items-center justify-between">
          <span className="text-accent-deep font-bold text-sm">{currency.format(product.price)}</span>
          <HiveButton
            variant="sm"
            onClick={handleBuy}
            disabled={!product.inStock}
            className="shadow-sm hover:scale-105 transition-all"
          >
            <ShoppingBag size={12} className="mr-1" /> Buy
          </HiveButton>
        </div>
      </div>
    </HiveCard>
  )
}
