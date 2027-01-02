'use client'

// GlassCard — a card made of liquid glass. Your content sits on it; its face frosts and
// tints whatever lies behind the card, so the text stays readable, and its rim pulls it
// towards the centre.
//
//   <GlassCard className="w-64 p-5">…</GlassCard>                              // frosted glass
//   <GlassCard live className="size-44 p-4">…</GlassCard>                      // something moves behind it
//   <GlassCard blur={0} tint={0.3} className="w-64 p-5">…</GlassCard>          // clearer glass
//   <GlassCard material="tinted" className="bg-sky-500 p-5 text-white">…</GlassCard>
//
// The glass takes the card's corners (rounded-[28px] unless you bring a `rounded-*` class)
// and stays still under the pointer: a card holds content, it is not a button. Size and
// padding are yours, with classes. COPY VERBATIM. MIT — https://github.com/bilalgursen/liquid-glass

import { useContext, useMemo, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'

import { liquidBlur, liquidContentOptics, liquidContentTint, liquidOptics, liquidTint } from './liquid-material'
import { GlassSurfaceContext, GlassLayer, type GlassMaterial, type GlassOptics } from './glass-layer'

export type GlassSurfaceRole = 'content' | 'chrome'

export type GlassCardProps = {
  as?: 'section' | 'div' | 'header'
  children?: ReactNode
  /** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the card's own background colour. */
  material?: GlassMaterial
  /** Optical role: `content` (restrained reading cards, default) or `chrome` (floating bars, sidebars, toolbars). */
  surfaceRole?: GlassSurfaceRole
  /** Clear glass: how much tint covers the backdrop (0–1). Default: 0.68; yours applies to both. */
  tint?: number
  /** Clear glass: how much the backdrop is frosted, in px like CSS `blur()` (default 5). `0` shows it sharp. */
  blur?: number
  /** Repaint the backdrop every frame, for content that moves behind the card. It then draws while on screen. */
  live?: boolean
  /** Render the CSS surface without optical refraction. */
  refraction?: boolean
  /** Fine-tuning of the glass: tint colour, a rim line, frost mix, bend, light and shadow. Merged over the card's own. */
  optics?: GlassOptics
  className?: string
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'className'>

// A shared optical profile for static panels and shell surfaces.
export { GlassSurfaceContext } from './glass-layer'
const CARD_OPTICS: GlassOptics = { shadow: 0 }
const TINT = liquidTint
/** Dark glass: its own tint colour and cover, a white line just inside the rim and a faint black outline on the very edge. */
const DARK = { ...liquidOptics.dark, tint: liquidTint, outlineColor: '#000000', outlineAlpha: 0 }
const BLUR = liquidBlur

// The look before the glass draws (first paint, and the permanent look without WebGL2):
// the same tint, frost and line in CSS, through --glass-card-tint (-dark) and --glass-card-blur.
const fallback: Record<GlassMaterial, string> = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear:
    'border tblu-glass-base text-neutral-900 backdrop-blur-(--glass-card-blur) backdrop-saturate-150 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

export function GlassCard(props: GlassCardProps) {
  const profile = useContext(GlassSurfaceContext)
  const { as: Surface = 'div', children, material = 'clear', surfaceRole, tint, blur = profile.blur ?? BLUR, live = false, refraction = true, optics, className = '', style, ...rest } = { ...profile, ...props }
  const role: GlassSurfaceRole = surfaceRole ?? (Surface === 'header' ? 'chrome' : 'content')
  const isContent = role === 'content'
  const baseTint = tint ?? (isContent ? Math.min(0.92, (profile.tint ?? TINT) + (liquidContentTint - liquidTint)) : (profile.tint ?? TINT))
  // Rounded unless you bring your own corners: any `rounded-*` class replaces the default
  // (the stylesheet's order, not the class order, would otherwise decide which one wins).
  const corners = /(^|\s)!?rounded-/.test(className) ? '' : 'rounded-[28px]'
  const look = {
    '--glass-card-tint': `${Math.min(1, Math.max(0, baseTint)) * 100}%`,
    '--glass-card-tint-dark': `${Math.min(1, Math.max(0, baseTint)) * 100}%`,
    '--glass-card-blur': `${Math.max(0, blur)}px`,
  } as CSSProperties
  // Yours over the card's own. Content cards use calmer refraction/dispersion so reading surfaces
  // stay legible while floating chrome retains full liquid-glass refraction.
  const glass = useMemo<GlassOptics>(
    () => {
      const roleBase = isContent ? liquidContentOptics : liquidOptics
      const scaledProfile = isContent && profile.optics
        ? {
            ...profile.optics,
            refraction: (profile.optics.refraction ?? 1) * (liquidContentOptics.refraction ?? 0.55),
            dispersion: (profile.optics.dispersion ?? 0.12) * 0.35,
            rim: (profile.optics.rim ?? 0.8) * 0.7,
          }
        : profile.optics
      return {
        ...roleBase,
        ...CARD_OPTICS,
        ...scaledProfile,
        ...optics,
        dark: {
          tintColor: DARK.tintColor,
          tint: baseTint,
          borderColor: optics?.borderColor ?? DARK.borderColor,
          borderAlpha: optics?.borderAlpha ?? DARK.borderAlpha,
          outlineColor: optics?.outlineColor ?? DARK.outlineColor,
          outlineAlpha: optics?.outlineAlpha ?? DARK.outlineAlpha,
          ...optics?.dark,
        },
      }
    },
    [isContent, profile.optics, optics, baseTint],
  )
  return (
    <Surface data-glass-host="" data-glass-role={role} className={`${corners} ${fallback[material]} ${className}`} style={{ ...look, ...profile.style, ...style }} {...rest}>
      {/* The glass layer must be the host's first child. */}
      <GlassLayer disabled={!refraction} material={material} tint={baseTint} blur={blur} live={live} swell={false} optics={glass} />
      {/* The drop shadow, under the glass: controlled by CSS material tokens so Solid/Frosted never stack double shadows. */}
      <span aria-hidden className="tblu-glass-card-shadow pointer-events-none absolute inset-0 rounded-[inherit]" />
      {children}
    </Surface>
  )
}

export default GlassCard
