'use client'

import React from 'react'

export const ICONS: Record<string, string> = {
  moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  camera: '<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M9 6l1.5-2h3L15 6"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  home: '<path d="M3 11l9-8 9 8v10a1 1 0 01-1 1h-5v-7H9v7H4a1 1 0 01-1-1z"/>',
  bag: '<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2"/>',
  live: '<circle cx="12" cy="12" r="3"/><path d="M6.3 6.3a8 8 0 000 11.4M17.7 6.3a8 8 0 010 11.4M3.5 3.5a12 12 0 000 17M20.5 3.5a12 12 0 010 17"/>',
  book: '<path d="M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-3 3"/><path d="M20 4v14h-7"/>',
  chat: '<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  brush: '<path d="M14 4l6 6-9 9H5v-6z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  shirt: '<path d="M8 3l-5 3 2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 01-8 0z"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0114 0M16 4a3.5 3.5 0 010 7M22 20a7 7 0 00-4-6.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  flame: '<path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3 0-6 1-8z"/>',
  star: '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21l1.5-7L2 9.3l7-.8z"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 6-8 11-8 11z"/>',
  rose: '<circle cx="12" cy="8" r="5"/><path d="M12 13v8M12 17l-4-2M12 18l4-2"/>',
  crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 9.5h4.5a2 2 0 010 4H10a2 2 0 000 4H15"/>',
  bell: '<path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 004 0"/>',
  send: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  poll: '<path d="M4 20V10M10 20V4M16 20v-7"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',
  logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
}

export function ProtoIcon({ name, color = 'currentColor', size = 20, className = '' }: { name: string; color?: string; size?: number; className?: string }) {
  const path = ICONS[name] || ICONS.spark
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: size, height: size, flexShrink: 0 }}
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: path }}
    />
  )
}

export function HexAvatar({ size = 44, skin = '#8D5524', bg = '#D6E4FD', className = '' }: { size?: number; skin?: string; bg?: string; className?: string }) {
  return (
    <svg className={`flex-shrink-0 ${className}`} width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <polygon points="100,6 186,54 186,146 100,194 14,146 14,54" fill={bg} />
      <path d="M44 196 Q100 150 156 196 Z" fill="#111" />
      <circle cx="100" cy="104" r="46" fill={skin} />
      <path d="M56 98 Q58 54 100 54 Q142 54 144 98 Q130 76 100 76 Q70 76 56 98 Z" fill="#1E1A17" />
      <circle cx="84" cy="108" r="5" fill="#111" />
      <circle cx="116" cy="108" r="5" fill="#111" />
      <path d="M88 126 Q100 136 112 126" stroke="#111" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

const PALETTES = [
  ['#F5A524', '#D93F44', '#2B1B12', '#FDE7B8'],
  ['#3A7DF6', '#14203A', '#F5A524', '#EAF1FE'],
  ['#1F8A5B', '#0E2E22', '#E0AC69', '#CDEFE0'],
  ['#8E4EC6', '#1D1230', '#F9D3E4', '#E3D7F7'],
  ['#D6409F', '#2A0F1F', '#FDE7B8', '#F9D3E4'],
  ['#111111', '#3A7DF6', '#F5A524', '#F4F4F4'],
]

export function CoverArt({ seed = 1, title = 'TITLE', artist = 'Artiste', className = '' }: { seed?: number; title?: string; artist?: string; className?: string }) {
  const p = PALETTES[seed % PALETTES.length]
  const v = seed % 4

  let artContent = null
  if (v === 0) {
    artContent = (
      <>
        <rect width="150" height="150" fill={p[0]} />
        {[60, 46, 32, 18].map((r, i) => (
          <circle key={i} cx="105" cy="52" r={r} fill={i % 2 ? p[0] : p[1]} />
        ))}
        <rect y="96" width="150" height="54" fill={p[2]} />
      </>
    )
  } else if (v === 1) {
    artContent = (
      <>
        <rect width="150" height="150" fill={p[1]} />
        {[0, 1, 2, 3, 4].map(i => (
          <path key={i} d={`M-10 ${40 + i * 18} Q 37 ${20 + i * 18} 75 ${40 + i * 18} T 160 ${40 + i * 18}`} stroke={i % 2 ? p[0] : p[2]} strokeWidth="7" fill="none" />
        ))}
      </>
    )
  } else if (v === 2) {
    artContent = (
      <>
        <rect width="150" height="150" fill={p[3]} />
        {Array.from({ length: 49 }, (_, i) => {
          const x = 12 + (i % 7) * 21
          const y = 12 + Math.floor(i / 7) * 21
          const r = 2 + ((i * 7 + seed) % 5)
          return <circle key={i} cx={x} cy={y} r={r} fill={p[0]} />
        })}
        <circle cx="75" cy="70" r="30" fill={p[1]} />
      </>
    )
  } else {
    artContent = (
      <>
        <rect width="150" height="150" fill={p[2]} />
        {[0, 1, 2, 3, 4, 5].map(i => (
          <rect key={i} x={-40 + i * 30} y="-20" width="14" height="200" fill={p[0]} transform="rotate(30 75 75)" opacity=".9" />
        ))}
        <circle cx="48" cy="58" r="26" fill={p[1]} />
      </>
    )
  }

  return (
    <svg viewBox="0 0 150 150" className={`w-full h-full block ${className}`} role="img" aria-label={`Cover art for ${title}`}>
      {artContent}
      <rect x="0" y="112" width="150" height="38" fill="#000" opacity=".28" />
      <text x="10" y="128" fill="#fff" fontFamily="Nunito,sans-serif" fontWeight="800" fontSize="11">
        {title.length > 20 ? title.slice(0, 19) + '…' : title}
      </text>
      <text x="10" y="142" fill="#fff" opacity=".85" fontFamily="Nunito,sans-serif" fontSize="9">
        {artist}
      </text>
    </svg>
  )
}
