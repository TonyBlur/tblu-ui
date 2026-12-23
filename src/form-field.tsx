import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react'

export type FormFieldControlProps = {
  id: string
  describedBy?: string
  invalid?: boolean
  required?: boolean
}

export type FormFieldProps = {
  /** Visible label text bound to the control via `htmlFor`. */
  label: ReactNode
  /** Explicit control ID (auto-generated via `useId()` when omitted). */
  htmlFor?: string
  /** Optional helper text shown beneath the control and linked via `aria-describedby`. */
  description?: ReactNode
  /** Validation message shown in danger tone and linked via `aria-describedby`. */
  error?: ReactNode
  /** Mark the field visually required. */
  required?: boolean
  /** Optional muted hint beside the label (e.g. "Optional"). */
  hint?: ReactNode
  /** Control node or render function receiving `{ id, describedBy, invalid, required }`. */
  children: ReactNode | ((control: FormFieldControlProps) => ReactNode)
  className?: string
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>

/** Accessible form field wrapper unifying labels, helper copy, and validation errors. */
export function FormField({
  label,
  htmlFor,
  description,
  error,
  required = false,
  hint,
  children,
  className = '',
  ...rest
}: FormFieldProps) {
  const autoId = useId()
  const id = htmlFor ?? autoId
  const descriptionId = description ? `${id}-desc` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined
  const invalid = Boolean(error)

  return (
    <div className={`tblu-form-field ${className}`} data-invalid={invalid || undefined} {...rest}>
      <div className="tblu-form-field__header">
        <label htmlFor={id} className="tblu-form-field__label">
          {label}
          {required && <span className="tblu-form-field__required" aria-hidden="true">*</span>}
        </label>
        {hint && <span className="tblu-form-field__hint">{hint}</span>}
      </div>
      {typeof children === 'function'
        ? children({ id, describedBy, invalid, required })
        : children}
      {description && !error && (
        <p id={descriptionId} className="tblu-form-field__description">{description}</p>
      )}
      {error && (
        <p id={errorId} role="alert" className="tblu-form-field__error">{error}</p>
      )}
    </div>
  )
}
