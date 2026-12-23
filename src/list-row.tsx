import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { GlassCard, type GlassCardProps } from './glass/glass-card'

export type SectionTitleProps = {
  children: ReactNode
  as?: 'h2' | 'h3' | 'h4' | 'p'
  trailing?: ReactNode
  className?: string
}

/** Quiet grouped section caption placed above a ListGroup or settings card. */
export function SectionTitle({ children, as: Tag = 'h3', trailing, className = '' }: SectionTitleProps) {
  return (
    <div className={`tblu-section-title ${className}`}>
      <Tag className="tblu-section-title__label">{children}</Tag>
      {trailing && <div className="tblu-section-title__trailing">{trailing}</div>}
    </div>
  )
}

export type ListGroupProps = GlassCardProps & {
  /** Accessible label when rendered as a standalone group. */
  label?: string
}

/** Grouped glass surface that arranges ListRow children with inset hairline dividers. */
export function ListGroup({ children, label, className = '', ...rest }: ListGroupProps) {
  return (
    <GlassCard
      role={label ? 'group' : undefined}
      aria-label={label}
      className={`tblu-list-group ${className}`}
      {...rest}
    >
      {children}
    </GlassCard>
  )
}

export type ListRowProps = {
  /** Primary row title. */
  title: ReactNode
  /** Secondary muted description shown beneath the title. */
  description?: ReactNode
  /** Optional leading icon, badge, or avatar. */
  leading?: ReactNode
  /** Optional trailing control, value text, or action. */
  trailing?: ReactNode
  /** Show a disclosure chevron at the end (auto-enabled for `href` links unless `false`). */
  chevron?: boolean
  /** Stack trailing control below the text on narrow viewports (useful for wide segmented tabs). */
  stackOnNarrow?: boolean
  disabled?: boolean
  href?: string
  onClick?: () => void
  className?: string
} & Omit<ComponentPropsWithoutRef<'div'>, 'title' | 'onClick'>

/** Intrinsic 3-slot preference/list row inspired by system settings ergonomics. */
export function ListRow({
  title,
  description,
  leading,
  trailing,
  chevron,
  stackOnNarrow = false,
  disabled = false,
  href,
  onClick,
  className = '',
  ...rest
}: ListRowProps) {
  const showChevron = chevron ?? Boolean(href)
  const content = (
    <>
      {leading && <span className="tblu-list-row__leading" aria-hidden="true">{leading}</span>}
      <span className="tblu-list-row__body">
        <span className="tblu-list-row__title">{title}</span>
        {description && <span className="tblu-list-row__description">{description}</span>}
      </span>
      {(trailing || showChevron) && (
        <span className="tblu-list-row__trailing">
          {trailing}
          {showChevron && <ChevronRight className="tblu-list-row__chevron" size={16} aria-hidden="true" />}
        </span>
      )}
    </>
  )
  const classes = `tblu-list-row ${className}`
  const attrs = {
    'data-stack-narrow': stackOnNarrow || undefined,
    'data-disabled': disabled || undefined,
  }
  if (href && !disabled) {
    return (
      <a href={href} className={classes} data-interactive="" {...attrs}>
        {content}
      </a>
    )
  }
  if (onClick) {
    return (
      <button type="button" className={classes} data-interactive="" disabled={disabled} onClick={onClick} {...attrs}>
        {content}
      </button>
    )
  }
  return (
    <div className={classes} {...attrs} {...rest}>
      {content}
    </div>
  )
}
