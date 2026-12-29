import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export type TagTone = 'default' | 'accent' | 'success' | 'warning' | 'danger'

export type TagProps = {
  tone?: TagTone
  size?: 'sm' | 'md'
  dot?: boolean
  icon?: ReactNode
  onRemove?: () => void
  removeLabel?: string
  className?: string
  children: ReactNode
}

export function Tag({
  tone = 'default',
  size = 'md',
  dot = false,
  icon,
  onRemove,
  removeLabel = 'Remove',
  className = '',
  children,
}: TagProps) {
  return (
    <span
      className={`tblu-chip ${className}`.trim()}
      data-tone={tone}
      data-size={size}
    >
      {dot && <span className="tblu-chip__dot" aria-hidden="true" />}
      {icon && <span className="tblu-chip__icon" aria-hidden="true">{icon}</span>}
      <span className="tblu-chip__label">{children}</span>
      {onRemove && (
        <button
          type="button"
          className="tblu-chip__remove"
          aria-label={removeLabel}
          onClick={onRemove}
        >
          <X size={12} aria-hidden="true" />
        </button>
      )}
    </span>
  )
}
