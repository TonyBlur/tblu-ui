import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { GlassLayer } from './glass/glass-layer'

export type OtpInputProps = {
  length?: number
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onComplete?: (value: string) => void
  mode?: 'numeric' | 'alphanumeric'
  disabled?: boolean
  invalid?: boolean
  id?: string
  name?: string
  label?: string
  slotLabel?: (index: number, total: number) => string
  className?: string
}

function sanitize(raw: string, mode: 'numeric' | 'alphanumeric', maxLength: number): string {
  const pattern = mode === 'alphanumeric' ? /[^0-9a-zA-Z]/g : /[^0-9]/g
  return raw.replace(pattern, '').slice(0, maxLength)
}

export function OtpInput({
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  mode = 'numeric',
  disabled = false,
  invalid = false,
  id,
  name,
  label = 'Verification code',
  slotLabel,
  className = '',
}: OtpInputProps) {
  const safeLength = Number.isFinite(length) ? Math.max(2, Math.min(12, Math.floor(length))) : 6
  const controlled = value !== undefined
  const [internal, setInternal] = useState(() => sanitize(defaultValue, mode, safeLength))
  const current = sanitize(controlled ? value : internal, mode, safeLength)
  const inputs = useRef<Array<HTMLInputElement | null>>([])

  const commit = (nextRaw: string) => {
    const next = sanitize(nextRaw, mode, safeLength)
    if (!controlled) setInternal(next)
    if (next !== current) {
      onChange?.(next)
      if (next.length === safeLength) onComplete?.(next)
    }
  }

  const focusSlot = (index: number) => {
    const clamped = Math.max(0, Math.min(safeLength - 1, index))
    inputs.current[clamped]?.focus()
    inputs.current[clamped]?.select()
  }

  const chars = Array.from({ length: safeLength }, (_, i) => current[i] ?? '')

  const handleInput = (index: number, raw: string) => {
    if (disabled) return
    const clean = sanitize(raw, mode, safeLength)
    if (!clean) {
      const next = chars.slice()
      next[index] = ''
      commit(next.join(''))
      return
    }
    if (clean.length > 1) {
      const next = chars.slice()
      for (let offset = 0; offset < clean.length && index + offset < safeLength; offset++) {
        next[index + offset] = clean[offset]
      }
      commit(next.join(''))
      focusSlot(Math.min(safeLength - 1, index + clean.length))
      return
    }
    const next = chars.slice()
    next[index] = clean
    commit(next.join(''))
    if (index < safeLength - 1) focusSlot(index + 1)
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return
    if (event.key === 'Backspace') {
      event.preventDefault()
      const next = chars.slice()
      if (next[index]) {
        next[index] = ''
        commit(next.join(''))
      } else if (index > 0) {
        next[index - 1] = ''
        commit(next.join(''))
        focusSlot(index - 1)
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusSlot(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusSlot(index + 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusSlot(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusSlot(safeLength - 1)
    }
  }

  const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
    if (disabled) return
    const pasted = sanitize(event.clipboardData.getData('text'), mode, safeLength)
    if (!pasted) return
    event.preventDefault()
    const next = chars.slice()
    const start = pasted.length >= safeLength ? 0 : index
    for (let offset = 0; offset < pasted.length && start + offset < safeLength; offset++) {
      next[start + offset] = pasted[offset]
    }
    commit(next.join(''))
    focusSlot(Math.min(safeLength - 1, start + pasted.length))
  }

  return (
    <div
      className={`tblu-otp ${className}`.trim()}
      role="group"
      aria-label={label}
      data-disabled={disabled ? '' : undefined}
      data-invalid={invalid ? 'true' : undefined}
    >
      {name && <input type="hidden" name={name} value={current} />}
      {chars.map((char, index) => (
        <span
          key={index}
          className="tblu-otp__slot tblu-glass-base"
          data-glass-host=""
          data-filled={char ? 'true' : undefined}
          data-invalid={invalid ? 'true' : undefined}
          data-disabled={disabled ? '' : undefined}
        >
          <GlassLayer swell={false} />
          <input
            ref={(el) => { inputs.current[index] = el }}
            id={index === 0 ? id : undefined}
            className="tblu-otp__input"
            type="text"
            inputMode={mode === 'numeric' ? 'numeric' : 'text'}
            pattern={mode === 'numeric' ? '[0-9]*' : '[0-9a-zA-Z]*'}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={safeLength}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-label={slotLabel ? slotLabel(index + 1, safeLength) : `${label} ${index + 1} / ${safeLength}`}
            value={char}
            onChange={(event) => handleInput(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            onFocus={(event) => event.currentTarget.select()}
          />
        </span>
      ))}
    </div>
  )
}
