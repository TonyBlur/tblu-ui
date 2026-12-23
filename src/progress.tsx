import type { CSSProperties, ReactNode } from 'react'

export type ProgressSize = 'sm' | 'md' | 'lg'
export type CircularProgressSize = 'sm' | 'md' | 'lg' | number
export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | number
export type SkeletonVariant = 'line' | 'block' | 'circle'

const circularSizes = { sm: 22, md: 38, lg: 56 } as const
const spinnerSizes = { xs: 14, sm: 16, md: 22, lg: 32 } as const

/** Clamp a determinate progress value into [0, 1], or return null for indeterminate progress. */
export function progressRatio(value: number | undefined, max = 100): number | null {
  if (value === undefined || !Number.isFinite(value)) return null
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  return Math.max(0, Math.min(1, value / limit))
}

/** Resolve pixel size, stroke width, radius and circumference for CircularProgress. */
export function circularGeometry(size: CircularProgressSize = 'md', strokeWidth?: number) {
  const px = Math.max(12, typeof size === 'number' && Number.isFinite(size) ? size : circularSizes[size as keyof typeof circularSizes] ?? circularSizes.md)
  const stroke = strokeWidth !== undefined && Number.isFinite(strokeWidth) && strokeWidth > 0
    ? Math.min(strokeWidth, px / 2 - 1)
    : Math.max(2, Math.round(px * 0.095 * 2) / 2)
  const center = px / 2
  const radius = Math.max(1, (px - stroke) / 2)
  const circumference = 2 * Math.PI * radius
  return { size: px, strokeWidth: stroke, center, radius, circumference }
}

export type ProgressProps = {
  /** Current value. Omit for an indeterminate loading bar. */
  value?: number
  /** Upper bound (default 100). */
  max?: number
  /** Accessible name describing what is progressing. */
  label: string
  size?: ProgressSize
  /** Display the label and formatted percentage beside the bar. */
  showValue?: boolean
  formatValue?: (percent: number, value: number, max: number) => ReactNode
  className?: string
}

/** Linear progress bar supporting determinate values and smooth indeterminate sweeps. */
export function Progress({ value, max = 100, label, size = 'md', showValue = false, formatValue, className = '' }: ProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const ratio = progressRatio(value, limit)
  const indeterminate = ratio === null
  const clamped = indeterminate ? undefined : Math.max(0, Math.min(limit, value!))
  const percent = indeterminate ? undefined : Math.round(ratio * 100)
  return (
    <div className={`tblu-progress-field ${className}`}>
      {showValue && (
        <div className="tblu-progress-field__header">
          <span>{label}</span>
          {!indeterminate && (
            <output>{formatValue ? formatValue(percent!, clamped!, limit) : `${percent}%`}</output>
          )}
        </div>
      )}
      <div
        className="tblu-progress"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={clamped}
        aria-valuetext={indeterminate ? undefined : `${percent}%`}
        data-size={size}
        data-indeterminate={indeterminate || undefined}
      >
        <span
          className="tblu-progress__bar"
          style={indeterminate ? undefined : ({ '--tblu-progress-ratio': ratio } as CSSProperties)}
        />
      </div>
    </div>
  )
}

export type CircularProgressProps = {
  /** Current value. Omit for an indeterminate circular ring. */
  value?: number
  /** Upper bound (default 100). */
  max?: number
  /** Accessible name describing what is progressing. */
  label: string
  /** Named size (`sm` 22px, `md` 38px, `lg` 56px) or explicit pixel diameter. */
  size?: CircularProgressSize
  /** Optional custom ring thickness in px. */
  strokeWidth?: number
  /** Render the determinate percentage centered inside the ring. */
  showValue?: boolean
  formatValue?: (percent: number, value: number, max: number) => ReactNode
  /** Custom centered content inside the ring (overrides `showValue`). */
  children?: ReactNode
  className?: string
}

/** Circular progress ring supporting determinate gauges and indeterminate orbital sweeps. */
export function CircularProgress({
  value,
  max = 100,
  label,
  size = 'md',
  strokeWidth,
  showValue = false,
  formatValue,
  children,
  className = '',
}: CircularProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const ratio = progressRatio(value, limit)
  const indeterminate = ratio === null
  const clamped = indeterminate ? undefined : Math.max(0, Math.min(limit, value!))
  const percent = indeterminate ? undefined : Math.round(ratio * 100)
  const geo = circularGeometry(size, strokeWidth)
  const offset = indeterminate ? 72 : (1 - ratio) * 100
  const centerContent = children ?? (showValue && !indeterminate
    ? (formatValue ? formatValue(percent!, clamped!, limit) : `${percent}%`)
    : null)
  return (
    <span
      className={`tblu-circular-progress ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={clamped}
      aria-valuetext={indeterminate ? undefined : `${percent}%`}
      data-indeterminate={indeterminate || undefined}
      style={{
        '--tblu-ring-size': `${geo.size}px`,
        '--tblu-ring-circumference': geo.circumference.toFixed(2),
      } as CSSProperties}
    >
      <svg viewBox={`0 0 ${geo.size} ${geo.size}`} width={geo.size} height={geo.size} aria-hidden="true">
        <circle
          className="tblu-circular-progress__track"
          cx={geo.center}
          cy={geo.center}
          r={geo.radius}
          strokeWidth={Math.max(1.5, geo.strokeWidth - 0.5)}
        />
        <circle
          className="tblu-circular-progress__indicator"
          data-empty={ratio === 0 || undefined}
          pathLength={100}
          cx={geo.center}
          cy={geo.center}
          r={geo.radius}
          strokeWidth={geo.strokeWidth}
          strokeDasharray={100}
          strokeDashoffset={offset.toFixed(2)}
        />
      </svg>
      {centerContent !== null && (
        <span className="tblu-circular-progress__value" aria-hidden="true">{centerContent}</span>
      )}
    </span>
  )
}

export type SpinnerProps = {
  /** Named size (`xs` 14px, `sm` 16px, `md` 22px, `lg` 32px) or explicit pixel diameter. */
  size?: SpinnerSize
  /** Accessible status label when rendered standalone. Default `'Loading'`. */
  label?: string
  /** Set `true` when paired with an enclosing `aria-busy` button or live region. */
  decorative?: boolean
  className?: string
}

/** Lightweight inline loading spinner aligned with the system stroke and motion tokens. */
export function Spinner({ size = 'md', label = 'Loading', decorative = false, className = '' }: SpinnerProps) {
  const px = Math.max(12, typeof size === 'number' && Number.isFinite(size) ? size : spinnerSizes[size as keyof typeof spinnerSizes] ?? spinnerSizes.md)
  const stroke = Math.max(1.75, Math.round(px * 0.11 * 4) / 4)
  const center = px / 2
  const radius = Math.max(1, (px - stroke) / 2)
  return (
    <span
      className={`tblu-spinner ${className}`}
      role={decorative ? undefined : 'status'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      style={{ '--tblu-spinner-size': `${px}px` } as CSSProperties}
    >
      <svg viewBox={`0 0 ${px} ${px}`} width={px} height={px} aria-hidden="true">
        <circle className="tblu-spinner__track" cx={center} cy={center} r={radius} strokeWidth={Math.max(1.25, stroke - 0.35)} />
        <circle
          className="tblu-spinner__arc"
          pathLength={100}
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={stroke}
          strokeDasharray="28 72"
          strokeDashoffset="0"
        />
      </svg>
    </span>
  )
}

export type SkeletonProps = {
  /** Shape of the placeholder (`line`, `block`, or `circle`). */
  variant?: SkeletonVariant
  /** Number of stacked text lines when `variant="line"`. Default 1. */
  lines?: number
  width?: number | string
  height?: number | string
  /** Enable the subtle shimmer sweep (auto-disabled under reduced motion). Default `true`. */
  animated?: boolean
  className?: string
}

/** Composable shimmer placeholder for pending content regions. */
export function Skeleton({ variant = 'line', lines = 1, width, height, animated = true, className = '' }: SkeletonProps) {
  const count = variant === 'line' ? Math.max(1, Math.trunc(lines)) : 1
  const style: CSSProperties = {}
  if (width !== undefined) style.width = typeof width === 'number' ? `${width}px` : width
  if (height !== undefined) style.height = typeof height === 'number' ? `${height}px` : height
  if (count > 1) {
    return (
      <span className={`tblu-skeleton-stack ${className}`} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <span
            key={index}
            className="tblu-skeleton"
            data-variant="line"
            data-animated={animated || undefined}
            style={index === count - 1 ? { ...style, width: width ?? '68%' } : style}
          />
        ))}
      </span>
    )
  }
  return (
    <span
      className={`tblu-skeleton ${className}`}
      data-variant={variant}
      data-animated={animated || undefined}
      style={style}
      aria-hidden="true"
    />
  )
}
