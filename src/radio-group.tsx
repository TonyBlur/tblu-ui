import { createContext, useContext, useId, useState, type ReactNode } from 'react'
import { GlassLayer } from './glass/glass-layer'

type RadioContextValue = {
  name: string
  value: string | undefined
  disabled: boolean
  select: (next: string) => void
}

const RadioContext = createContext<RadioContextValue | null>(null)

export type RadioGroupProps = {
  label?: ReactNode
  description?: ReactNode
  name?: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  disabled?: boolean
  orientation?: 'horizontal' | 'vertical'
  variant?: 'pill' | 'card'
  className?: string
  children: ReactNode
}

export function RadioGroup({
  label,
  description,
  name,
  value,
  defaultValue,
  onChange,
  disabled = false,
  orientation = 'horizontal',
  variant = 'pill',
  className = '',
  children,
}: RadioGroupProps) {
  const autoName = useId()
  const [internal, setInternal] = useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : internal
  const select = (next: string) => {
    if (disabled) return
    if (!controlled) setInternal(next)
    onChange?.(next)
  }
  return (
    <RadioContext.Provider value={{ name: name ?? autoName, value: current, disabled, select }}>
      <fieldset
        className={`tblu-radio-group ${className}`.trim()}
        data-orientation={orientation}
        data-variant={variant}
        data-disabled={disabled ? '' : undefined}
        disabled={disabled}
      >
        {label && <legend className="tblu-radio-group__legend">{label}</legend>}
        {description && <p className="tblu-radio-group__description">{description}</p>}
        <div className="tblu-radio-group__items">{children}</div>
      </fieldset>
    </RadioContext.Provider>
  )
}

export type RadioItemProps = {
  value: string
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
  className?: string
}

export function RadioItem({ value, label, description, disabled = false, className = '' }: RadioItemProps) {
  const group = useContext(RadioContext)
  if (!group) throw new Error('RadioItem must be rendered inside <RadioGroup>')
  const isDisabled = group.disabled || disabled
  const checked = group.value === value
  return (
    <label
      className={`tblu-radio-item tblu-glass-base ${className}`.trim()}
      data-glass-host=""
      data-checked={checked ? 'true' : undefined}
      data-disabled={isDisabled ? 'true' : undefined}
    >
      <GlassLayer swell={false} />
      <input
        className="tblu-radio-item__input"
        type="radio"
        name={group.name}
        value={value}
        checked={checked}
        disabled={isDisabled}
        onChange={() => group.select(value)}
      />
      <span className="tblu-radio-item__body">
        <span className="tblu-radio-item__label">{label}</span>
        {description && <span className="tblu-radio-item__description">{description}</span>}
      </span>
    </label>
  )
}
