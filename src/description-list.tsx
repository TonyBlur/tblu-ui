import type { ReactNode } from 'react'

export type DescriptionItem = {
  id?: string
  term: ReactNode
  detail: ReactNode
  span?: boolean
}

export type DescriptionListProps = {
  items: readonly DescriptionItem[]
  columns?: 1 | 2 | 3
  layout?: 'stacked' | 'inline'
  bordered?: boolean
  className?: string
}

export function DescriptionList({
  items,
  columns = 2,
  layout = 'stacked',
  bordered = false,
  className = '',
}: DescriptionListProps) {
  return (
    <dl
      className={`tblu-dl ${className}`.trim()}
      data-columns={columns}
      data-layout={layout}
      data-bordered={bordered ? '' : undefined}
    >
      {items.map((item, index) => (
        <div key={item.id ?? index} className="tblu-dl__item" data-span={item.span ? '' : undefined}>
          <dt className="tblu-dl__term">{item.term}</dt>
          <dd className="tblu-dl__detail">{item.detail}</dd>
        </div>
      ))}
    </dl>
  )
}
