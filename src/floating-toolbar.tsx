import type { KeyboardEvent, ReactNode } from 'react'
import { GlassCard } from './glass/glass-card'

export type FloatingToolbarPlacement = 'inline' | 'sticky' | 'fixed'

export type FloatingToolbarProps = {
  /** Accessible name for the toolbar region. */
  label: string
  /** Toolbar controls (buttons, segmented toggles, status summary). */
  children: ReactNode
  /** Controls visibility when used as a contextual selection bar. Default `true`. */
  open?: boolean
  /** Positioning strategy: `inline`, `sticky` (default, bottom of container), or `fixed` (bottom of viewport). */
  placement?: FloatingToolbarPlacement
  className?: string
}

/** Floating glass/frosted/solid action bar with directional keyboard navigation. */
export function FloatingToolbar({
  label,
  children,
  open = true,
  placement = 'sticky',
  className = '',
}: FloatingToolbarProps) {
  if (!open) return null
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [role="button"]:not([aria-disabled="true"])'),
    )
    if (!items.length) return
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (index === -1) return
    event.preventDefault()
    const next = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? items.length - 1
        : (index + items.length + (event.key === 'ArrowRight' ? 1 : -1)) % items.length
    items[next]?.focus()
  }
  return (
    <div className={`tblu-floating-toolbar-slot ${className}`} data-placement={placement}>
      <GlassCard
        role="toolbar"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="tblu-floating-toolbar"
      >
        {children}
      </GlassCard>
    </div>
  )
}
