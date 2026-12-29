import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { Check, Copy } from 'lucide-react'
import { GlassButton } from './glass/glass-button'

export type CopyButtonProps = Omit<ComponentProps<typeof GlassButton>, 'onClick' | 'children'> & {
  text: string
  label?: string
  copiedLabel?: string
  errorLabel?: string
  resetAfter?: number
  onCopied?: (text: string) => void
  onCopyError?: (error: unknown) => void
}

export function CopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  errorLabel = 'Copy failed',
  resetAfter = 2000,
  onCopied,
  onCopyError,
  size = 'sm',
  className = '',
  ...rest
}: CopyButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle')
  const timer = useRef<number>(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const scheduleReset = () => {
    window.clearTimeout(timer.current)
    if (Number.isFinite(resetAfter) && resetAfter > 0) {
      timer.current = window.setTimeout(() => setState('idle'), resetAfter)
    }
  }

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable')
      await navigator.clipboard.writeText(text)
      setState('copied')
      onCopied?.(text)
      scheduleReset()
    } catch (error) {
      setState('error')
      onCopyError?.(error)
      scheduleReset()
    }
  }

  const activeLabel = state === 'copied' ? copiedLabel : state === 'error' ? errorLabel : label
  return (
    <GlassButton
      {...rest}
      type="button"
      size={size}
      className={`tblu-copy-button ${className}`.trim()}
      data-copy-state={state}
      aria-live="polite"
      icon={state === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      onClick={handleCopy}
    >
      {activeLabel}
    </GlassButton>
  )
}
