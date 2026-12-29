import type { ReactNode } from 'react'
import { GlassLayer } from './glass/glass-layer'

export type StepStatus = 'pending' | 'active' | 'completed' | 'error'

export type StepItem = {
  id?: string
  label: ReactNode
  description?: ReactNode
  status?: StepStatus
  disabled?: boolean
}

export type StepperProps = {
  steps: readonly StepItem[]
  /** Zero-based active step index. Values >= steps.length mark all steps completed. */
  current?: number
  orientation?: 'horizontal' | 'vertical'
  label?: string
  onStepClick?: (index: number) => void
  className?: string
}

export function resolveStepStatus(index: number, current: number, explicit?: StepStatus): StepStatus {
  if (explicit) return explicit
  if (!Number.isFinite(current)) return index === 0 ? 'active' : 'pending'
  if (index < current) return 'completed'
  if (index === current) return 'active'
  return 'pending'
}

export function Stepper({
  steps,
  current = 0,
  orientation = 'horizontal',
  label = 'Steps',
  onStepClick,
  className = '',
}: StepperProps) {
  const safeCurrent = Number.isFinite(current) ? Math.max(0, Math.floor(current)) : 0
  return (
    <ol
      className={`tblu-steps ${className}`.trim()}
      data-orientation={orientation}
      aria-label={label}
    >
      {steps.map((step, index) => {
        const status = resolveStepStatus(index, safeCurrent, step.status)
        const interactive = Boolean(onStepClick) && !step.disabled && status !== 'pending'
        const marker = (
          <span className="tblu-steps__marker tblu-glass-base" data-glass-host="" data-status={status}>
            <GlassLayer swell={false} />
            {status === 'completed' ? (
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path data-glass-draw="" d="m5 12 4 4L19 6" />
              </svg>
            ) : status === 'error' ? (
              <span aria-hidden="true">!</span>
            ) : (
              <span>{index + 1}</span>
            )}
          </span>
        )
        const body = (
          <span className="tblu-steps__body">
            <span className="tblu-steps__label">{step.label}</span>
            {step.description && <span className="tblu-steps__description">{step.description}</span>}
          </span>
        )
        return (
          <li
            key={step.id ?? index}
            className="tblu-steps__item"
            data-status={status}
            aria-current={status === 'active' ? 'step' : undefined}
          >
            {interactive ? (
              <button
                type="button"
                className="tblu-steps__trigger"
                onClick={() => onStepClick?.(index)}
              >
                {marker}
                {body}
              </button>
            ) : (
              <div className="tblu-steps__content">
                {marker}
                {body}
              </div>
            )}
            {index < steps.length - 1 && (
              <span
                className="tblu-steps__connector"
                data-filled={status === 'completed' ? 'true' : undefined}
                aria-hidden="true"
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
