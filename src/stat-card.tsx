import type { ReactNode } from 'react'
import { GlassCard, type GlassCardProps } from './glass/glass-card'

export type StatTrend = 'up' | 'down' | 'neutral'

export type StatCardProps = Omit<GlassCardProps, 'children'> & {
  label: ReactNode
  value: ReactNode
  delta?: ReactNode
  trend?: StatTrend
  caption?: ReactNode
  icon?: ReactNode
  children?: ReactNode
}

export function StatCard({
  label,
  value,
  delta,
  trend = 'neutral',
  caption,
  icon,
  children,
  className = '',
  ...rest
}: StatCardProps) {
  return (
    <GlassCard className={`tblu-stat-card ${className}`.trim()} {...rest}>
      <div className="tblu-stat-card__header">
        <span className="tblu-stat-card__label">{label}</span>
        {icon && <span className="tblu-stat-card__icon" aria-hidden="true">{icon}</span>}
      </div>
      <div className="tblu-stat-card__value-row">
        <strong className="tblu-stat-card__value">{value}</strong>
        {delta !== undefined && delta !== null && (
          <span className="tblu-stat-card__delta" data-trend={trend}>
            {delta}
          </span>
        )}
      </div>
      {caption && <p className="tblu-stat-card__caption">{caption}</p>}
      {children}
    </GlassCard>
  )
}
