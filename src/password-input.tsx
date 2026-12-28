import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { GlassButton } from './glass/glass-button'
import { GlassInput } from './glass/glass-input'

function passwordIndicators(value: string, minLength = 12) {
  return {
    longEnough: value.length >= minLength,
    mixedCase: /[a-z]/.test(value) && /[A-Z]/.test(value),
    number: /\d/.test(value),
    symbol: /[^\p{L}\p{N}\s]/u.test(value),
  }
}

export type PasswordInputProps = Omit<ComponentProps<typeof GlassInput>, 'type' | 'clearable'> & {
  showLabel?: string
  hideLabel?: string
  showStrength?: boolean
  strengthHint?: string
  revealed?: boolean
  onRevealedChange?: (revealed: boolean) => void
}

export function PasswordInput({
  value,
  defaultValue,
  onValueChange,
  showLabel = 'Show password',
  hideLabel = 'Hide password',
  showStrength = false,
  strengthHint = '12+ characters, mixed case, number and symbol',
  revealed,
  onRevealedChange,
  size = 'md',
  disabled = false,
  className = '',
  ...rest
}: PasswordInputProps) {
  const [internalRevealed, setInternalRevealed] = useState(false)
  const [internalValue, setInternalValue] = useState(() => String(defaultValue ?? ''))
  const shown = revealed !== undefined ? revealed : internalRevealed
  const current = value !== undefined ? String(value) : internalValue
  const score = showStrength ? Object.values(passwordIndicators(current)).filter(Boolean).length : 0

  const toggle = () => {
    const next = !shown
    if (revealed === undefined) setInternalRevealed(next)
    onRevealedChange?.(next)
  }

  return (
    <div className={`tblu-password ${className}`.trim()} data-size={size}>
      <div className="tblu-password__row">
        <GlassInput
          {...rest}
          className="w-full"
          size={size}
          disabled={disabled}
          type={shown ? 'text' : 'password'}
          clearable={false}
          value={value !== undefined ? value : internalValue}
          onValueChange={(next, details) => {
            if (value === undefined) setInternalValue(next)
            onValueChange?.(next, details)
          }}
        />
        <GlassButton
          type="button"
          size={size}
          disabled={disabled}
          className="tblu-password__toggle"
          aria-pressed={shown}
          aria-label={shown ? hideLabel : showLabel}
          onClick={toggle}
        >
          {shown ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
        </GlassButton>
      </div>
      {showStrength && (
        <div className="tblu-password__strength" data-score={score}>
          <div className="tblu-password__bars" aria-hidden="true">
            {[1, 2, 3, 4].map((segment) => (
              <span key={segment} className="tblu-password__bar" data-filled={score >= segment ? 'true' : undefined} />
            ))}
          </div>
          <output className="tblu-password__hint" aria-live="polite">
            {score}/4 · {strengthHint}
          </output>
        </div>
      )}
    </div>
  )
}
