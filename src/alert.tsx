import type { ComponentPropsWithRef, ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from 'lucide-react'
import { GlassButton } from './glass/glass-button'

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'

export type AlertProps = {
  tone?: AlertTone
  title?: ReactNode
  children?: ReactNode
  /** Custom leading icon (defaults to a semantic tone icon). Pass `null` to hide. */
  icon?: ReactNode | null
  /** Optional trailing action control (e.g. Undo / Retry button). */
  action?: ReactNode
  /** Render a dismiss button when provided. */
  onDismiss?: () => void
  dismissLabel?: string
  className?: string
} & Omit<ComponentPropsWithRef<'div'>, 'title'>

const defaultIcons: Record<AlertTone, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: OctagonAlert,
}

/** Inline status callout or banner supporting semantic tones, actions, and dismissal. */
export function Alert({
  tone = 'info',
  title,
  children,
  icon,
  action,
  onDismiss,
  dismissLabel = 'Dismiss',
  className = '',
  role,
  ...rest
}: AlertProps) {
  const Icon = defaultIcons[tone]
  const resolvedRole = role ?? (tone === 'danger' || tone === 'warning' ? 'alert' : 'status')
  return (
    <div className={`tblu-alert ${className}`} data-tone={tone} role={resolvedRole} {...rest}>
      {icon !== null && (
        <span className="tblu-alert__icon" aria-hidden="true">
          {icon ?? <Icon size={17} />}
        </span>
      )}
      <div className="tblu-alert__body">
        {title && <strong className="tblu-alert__title">{title}</strong>}
        {children && <div className="tblu-alert__content">{children}</div>}
      </div>
      {(action || onDismiss) && (
        <div className="tblu-alert__actions">
          {action}
          {onDismiss && (
            <GlassButton size="sm" className="tblu-alert__dismiss" aria-label={dismissLabel} onClick={onDismiss}>
              <X size={14} aria-hidden="true" />
            </GlassButton>
          )}
        </div>
      )}
    </div>
  )
}
