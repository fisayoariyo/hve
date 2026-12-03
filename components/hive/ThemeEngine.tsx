'use client'

import React, { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { usePrototype, THEME_PRESETS } from '@/lib/prototype-state'
import { ProtoIcon, CoverArt, HexAvatar } from './PrototypeSVGs'
import { useHiveAuth } from '@/lib/hive-auth'
import { communitiesApi, getApiErrorMessage, studioApi } from '@/lib/api'

const GOOGLE_FONTS = [
  'Nunito',
  'Outfit',
  'Bricolage Grotesque',
  'Fraunces',
  'DM Serif Display',
  'Playfair Display',
  'Syne',
  'Lora',
  'Space Mono',
  'Bebas Neue',
  'Archivo Black',
  'Caveat',
]

export function ThemeEngine() {
  const pathname = usePathname()
  const router = useRouter()
  const { state, applyThemePreset, updateTheme, showToast, setScreen } = usePrototype()
  const { activeCreatorCommunity } = useHiveAuth()

  const [activeTab, setActiveTab] = useState<'presets' | 'colors' | 'type' | 'layout' | 'css'>('presets')
  const [previewTarget, setPreviewTarget] = useState<'home' | 'store' | 'checkout' | 'live' | 'email' | 'certificate'>('home')
  const [primaryColor, setPrimaryColor] = useState(state.theme.p)
  const [secColor, setSecColor] = useState(state.theme.sec)
  const [borderRadius, setBorderRadius] = useState(state.theme.r)
  const [headingFont, setHeadingFont] = useState(state.theme.hf)
  const [buttonStyle, setButtonStyle] = useState(state.theme.btn)
  const [cardStyle, setCardStyle] = useState(state.theme.card)
  const [coverStyle, setCoverStyle] = useState(state.theme.cover)
  const [customCSS, setCustomCSS] = useState('')
  const [publishing, setPublishing] = useState(false)

  useEffect(() => {
    if (!activeCreatorCommunity?.slug) return
    communitiesApi
      .getCommunityBySlug(activeCreatorCommunity.slug)
      .then(data => {
        const tokens = data.theme as Record<string, any>
        const colors = tokens?.colors ?? {}
        const fonts = tokens?.fonts ?? {}
        if (typeof colors.primary === 'string') setPrimaryColor(colors.primary)
        if (typeof colors.secondary === 'string') setSecColor(colors.secondary)
        if (typeof tokens?.radius === 'number') setBorderRadius(tokens.radius)
        if (typeof fonts.heading === 'string') setHeadingFont(fonts.heading)
        if (typeof tokens?.buttonStyle === 'string' && ['soft', 'outline', 'filled', '3d', 'pill', 'glow'].includes(tokens.buttonStyle)) {
          setButtonStyle(tokens.buttonStyle as typeof buttonStyle)
        }
        if (typeof tokens?.cardStyle === 'string' && ['flat', 'bordered', 'shadow', 'glass'].includes(tokens.cardStyle)) {
          setCardStyle(tokens.cardStyle as typeof cardStyle)
        }
        if (typeof tokens?.coverStyle === 'string' && ['pattern', 'waves', 'gradient', 'stripes', 'solid', 'photo'].includes(tokens.coverStyle)) {
          setCoverStyle(tokens.coverStyle as typeof coverStyle)
        }
        if (typeof tokens?.customCSS === 'string') setCustomCSS(tokens.customCSS)
      })
      .catch(() => {
        // Keep defaults if theme hasn't been customized yet
      })
  }, [activeCreatorCommunity?.slug])

  const handlePublish = async () => {
    if (!activeCreatorCommunity?.id) {
      showToast('Select or create a community first.')
      return
    }
    const tokens = {
      colors: {
        primary: primaryColor,
        secondary: secColor,
        background: state.theme.bg,
        surface: state.theme.sf,
        ink: state.theme.ink,
      },
      fonts: {
        heading: headingFont,
        body: state.theme.bf,
      },
      radius: borderRadius,
      buttonStyle,
      cardStyle,
      coverStyle,
      customCSS,
    }
    if (new Blob([JSON.stringify(tokens)]).size > 16384) {
      showToast('Theme payload exceeds 16 KB limit. Shorten custom CSS.')
      return
    }
    setPublishing(true)
    try {
      const res = await studioApi.publishTheme(activeCreatorCommunity.id, { tokens })
      updateTheme({
        p: primaryColor,
        sec: secColor,
        r: borderRadius,
        hf: headingFont,
        btn: buttonStyle,
        card: cardStyle,
        cover: coverStyle,
      })
      showToast(`Theme published (v${res.version})!`)
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not publish theme.'))
    } finally {
      setPublishing(false)
    }
  }

  const handleCopyThemeCode = () => {
    const code = JSON.stringify({
      colors: { primary: primaryColor, secondary: secColor, background: state.theme.bg, surface: state.theme.sf, ink: state.theme.ink },
      fonts: { heading: headingFont, body: state.theme.bf },
      radius: borderRadius,
      buttonStyle,
    }, null, 2)
    void navigator.clipboard.writeText(code)
    showToast('Theme JSON code copied to clipboard!')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => pathname === '/prototype' ? setScreen('dash') : router.push('/dashboard')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface border border-line text-muted hover:text-ink"
            aria-label="Back to dashboard"
          >
            <ProtoIcon name="back" size={18} />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-ink leading-tight">Theme &amp; Branding Studio</h2>
            <p className="text-xs text-muted">
              {activeCreatorCommunity ? `${activeCreatorCommunity.name} · ` : ''}Customize fonts, colors, and live store styling
            </p>
          </div>
        </div>
        <button
          disabled={publishing}
          onClick={() => void handlePublish()}
          className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-accent-deep transition-all disabled:opacity-60"
        >
          {publishing ? 'Publishing…' : 'Publish Theme'}
        </button>
      </div>

      {customCSS && <style>{`@scope ([data-theme-preview]) { ${customCSS} }`}</style>}
      <div className="rounded-3xl border-2 border-line bg-surface p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-muted uppercase tracking-wider">Live Preview</span>
          <div className="flex min-w-0 flex-1 justify-end gap-1 overflow-x-auto">
            {(['home', 'store', 'checkout', 'live', 'email', 'certificate'] as const).map(target => (
              <button
                key={target}
                onClick={() => setPreviewTarget(target)}
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold capitalize transition-all ${
                  previewTarget === target ? 'bg-ink text-white' : 'bg-page text-muted hover:text-ink'
                }`}
              >
                {target}
              </button>
            ))}
          </div>
        </div>

        <div
          data-theme-preview
          className="rounded-2xl p-4 border border-line transition-all"
          style={{
            backgroundColor: state.theme.bg,
            color: state.theme.ink,
            borderRadius: `${borderRadius}px`,
            fontFamily: headingFont,
          }}
        >
          {previewTarget === 'home' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <HexAvatar size={36} skin="#5A3A22" bg={secColor} />
                <div>
                  <h4 className="text-sm font-extrabold" style={{ color: state.theme.ink }}>{activeCreatorCommunity?.name || 'Halo House'}</h4>
                  <p className="text-[11px]" style={{ color: primaryColor }}>
                    {activeCreatorCommunity ? `${activeCreatorCommunity.member_count.toLocaleString()} Members` : '1,284 Community Members'}
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-black/10 bg-white/70 space-y-1">
                <p className="text-xs font-bold">Unreleased Demo: Lagos Light v3</p>
                <p className="text-[11px] opacity-80">Stream exclusively for Inner Circle supporters.</p>
              </div>
              <button
                onClick={() => showToast('Community join preview. Open Fan view to join.')}
                className="px-4 py-2 rounded-full text-xs font-bold text-white transition-all shadow-sm"
                style={{ backgroundColor: primaryColor }}
              >
                Join Community
              </button>
            </div>
          )}

          {previewTarget === 'store' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">{activeCreatorCommunity?.name || 'Halo House'} Store</span>
                <span className="text-[10px] opacity-70">Member Pricing Enabled</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white/80 border border-black/10">
                <div className="h-10 w-10 rounded-lg overflow-hidden shrink-0">
                  <CoverArt seed={3} title="DRUM KIT" artist="Ayo Halo" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate">Halo Drum Kit Vol. 1</p>
                  <p className="text-[11px]" style={{ color: primaryColor }}>₦9,000 for members</p>
                </div>
                <button
                  onClick={() => showToast('Store checkout preview. Open Fan view to buy.')}
                  className="px-3 py-1 rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: primaryColor }}
                >
                  Buy
                </button>
              </div>
            </div>
          )}

          {previewTarget === 'checkout' && (
            <div className="space-y-2 text-center p-3 rounded-xl bg-white/90">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full text-white font-bold" style={{ backgroundColor: primaryColor }}>✓</div>
              <h4 className="text-xs font-extrabold">Payment Successful</h4>
              <p className="text-[10px] opacity-70">Your digital download is ready in your library.</p>
            </div>
          )}

          {previewTarget === 'certificate' && (
            <div className="p-4 rounded-xl text-center space-y-1 border-4 border-double" style={{ borderColor: primaryColor, backgroundColor: '#FAF8F5' }}>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Certificate of Completion</span>
              <h4 className="text-sm font-extrabold text-ink">Tobi Adeyemi</h4>
              <p className="text-[10px] text-muted">Drum Mixing Masterclass (6 Lessons)</p>
            </div>
          )}
          {previewTarget === 'live' && <div className="space-y-2"><strong className="text-sm">{activeCreatorCommunity?.name || 'Halo House'} is live</strong><p className="text-xs">642 fans watching · Live chat and coin gifting</p><span className="inline-block rounded-full px-3 py-1 text-xs text-white" style={{ backgroundColor: primaryColor }}>Send a gift</span></div>}
          {previewTarget === 'email' && <div className="space-y-2 rounded-xl bg-white/80 p-3"><p className="text-xs">From: {activeCreatorCommunity?.name || 'Halo House'}</p><strong className="text-sm">New release for our members</strong><p className="text-xs">Thanks for being part of the Hive. Your early access starts now.</p><span className="inline-block rounded-full px-3 py-1 text-xs text-white" style={{ backgroundColor: primaryColor }}>Listen now</span></div>}
        </div>
      </div>

      <div className="flex gap-2 border-b border-line pb-2">
        {(['presets', 'colors', 'type', 'layout', 'css'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold capitalize transition-all ${
              activeTab === tab ? 'bg-ink text-white' : 'text-muted hover:text-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'presets' && (
        <div className="space-y-3">
          <p className="text-xs text-muted">Choose from 8 curated design systems:</p>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(THEME_PRESETS).map(([key, p]) => (
              <button
                key={key}
                onClick={() => {
                  applyThemePreset(key)
                  setPrimaryColor(p.p)
                  setSecColor(p.sec)
                  setBorderRadius(p.r)
                  setHeadingFont(p.hf)
                  setButtonStyle(p.btn)
                  setCardStyle(p.card)
                  setCoverStyle(p.cover)
                }}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  state.currentPreset === key
                    ? 'border-accent bg-soft shadow-sm'
                    : 'border-line bg-surface hover:bg-page'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  <span className="h-4 w-4 rounded-full" style={{ backgroundColor: p.p }} />
                  <span className="h-4 w-4 rounded-full" style={{ backgroundColor: p.sec }} />
                  <span className="h-4 w-4 rounded-full border border-line" style={{ backgroundColor: p.bg }} />
                </div>
                <h4 className="text-xs font-extrabold text-ink truncate">{p.n}</h4>
                <p className="text-[10px] text-muted capitalize">{p.mode} · {p.hf}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'colors' && (
        <div className="rounded-2xl bg-surface p-4 border border-line space-y-4">
          <h4 className="text-xs font-extrabold uppercase text-muted tracking-wider">Palette Customization</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Primary Accent</label>
              <div className="flex items-center gap-2">
                <input type="color" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="h-10 w-12 rounded-lg border border-line cursor-pointer" />
                <span className="text-xs font-mono font-bold">{primaryColor.toUpperCase()}</span>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-muted block mb-1">Secondary Highlight</label>
              <div className="flex items-center gap-2">
                <input type="color" value={secColor} onChange={e => setSecColor(e.target.value)} className="h-10 w-12 rounded-lg border border-line cursor-pointer" />
                <span className="text-xs font-mono font-bold">{secColor.toUpperCase()}</span>
              </div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-bold text-muted mb-1">
              <span>Corner Roundness</span>
              <span>{borderRadius}px</span>
            </div>
            <input type="range" min="0" max="32" value={borderRadius} onChange={e => setBorderRadius(Number(e.target.value))} className="w-full accent-accent" />
          </div>
        </div>
      )}

      {activeTab === 'type' && (
        <div className="rounded-2xl bg-surface p-4 border border-line space-y-3">
          <h4 className="text-xs font-extrabold uppercase text-muted tracking-wider">Heading Font</h4>
          <div className="grid grid-cols-3 gap-2">
            {GOOGLE_FONTS.map(font => (
              <button
                key={font}
                onClick={() => setHeadingFont(font)}
                style={{ fontFamily: font }}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  headingFont === font ? 'border-accent bg-soft font-extrabold' : 'border-line bg-page text-muted hover:text-ink'
                }`}
              >
                <span className="text-base block">Aa</span>
                <span className="text-[10px] truncate block">{font}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'layout' && (
        <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
          <label className="block text-xs font-bold">Button style<select value={buttonStyle} onChange={event => setButtonStyle(event.target.value as typeof buttonStyle)} className="mt-1 w-full rounded-xl border border-line bg-page p-2">{['filled', '3d', 'pill', 'outline', 'soft', 'glow'].map(value => <option key={value}>{value}</option>)}</select></label>
          <label className="block text-xs font-bold">Card style<select value={cardStyle} onChange={event => setCardStyle(event.target.value as typeof cardStyle)} className="mt-1 w-full rounded-xl border border-line bg-page p-2">{['flat', 'bordered', 'shadow', 'glass'].map(value => <option key={value}>{value}</option>)}</select></label>
          <label className="block text-xs font-bold">Cover style<select value={coverStyle} onChange={event => setCoverStyle(event.target.value as typeof coverStyle)} className="mt-1 w-full rounded-xl border border-line bg-page p-2">{['waves', 'pattern', 'gradient', 'stripes', 'solid', 'photo'].map(value => <option key={value}>{value}</option>)}</select></label>
          <p className="text-xs text-muted">Your selections will be saved when you publish the theme.</p>
        </div>
      )}

      {activeTab === 'css' && (
        <div className="space-y-2 rounded-2xl border border-line bg-surface p-4">
          <label htmlFor="theme-css" className="text-xs font-bold">Custom CSS</label>
          <textarea id="theme-css" value={customCSS} onChange={event => setCustomCSS(event.target.value)} rows={6} placeholder="/* Add CSS for your community theme */" className="w-full rounded-xl border border-line bg-page p-3 font-mono text-xs" />
          <p className="text-xs text-muted">Custom CSS is saved with Publish Theme.</p>
        </div>
      )}

      <button onClick={handleCopyThemeCode} className="w-full h-11 rounded-full bg-surface border border-line text-xs font-bold text-ink hover:bg-page transition-all">
        Copy Theme JSON Code
      </button>
    </div>
  )
}
