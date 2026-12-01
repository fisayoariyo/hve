'use client'

import React, { useState } from 'react'
import { usePrototype, ShopItem } from '@/lib/prototype-state'
import { ProtoIcon, CoverArt } from './PrototypeSVGs'

const CURRENCY_RATES: Record<string, { rate: number; sym: string }> = {
  NGN: { rate: 1, sym: '₦' },
  USD: { rate: 1550, sym: '$' },
  GHS: { rate: 105, sym: 'GH₵' },
  KES: { rate: 12, sym: 'KSh' },
}

export function CheckoutModal() {
  const { state } = usePrototype()
  if (!state.checkoutItem || state.activeModal !== 'checkout') return null
  return <CheckoutForm key={state.checkoutItem.id} item={state.checkoutItem} />
}

function CheckoutForm({ item }: { item: ShopItem }) {
  const { state, closeModal, completePurchase } = usePrototype()

  const [step, setStep] = useState<'details' | 'pay' | 'done'>('details')
  const [currency, setCurrency] = useState<'NGN' | 'USD' | 'GHS' | 'KES'>('NGN')
  const [email, setEmail] = useState('tobi.adeyemi@gmail.com')
  const [name, setName] = useState('Tobi Adeyemi')
  const [phone, setPhone] = useState('0803 412 7789')
  const [couponCode, setCouponCode] = useState('')
  const [discountPercent, setDiscountPercent] = useState(0)
  const [codeApplied, setCodeApplied] = useState(false)
  const [codeError, setCodeError] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'transfer' | 'ussd' | 'coins'>('card')
  const [selectedBank, setSelectedBank] = useState('GTBank')
  const [detailsError, setDetailsError] = useState('')

  const basePrice = state.fanTier === 'inner' ? item.memberPrice : item.price
  const discountAmount = Math.round(basePrice * (discountPercent / 100))
  const finalPriceNGN = Math.max(0, basePrice - discountAmount)

  const formatPrice = (ngnAmount: number) => {
    const { rate, sym } = CURRENCY_RATES[currency]
    if (currency === 'NGN') return '₦' + ngnAmount.toLocaleString('en-NG')
    const converted = ngnAmount / rate
    return sym + converted.toLocaleString('en-US', { minimumFractionDigits: currency === 'USD' ? 2 : 0, maximumFractionDigits: 2 })
  }

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase()
    if (code === 'HALO10') {
      setDiscountPercent(10)
      setCodeApplied(true)
      setCodeError('')
    } else if (code === 'INNER20') {
      setDiscountPercent(20)
      setCodeApplied(true)
      setCodeError('')
    } else {
      setCodeError('Invalid coupon code. Try HALO10 or INNER20.')
    }
  }

  const handleExecutePayment = () => {
    if (completePurchase(item, paymentMethod, discountPercent)) setStep('done')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in" onClick={event => { if (event.target === event.currentTarget) closeModal() }}>
      <div role="dialog" aria-modal="true" aria-label="Checkout" className="relative w-full max-w-[480px] max-h-[90dvh] overflow-y-auto rounded-3xl bg-page p-6 text-ink shadow-2xl border border-line">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div>
            <span className="font-extrabold text-accent text-lg">Nectrr <span className="text-honey">Hive</span></span>
            <span className="text-xs text-muted block">Checkout & Order Delivery</span>
          </div>
          <button
            onClick={closeModal}
            aria-label="Close checkout"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface border border-line text-muted hover:text-ink"
          >
            ✕
          </button>
        </div>

        {/* Steps Breadcrumb */}
        <div className="flex gap-2 py-4">
          {[
            { id: 'details', label: '1. Details' },
            { id: 'pay', label: '2. Payment' },
            { id: 'done', label: '3. Complete' },
          ].map(s => {
            const isCurrent = step === s.id
            const isDone = (s.id === 'details' && step !== 'details') || (s.id === 'pay' && step === 'done')
            return (
              <div
                key={s.id}
                className={`flex-1 text-center py-1 rounded-full text-xs font-bold transition-colors ${
                  isCurrent ? 'bg-accent text-white' : isDone ? 'bg-good/20 text-good' : 'bg-surface text-muted border border-line'
                }`}
              >
                {isDone ? '✓ ' : ''}{s.label}
              </div>
            )
          })}
        </div>

        {/* STEP 1: DETAILS */}
        {step === 'details' && (
          <div className="space-y-4">
            {/* Product summary card */}
            <div className="flex gap-3 rounded-2xl bg-surface p-3 border border-line items-center">
              <div className="h-16 w-16 rounded-xl overflow-hidden shrink-0 border border-line">
                <CoverArt seed={item.coverVariant || 1} title={item.title} artist={item.artistName} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] text-muted block uppercase tracking-wider font-bold">{item.category}</span>
                <p className="font-bold text-sm truncate">{item.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-base font-extrabold text-ink">{formatPrice(basePrice)}</span>
                  {state.fanTier === 'inner' && item.memberPrice < item.price && (
                    <span className="rounded-full bg-soft px-2 py-0.5 text-[10px] font-bold text-accent-deep">
                      Inner Circle Price
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Currency selector */}
            <div className="flex items-center justify-between rounded-xl bg-surface p-2 border border-line">
              <span className="text-xs font-bold text-muted px-2">Pay in:</span>
              <div className="flex gap-1">
                {(['NGN', 'USD', 'GHS', 'KES'] as const).map(cur => (
                  <button
                    key={cur}
                    onClick={() => setCurrency(cur)}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all ${
                      currency === cur ? 'bg-ink text-white shadow-sm' : 'bg-page text-muted hover:text-ink'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>

            {/* Contact inputs */}
            <div className="space-y-3 bg-surface p-4 rounded-2xl border border-line">
              <div>
                <label className="text-xs font-bold text-muted block mb-1">Email address (Receipt & download link)</label>
                <input
                  type="email"
                  aria-label="Email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-line bg-page text-sm font-semibold focus:outline-accent"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted block mb-1">Full name</label>
                <input
                  type="text"
                  value={name}
                  aria-label="Full name"
                  onChange={e => setName(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-line bg-page text-sm font-semibold focus:outline-accent"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted block mb-1">Phone number (optional)</label>
                <input
                  type="tel"
                  aria-label="Phone number"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-line bg-page text-sm font-semibold focus:outline-accent"
                />
              </div>
            </div>

            {/* Discount code section */}
            <div className="bg-surface p-3 rounded-2xl border border-line space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Discount code (e.g. HALO10)"
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl border border-line bg-page text-xs font-bold uppercase focus:outline-accent"
                />
                <button
                  onClick={handleApplyCoupon}
                  className="px-4 h-10 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent-deep transition-all"
                >
                  {codeApplied ? 'Applied' : 'Apply'}
                </button>
              </div>
              {codeError && <p className="text-xs text-red font-semibold">{codeError}</p>}
              {codeApplied && (
                <p className="text-xs text-good font-bold flex items-center gap-1">
                  ✓ {discountPercent}% discount applied!
                </p>
              )}
            </div>

            {/* Price breakdown */}
            <div className="bg-surface p-3 rounded-2xl border border-line space-y-1.5 text-xs">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatPrice(basePrice)}</span>
              </div>
              {discountPercent > 0 && (
                <div className="flex justify-between text-good font-bold">
                  <span>Discount ({discountPercent}%)</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Network / Processing Fee</span>
                <span>₦0</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-line text-sm font-extrabold text-ink">
                <span>Total Due</span>
                <span>{formatPrice(finalPriceNGN)}</span>
              </div>
            </div>

            {detailsError && <p role="alert" className="text-sm text-red">{detailsError}</p>}
            <button
              onClick={() => {
                if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) { setDetailsError('Enter a valid email address.'); return }
                if (!name.trim()) { setDetailsError('Enter your full name.'); return }
                setDetailsError('')
                setStep('pay')
              }}
              className="w-full h-12 rounded-full bg-accent text-white font-bold text-sm shadow-md hover:bg-accent-deep transition-all"
            >
              Proceed to Payment ({formatPrice(finalPriceNGN)})
            </button>
          </div>
        )}

        {/* STEP 2: PAYMENT METHOD */}
        {step === 'pay' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-ink text-white p-4 flex items-center justify-between">
              <div>
                <span className="text-xs text-neutral-400 block">{item.title}</span>
                <span className="text-2xl font-extrabold">{formatPrice(finalPriceNGN)}</span>
              </div>
              <button onClick={() => setStep('details')} className="text-xs text-accent font-bold underline">
                Change Details
              </button>
            </div>

            {/* Payment method selector */}
            <div className="space-y-2">
              {[
                { id: 'card', name: 'Debit / Credit Card', sub: 'Mastercard, Visa, Verve', icon: 'card' },
                { id: 'transfer', name: 'Bank Transfer', sub: 'Instant virtual account confirmation', icon: 'coin' },
                { id: 'ussd', name: 'USSD Bank Dial', sub: 'Dial code on your mobile phone', icon: 'chat' },
                { id: 'coins', name: `Coin Balance (${state.coins} coins)`, sub: 'Pay with your wallet coins', icon: 'star' },
              ].map(m => (
                <label
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id as any)}
                  className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === m.id ? 'border-accent bg-soft font-bold' : 'border-line bg-surface hover:bg-page'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymethod"
                    checked={paymentMethod === m.id}
                    onChange={() => setPaymentMethod(m.id as typeof paymentMethod)}
                    className="accent-accent"
                  />
                  <ProtoIcon name={m.icon} size={20} color={paymentMethod === m.id ? '#2A5FC4' : '#636360'} />
                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-bold leading-tight">{m.name}</p>
                    <p className="text-[11px] text-muted">{m.sub}</p>
                  </div>
                </label>
              ))}
            </div>

            {/* Dynamic Payment Rail Fields */}
            {paymentMethod === 'card' && (
              <div className="bg-surface p-4 rounded-2xl border border-line space-y-3">
                <div>
                  <label className="text-xs font-bold text-muted block mb-1">Card number</label>
                  <input
                    type="text"
                    defaultValue="4084 0840 8408 4081"
                    className="w-full h-11 px-3 rounded-xl border border-line bg-page text-sm font-mono font-bold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-bold text-muted block mb-1">Expiry</label>
                    <input
                      type="text"
                      defaultValue="09/28"
                      className="w-full h-11 px-3 rounded-xl border border-line bg-page text-sm font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted block mb-1">CVV</label>
                    <input
                      type="text"
                      defaultValue="408"
                      className="w-full h-11 px-3 rounded-xl border border-line bg-page text-sm font-mono font-bold"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'transfer' && (
              <div className="bg-soft p-4 rounded-2xl border border-accent/30 space-y-2 text-center">
                <span className="text-xs font-bold text-muted block">Wema Bank · Nectrr Hive Virtual Account</span>
                <p className="text-2xl font-mono font-extrabold text-accent-deep tracking-wider">9920 4471 82</p>
                <p className="text-[11px] text-muted">Account valid for 29:54 minutes. Transfers confirm in seconds.</p>
              </div>
            )}

            {paymentMethod === 'ussd' && (
              <div className="bg-surface p-4 rounded-2xl border border-line space-y-3">
                <label className="text-xs font-bold text-muted block">Choose your bank:</label>
                <select
                  value={selectedBank}
                  onChange={e => setSelectedBank(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-line bg-page text-sm font-bold"
                >
                  <option value="GTBank">GTBank (*737*...)</option>
                  <option value="Access">Access Bank (*901*...)</option>
                  <option value="Zenith">Zenith Bank (*966*...)</option>
                  <option value="FirstBank">First Bank (*894*...)</option>
                </select>
                <div className="bg-soft p-3 rounded-xl text-center">
                  <span className="text-xs text-muted block">Dial on your registered SIM:</span>
                  <span className="text-base font-mono font-extrabold text-accent-deep">*737*000*4821#</span>
                </div>
              </div>
            )}

            {paymentMethod === 'coins' && (
              <div className="bg-surface p-4 rounded-2xl border border-line text-center space-y-2">
                <p className="text-sm font-bold">Wallet Coin Balance: {state.coins} coins</p>
                {state.coins < finalPriceNGN ? (
                  <p className="text-xs text-red font-bold">
                    You need {(finalPriceNGN - state.coins).toLocaleString()} more coins to complete this purchase.
                  </p>
                ) : (
                  <p className="text-xs text-good font-bold">
                    ✓ You will have {(state.coins - finalPriceNGN).toLocaleString()} coins remaining.
                  </p>
                )}
              </div>
            )}

            <button
              onClick={handleExecutePayment}
              disabled={paymentMethod === 'coins' && state.coins < finalPriceNGN}
              className="w-full h-12 rounded-full bg-accent text-white font-bold text-sm shadow-md hover:bg-accent-deep transition-all disabled:opacity-40"
            >
              {paymentMethod === 'transfer' ? 'I Have Sent The Transfer' : `Pay ${formatPrice(finalPriceNGN)}`}
            </button>
          </div>
        )}

        {/* STEP 3: DONE / RECEIPT */}
        {step === 'done' && (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-good text-white text-3xl font-bold shadow-lg animate-bounce">
              ✓
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-ink">Payment Successful!</h3>
              <p className="text-xs text-muted mt-1">Receipt has been sent to {email}</p>
            </div>

            <div className="rounded-2xl bg-surface p-4 border border-line text-left space-y-2 text-xs">
              <div className="flex justify-between border-b border-line pb-2">
                <span className="text-muted">Order ID:</span>
                <span className="font-mono font-bold">SEL-48213</span>
              </div>
              <div className="flex justify-between border-b border-line pb-2">
                <span className="text-muted">Item:</span>
                <span className="font-bold">{item.title}</span>
              </div>
              <div className="flex justify-between border-b border-line pb-2">
                <span className="text-muted">Amount Paid:</span>
                <span className="font-bold text-good">{formatPrice(finalPriceNGN)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">XP Earned:</span>
                <span className="font-bold text-honey">+35 XP</span>
              </div>
            </div>

            <button
              onClick={closeModal}
              className="w-full h-12 rounded-full bg-accent text-white font-bold text-sm shadow-md hover:bg-accent-deep transition-all"
            >
              Done & Close
            </button>
          </div>
        )}

        {/* Footer Security Badge */}
        <div className="mt-4 pt-3 border-t border-line text-center flex items-center justify-center gap-1.5 text-[11px] text-muted">
          <ProtoIcon name="lock" size={13} color="#636360" />
          <span>Secured by Nectrr Hive 256-bit payment rail</span>
        </div>
      </div>
    </div>
  )
}
