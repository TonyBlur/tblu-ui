import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { GripHorizontal, GripVertical } from 'lucide-react'

export type SplitPaneProps = {
  first: ReactNode
  second: ReactNode
  size?: number
  defaultSize?: number
  min?: number
  max?: number
  step?: number
  orientation?: 'horizontal' | 'vertical'
  label?: string
  onSizeChange?: (size: number) => void
  className?: string
}

export function clampSplit(value: number, min = 20, max = 80): number {
  const safeMin = Number.isFinite(min) ? Math.max(5, Math.min(90, min)) : 20
  const safeMax = Number.isFinite(max) ? Math.max(safeMin, Math.min(95, max)) : 80
  const safeVal = Number.isFinite(value) ? value : (safeMin + safeMax) / 2
  return Math.round(Math.min(safeMax, Math.max(safeMin, safeVal)))
}

export function SplitPane({
  first,
  second,
  size,
  defaultSize = 42,
  min = 20,
  max = 80,
  step = 2,
  orientation = 'horizontal',
  label = 'Resize panels',
  onSizeChange,
  className = '',
}: SplitPaneProps) {
  const controlled = size !== undefined
  const [internal, setInternal] = useState(() => clampSplit(defaultSize, min, max))
  const current = clampSplit(controlled ? size : internal, min, max)
  const safeStep = Number.isFinite(step) && step > 0 ? step : 2
  const horizontal = orientation === 'horizontal'

  const update = (nextRaw: number) => {
    const next = clampSplit(nextRaw, min, max)
    if (!controlled) setInternal(next)
    if (next !== current) onSizeChange?.(next)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const dec = horizontal ? 'ArrowLeft' : 'ArrowUp'
    const inc = horizontal ? 'ArrowRight' : 'ArrowDown'
    if (event.key === dec) { event.preventDefault(); update(current - safeStep) }
    else if (event.key === inc) { event.preventDefault(); update(current + safeStep) }
    else if (event.key === 'Home') { event.preventDefault(); update(min) }
    else if (event.key === 'End') { event.preventDefault(); update(max) }
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const parent = event.currentTarget.parentElement
    if (!parent) return
    const rect = parent.getBoundingClientRect()
    const span = horizontal ? rect.width - 20 : rect.height - 20
    if (span <= 0) return
    const offset = horizontal ? event.clientX - rect.left - 10 : event.clientY - rect.top - 10
    update((offset / span) * 100)
  }

  const template = `${current}fr 20px ${100 - current}fr`
  return (
    <div
      className={`tblu-split ${className}`.trim()}
      data-orientation={orientation}
      style={horizontal ? { gridTemplateColumns: template } : { gridTemplateRows: template }}
    >
      <div className="tblu-split__pane">{first}</div>
      <div
        className="tblu-split__handle"
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation={horizontal ? 'vertical' : 'horizontal'}
        aria-valuemin={clampSplit(min, min, max)}
        aria-valuemax={clampSplit(max, min, max)}
        aria-valuenow={current}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onDoubleClick={() => update(defaultSize)}
      >
        {horizontal ? <GripVertical size={15} aria-hidden="true" /> : <GripHorizontal size={15} aria-hidden="true" />}
      </div>
      <div className="tblu-split__pane">{second}</div>
    </div>
  )
}
