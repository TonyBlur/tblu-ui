import { useEffect, useState, type KeyboardEvent } from 'react'
import { Minus, Plus } from 'lucide-react'
import { GlassButton } from './glass/glass-button'
import { GlassInput } from './glass/glass-input'

function stepQuantity(
  value: number | string,
  direction: number,
  { min = 0, max = Infinity, step = 1 }: { min?: number; max?: number; step?: number } = {},
): number {
  const safeStep = Number(step) > 0 ? Number(step) : 1
  const numeric = Number(value)
  const start = Number.isFinite(numeric) ? numeric : min
  const next = min + Math.round((start - min) / safeStep + direction) * safeStep
  return Math.round(Math.min(max, Math.max(min, next)) * 1e9) / 1e9
}

export type NumberStepperProps = {
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  id?: string
  name?: string
  label?: string
  decreaseLabel?: string
  increaseLabel?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function NumberStepper({
  value,
  defaultValue = 0,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  id,
  name,
  label = 'Quantity',
  decreaseLabel = 'Decrease',
  increaseLabel = 'Increase',
  size = 'md',
  className = '',
}: NumberStepperProps) {
  const controlled = value !== undefined
  const safeMin = Number.isFinite(min) ? min : 0
  const safeMax = Number.isFinite(max) ? Math.max(safeMin, max) : Infinity
  const [internal, setInternal] = useState(() => stepQuantity(defaultValue, 0, { min: safeMin, max: safeMax, step }))
  const numeric = controlled
    ? (Number.isFinite(value) ? value : safeMin)
    : Math.min(safeMax, Math.max(safeMin, internal))
  const [draft, setDraft] = useState(() => String(numeric))

  useEffect(() => {
    setDraft(String(numeric))
  }, [numeric])

  const commit = (raw: number | string, direction = 0) => {
    const next = stepQuantity(raw, direction, { min: safeMin, max: safeMax, step })
    setDraft(String(next))
    if (!controlled) setInternal(next)
    if (next !== numeric) onChange?.(next)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return
    if (event.key === 'ArrowUp') { event.preventDefault(); commit(draft, 1) }
    else if (event.key === 'ArrowDown') { event.preventDefault(); commit(draft, -1) }
    else if (event.key === 'Home') { event.preventDefault(); commit(min, 0) }
    else if (event.key === 'End') { event.preventDefault(); commit(max, 0) }
    else if (event.key === 'Enter') { commit(draft, 0) }
  }

  const parsed = Number(draft)
  const atMin = disabled || (Number.isFinite(parsed) && parsed <= min)
  const atMax = disabled || (Number.isFinite(parsed) && parsed >= max)

  return (
    <div className={`tblu-stepper ${className}`.trim()} data-size={size} data-disabled={disabled ? '' : undefined}>
      <GlassButton
        type="button"
        size={size}
        className="tblu-stepper__btn"
        disabled={atMin}
        aria-label={decreaseLabel}
        onClick={() => commit(draft, -1)}
      >
        <Minus size={16} aria-hidden="true" />
      </GlassButton>
      <GlassInput
        id={id}
        name={name}
        className="w-full"
        size={size}
        type="number"
        clearable={false}
        disabled={disabled}
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={draft}
        onValueChange={(next) => {
          setDraft(next)
          const parsedNext = Number(next)
          if (next.trim() !== '' && Number.isFinite(parsedNext) && parsedNext >= min && parsedNext <= max) {
            if (!controlled) setInternal(parsedNext)
            onChange?.(parsedNext)
          }
        }}
        onBlur={() => commit(draft, 0)}
        onKeyDown={handleKeyDown}
      />
      <GlassButton
        type="button"
        size={size}
        className="tblu-stepper__btn"
        disabled={atMax}
        aria-label={increaseLabel}
        onClick={() => commit(draft, 1)}
      >
        <Plus size={16} aria-hidden="true" />
      </GlassButton>
    </div>
  )
}
