'use client'

// GlassButton — a button made of liquid glass. It swells under the pointer and grows when pressed.
// A pointer that holds it and drags away pulls it after itself, stretched like gel (`pull={false}`
// keeps it in its place).
//
//   <GlassButton icon={<ArrowRight />}>Get started</GlassButton>                     // clear glass
//   <GlassButton material="tinted" className="bg-blue-500 text-white">Save</GlassButton>
//   <GlassButton asChild><Link href="/docs">Read the docs</Link></GlassButton>       // any element
//
// Clear glass bends the page behind it. Tinted glass takes its colour from the button's
// own CSS background, so you colour it with a normal class. With `asChild` the glass goes
// on your own element (a router link, an <a>) instead of a <button>.
//
// A label or an icon that changes (Save → Saved) comes in out of a blur, letter by letter for
// plain text: that is GlassSwap of glass-layer.tsx, the same change Action Button makes.
//
// The button itself is UI SDK's: return a Promise from `onClick` and it stays pending
// (no second press, announced to screen readers) until it settles. Needs @ui-sdk/core
// and @ui-sdk/react. COPY VERBATIM. MIT.

import { Button } from '@ui-sdk/react/button'
import { Children, cloneElement, type ComponentProps, type ReactElement, type ReactNode } from 'react'

import type { GlassTempo } from './engine'
import { GlassLayer, GlassSwap, type GlassMaterial, type GlassOptics } from './glass-layer'
import { Spinner } from '../progress'

export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'xl'

export type GlassButtonProps = {
  children?: ReactNode
  /** Glass look. Default `clear`. */
  material?: GlassMaterial
  size?: GlassButtonSize
  /** An icon element (e.g. a Lucide icon). */
  icon?: ReactNode
  iconPosition?: 'start' | 'end'
  /** Display an inline loading spinner, mark the control `aria-busy`, and prevent duplicate clicks. */
  loading?: boolean
  /** Optional replacement text shown while `loading` is `true`. */
  loadingLabel?: ReactNode
  /** Clear glass: how much tint covers the backdrop (0–1). */
  tint?: number
  /** Backdrop blur in CSS pixels for clear glass. */
  blur?: number
  /** Optical settings for the same glass surface used by other controls. */
  optics?: GlassOptics
  /** Changing this value gives the button a short spring pulse. */
  pulse?: unknown
  /** Hold and drag: the button follows the pointer a little way, stretches along the pull and swings back when let go. Default `true`. */
  pull?: boolean
  /** Render the glass on the single child element (e.g. a router `<Link>`) instead of a `<button>`. */
  asChild?: boolean
  /** `quick`: a label or an icon that changes comes in over 250 ms instead of about 400 (Emil Kowalski's timings). Default: the page's tempo (`setGlassTempo`), else `default`. */
  tempo?: GlassTempo
  className?: string
} & Omit<ComponentProps<typeof Button>, 'children' | 'className' | 'render'>

const sizes: Record<GlassButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-4 text-[13px] [&_svg]:size-3.5',
  md: 'h-10 gap-2 px-5 text-sm [&_svg]:size-4',
  lg: 'h-12 gap-2 px-6 text-[15px] [&_svg]:size-[18px]',
  xl: 'h-16 gap-2.5 px-8 text-lg [&_svg]:size-5',
}

// The look before the glass draws (first paint, and the permanent look without WebGL2).
const fallback: Record<GlassMaterial, string> = {
  // Text follows the glass's own tone once it draws, so it reads on any backdrop.
  clear:
    'border tblu-glass-base text-neutral-900 shadow-sm backdrop-blur-md dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900',
  tinted: '',
}

export function GlassButton({
  children,
  material = 'clear',
  size = 'md',
  icon,
  iconPosition = 'end',
  loading = false,
  loadingLabel,
  tint,
  blur,
  optics,
  pulse,
  pull = true,
  asChild = false,
  tempo,
  className = '',
  type = 'button',
  disabled,
  ...rest
}: GlassButtonProps) {
  // A pill unless you bring your own corners: any `rounded-*` class replaces `rounded-full`
  // (the stylesheet's order, not the class order, would otherwise decide which one wins).
  const own = asChild ? `${(Children.only(children) as ReactElement<{ className?: string }>).props.className ?? ''} ${className}` : className
  const corners = /(^|\s)!?rounded-/.test(own) ? '' : 'rounded-full'
  const classes = `inline-flex shrink-0 cursor-pointer items-center justify-center ${corners} font-semibold whitespace-nowrap select-none outline-none focus-visible:ring-2 focus-visible:ring-(--tblu-accent-base,#3291FF) focus-visible:ring-offset-2 focus-visible:ring-offset-(--tblu-surface-base,#f8f9fc) disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:opacity-40 aria-busy:cursor-progress aria-busy:opacity-80 [&_svg]:shrink-0 ${sizes[size]} ${fallback[material]}`
  const spinnerSize = size === 'sm' ? 'xs' : size === 'xl' ? 'md' : 'sm'
  const leadingIcon = loading ? <Spinner size={spinnerSize} decorative /> : iconPosition === 'start' ? icon : null
  const trailingIcon = !loading && iconPosition === 'end' ? icon : null
  // The glass layer must be the host's first child.
  const content = (label: ReactNode) => (
    <>
      <GlassLayer material={material} tint={tint} blur={blur} optics={optics} pulse={pulse} pull={pull && !loading} />
      {/* A label or an icon that changes comes in out of a blur, as in every glass button (GlassSwap). */}
      {leadingIcon && <GlassSwap>{leadingIcon}</GlassSwap>}
      <GlassSwap>{loading && loadingLabel !== undefined ? loadingLabel : label}</GlassSwap>
      {trailingIcon && <GlassSwap>{trailingIcon}</GlassSwap>}
    </>
  )
  if (asChild) {
    const child = Children.only(children) as ReactElement<{ className?: string; children?: ReactNode }>
    return cloneElement(
      child,
      { ...rest, 'aria-busy': loading || undefined, 'data-glass-host': '', 'data-glass-tempo': tempo, className: `${classes} ${child.props.className ?? ''} ${className}` } as Record<string, unknown>,
      content(child.props.children),
    )
  }
  return (
    <Button data-glass-host="" data-glass-tempo={tempo} type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={`${classes} ${className}`} {...rest}>
      {content(children)}
    </Button>
  )
}

export default GlassButton
