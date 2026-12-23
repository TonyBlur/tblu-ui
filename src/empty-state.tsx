import type { ComponentPropsWithoutRef, ReactNode } from 'react'

export type EmptyStateProps = {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  compact?: boolean
  className?: string
} & Omit<ComponentPropsWithoutRef<'div'>, 'title'>

/** Calm placeholder surface for empty collections, search misses, and recovery states. */
export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className = '',
  role = 'status',
  ...rest
}: EmptyStateProps) {
  return (
    <div className={`tblu-empty-state ${className}`} data-compact={compact || undefined} role={role} {...rest}>
      {icon && <span className="tblu-empty-state__icon" aria-hidden="true">{icon}</span>}
      <div className="tblu-empty-state__copy">
        <strong className="tblu-empty-state__title">{title}</strong>
        {description && <p className="tblu-empty-state__description">{description}</p>}
      </div>
      {action && <div className="tblu-empty-state__action">{action}</div>}
    </div>
  )
}
