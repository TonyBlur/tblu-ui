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

import { liquidBlur, liquidOptics, liquidTint } from './liquid-material'
import { GlassSurfaceContext, GlassLayer, type GlassMaterial, type GlassOptics } from './glass-layer'

export type GlassCardProps = {
  as?: 'section' | 'div' | 'header'
  children?: ReactNode
  /** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the card's own background colour. */
  material?: GlassMaterial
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
const SHADOW = '0 16.5px 36px rgba(0, 0, 0, 0.08), 0 26.4px 55.9px rgba(0, 0, 0, 0.08)'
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
  const { as: Surface = 'div', children, material = 'clear', tint = profile.tint, blur = profile.blur ?? BLUR, live = false, refraction = true, optics, className = '', style, ...rest } = {...profile,...props}
  // Rounded unless you bring your own corners: any `rounded-*` class replaces the default
  // (the stylesheet's order, not the class order, would otherwise decide which one wins).
  const corners = /(^|\s)!?rounded-/.test(className) ? '' : 'rounded-[28px]'
  const look = {
    '--glass-card-tint': `${Math.min(1, Math.max(0, tint ?? TINT)) * 100}%`,
    '--glass-card-tint-dark': `${Math.min(1, Math.max(0, tint ?? DARK.tint)) * 100}%`,
    '--glass-card-blur': `${Math.max(0, blur)}px`,
  } as CSSProperties
  // Yours over the card's own. Dark glass has its own tint, line and outline; a `tint`, a line or
  // outline colour, or a line or outline opacity of yours applies to it too.
  const glass = useMemo<GlassOptics>(
    () => ({
      ...CARD_OPTICS,
      ...profile.optics,
      ...optics,
      dark: {
        tintColor: DARK.tintColor,
        tint: tint ?? DARK.tint,
        borderColor: optics?.borderColor ?? DARK.borderColor,
        borderAlpha: optics?.borderAlpha ?? DARK.borderAlpha,
        outlineColor: optics?.outlineColor ?? DARK.outlineColor,
        outlineAlpha: optics?.outlineAlpha ?? DARK.outlineAlpha,
        ...optics?.dark,
      },
    }),
    [profile.optics, optics, tint],
  )
  return (
    <Surface data-glass-host="" className={`${corners} ${fallback[material]} ${className}`} style={{ ...look, ...profile.style, ...style }} {...rest}>
      {/* The glass layer must be the host's first child. */}
      <GlassLayer disabled={!refraction} material={material} tint={tint ?? TINT} blur={blur} live={live} swell={false} optics={glass} />
      {/* The drop shadow, under the glass: an outer box-shadow never paints inside its own box. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ zIndex: -2, boxShadow: SHADOW }} />
      {children}
    </Surface>
  )
}

export default GlassCard
