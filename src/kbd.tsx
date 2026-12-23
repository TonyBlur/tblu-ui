import type { ComponentPropsWithoutRef, ReactNode } from 'react'

export type KbdProps = {
  children: ReactNode
  className?: string
} & ComponentPropsWithoutRef<'kbd'>

/** Tactile keyboard shortcut keycap for tooltips, command palettes, and hints. */
export function Kbd({ children, className = '', ...rest }: KbdProps) {
  return (
    <kbd className={`tblu-kbd ${className}`} {...rest}>
      {children}
    </kbd>
  )
}
