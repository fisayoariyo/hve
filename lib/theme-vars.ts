import type { CSSProperties } from 'react'

const SAFE_COLOR_RE = /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|var\(--[a-zA-Z0-9-_]+\))$/
const SAFE_FONT_RE = /^[a-zA-Z0-9\s,'"-]{1,80}$/

function safeColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return SAFE_COLOR_RE.test(trimmed) ? trimmed : undefined
}

function safeFont(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return SAFE_FONT_RE.test(trimmed) ? trimmed : undefined
}

/**
 * Converts community `theme` tokens returned by `GET /v1/api/communities/by-slug/{slug}`
 * into CSS custom properties compatible with the existing Hive design system.
 */
export function themeToCssVars(tokens: Record<string, unknown> | null | undefined): CSSProperties {
  if (!tokens || typeof tokens !== 'object') return {}

  const vars: Record<string, string> = {}
  const colors = (tokens.colors && typeof tokens.colors === 'object' ? tokens.colors : tokens) as Record<string, unknown>
  const fonts = (tokens.fonts && typeof tokens.fonts === 'object' ? tokens.fonts : tokens) as Record<string, unknown>

  const primary = safeColor(colors.primary ?? colors.accent ?? colors.p)
  const secondary = safeColor(colors.secondary ?? colors.honey ?? colors.sec)
  const background = safeColor(colors.background ?? colors.page ?? colors.bg)
  const surface = safeColor(colors.surface ?? colors.card ?? colors.sf)
  const ink = safeColor(colors.ink ?? colors.text ?? colors.foreground)

  if (primary) {
    vars['--accent'] = primary
    vars['--accent-deep'] = primary
  }
  if (secondary) {
    vars['--honey'] = secondary
  }
  if (background) {
    vars['--page'] = background
  }
  if (surface) {
    vars['--surface'] = surface
  }
  if (ink) {
    vars['--ink'] = ink
  }

  const radius = tokens.radius ?? tokens.r
  if (typeof radius === 'number' && Number.isFinite(radius) && radius >= 0 && radius <= 40) {
    vars['--radius'] = `${radius}px`
  } else if (typeof radius === 'string' && /^\d{1,2}px$/.test(radius.trim())) {
    vars['--radius'] = radius.trim()
  }

  const headingFont = safeFont(fonts.heading ?? fonts.display ?? fonts.hf)
  const bodyFont = safeFont(fonts.body ?? fonts.sans ?? fonts.bf)
  if (headingFont) vars['--font-display'] = headingFont
  if (bodyFont) vars['--font-sans'] = bodyFont

  return vars as CSSProperties
}
