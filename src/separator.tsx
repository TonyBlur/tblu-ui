import type { HTMLAttributes, ReactNode } from 'react'

export type SeparatorProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
  label?: ReactNode
}

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  label,
  className = '',
  ...rest
}: SeparatorProps) {
  if (orientation === 'horizontal' && label) {
    return (
      <div
        role={decorative ? 'none' : 'separator'}
        aria-orientation={decorative ? undefined : 'horizontal'}
        data-orientation="horizontal"
        data-labeled=""
        className={`tblu-separator ${className}`.trim()}
        {...rest}
      >
        <span className="tblu-separator__label">{label}</span>
      </div>
    )
  }
  return (
    <div
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : orientation}
      data-orientation={orientation}
      className={`tblu-separator ${className}`.trim()}
      {...rest}
    />
  )
}
