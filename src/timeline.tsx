import type { ReactNode } from 'react'

export type TimelineTone = 'default' | 'accent' | 'success' | 'warning' | 'danger'

export type TimelineItem = {
  id?: string
  title: ReactNode
  description?: ReactNode
  timestamp?: ReactNode
  tone?: TimelineTone
  icon?: ReactNode
  trailing?: ReactNode
}

export type TimelineProps = {
  items: readonly TimelineItem[]
  label?: string
  compact?: boolean
  className?: string
}

export function Timeline({ items, label = 'Timeline', compact = false, className = '' }: TimelineProps) {
  return (
    <ol
      className={`tblu-timeline ${className}`.trim()}
      data-compact={compact ? '' : undefined}
      aria-label={label}
    >
      {items.map((item, index) => (
        <li key={item.id ?? index} className="tblu-timeline__item" data-tone={item.tone ?? 'default'}>
          <span className="tblu-timeline__rail" aria-hidden="true">
            <span className="tblu-timeline__dot" data-has-icon={item.icon ? 'true' : undefined}>
              {item.icon}
            </span>
          </span>
          <div className="tblu-timeline__body">
            <div className="tblu-timeline__head">
              <span className="tblu-timeline__title">{item.title}</span>
              {item.timestamp && <time className="tblu-timeline__time">{item.timestamp}</time>}
            </div>
            {item.description && <p className="tblu-timeline__description">{item.description}</p>}
          </div>
          {item.trailing && <div className="tblu-timeline__trailing">{item.trailing}</div>}
        </li>
      ))}
    </ol>
  )
}
