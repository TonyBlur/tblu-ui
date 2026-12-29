import { ChevronLeft, ChevronRight } from 'lucide-react'
import { GlassButton } from './glass/glass-button'
import { GlassSelect } from './glass/glass-select'

export type PaginationToken = number | 'ellipsis'

/** Compute compact numbered page tokens with ellipsis around the active page. */
export function paginationWindow(page: number, totalPages: number, siblingCount = 1): PaginationToken[] {
  const total = Number.isFinite(totalPages) ? Math.max(1, Math.floor(totalPages)) : 1
  const safePage = Number.isFinite(page) ? Math.floor(page) : 1
  const current = Math.max(1, Math.min(total, safePage))
  const siblings = Number.isFinite(siblingCount) ? Math.max(0, Math.floor(siblingCount)) : 1
  if (total <= 5 + siblings * 2) return Array.from({ length: total }, (_, i) => i + 1)

  const left = Math.max(2, current - siblings)
  const right = Math.min(total - 1, current + siblings)
  const tokens: PaginationToken[] = [1]
  if (left > 2) tokens.push('ellipsis')
  for (let p = left; p <= right; p++) tokens.push(p)
  if (right < total - 1) tokens.push('ellipsis')
  tokens.push(total)
  return tokens
}

export type PaginationLabels = {
  navigation?: string
  previous?: string
  next?: string
  pageSize?: string
  perPageSuffix?: string
  page?: (page: number) => string
}

export type PaginationProps = {
  page: number
  total?: number
  totalPages?: number
  pageSize?: number
  pageSizeOptions?: readonly number[]
  siblingCount?: number
  compact?: boolean
  size?: 'sm' | 'md'
  labels?: PaginationLabels
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  className?: string
}

export function Pagination({
  page,
  total,
  totalPages,
  pageSize = 10,
  pageSizeOptions,
  siblingCount = 1,
  compact = false,
  size = 'sm',
  labels,
  onPageChange,
  onPageSizeChange,
  className = '',
}: PaginationProps) {
  const safePageSize = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 10
  const pages = totalPages !== undefined && Number.isFinite(totalPages)
    ? Math.max(1, Math.floor(totalPages))
    : Math.max(1, Math.ceil(Math.max(0, Number.isFinite(total) ? (total as number) : 0) / safePageSize))
  const safePage = Number.isFinite(page) ? Math.floor(page) : 1
  const current = Math.max(1, Math.min(pages, safePage))
  const tokens = compact ? [] : paginationWindow(current, pages, siblingCount)

  return (
    <nav
      className={`tblu-pagination ${className}`.trim()}
      aria-label={labels?.navigation ?? 'Pagination'}
    >
      <div className="tblu-pagination__controls">
        <GlassButton
          type="button"
          size={size}
          className="tblu-pagination__nav"
          disabled={current <= 1}
          aria-label={labels?.previous ?? 'Previous page'}
          onClick={() => onPageChange(Math.max(1, current - 1))}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </GlassButton>
        {compact ? (
          <output className="tblu-pagination__summary" aria-live="polite">
            {current} / {pages}
          </output>
        ) : (
          tokens.map((token, index) =>
            token === 'ellipsis' ? (
              <span key={`ellipsis-${index}`} className="tblu-pagination__ellipsis" aria-hidden="true">…</span>
            ) : (
              <GlassButton
                key={token}
                type="button"
                size={size}
                className="tblu-pagination__page"
                aria-label={labels?.page ? labels.page(token) : `Page ${token}`}
                aria-current={token === current ? 'page' : undefined}
                data-active={token === current ? 'true' : undefined}
                onClick={() => { if (token !== current) onPageChange(token) }}
              >
                {token}
              </GlassButton>
            ),
          )
        )}
        <GlassButton
          type="button"
          size={size}
          className="tblu-pagination__nav"
          disabled={current >= pages}
          aria-label={labels?.next ?? 'Next page'}
          onClick={() => onPageChange(Math.min(pages, current + 1))}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </GlassButton>
      </div>
      {pageSizeOptions && pageSizeOptions.length > 0 && onPageSizeChange && (
        <div className="tblu-pagination__size">
          <GlassSelect
            hideLabel
            label={labels?.pageSize ?? 'Items per page'}
            value={String(pageSize)}
            onValueChange={(next) => {
              const parsed = Number(next)
              if (Number.isInteger(parsed) && parsed > 0) onPageSizeChange(parsed)
            }}
            options={pageSizeOptions.map((n) => ({
              value: String(n),
              label: `${n}${labels?.perPageSuffix ?? ' / page'}`,
            }))}
          />
        </div>
      )}
    </nav>
  )
}
