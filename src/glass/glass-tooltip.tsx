'use client'

import type { ReactElement, ReactNode } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/react/tooltip'
import { GlassCard } from './glass-card'

export type GlassTooltipProps = {
  /** Trigger element (button, link, icon trigger). */
  children: ReactElement
  /** Tooltip text or rich preview content. */
  content: ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  delay?: number
  closeDelay?: number
  /** Allow click/tap toggling in addition to hover and keyboard focus. */
  toggleable?: boolean
  className?: string
  contentClassName?: string
}

/** Accessible hover/focus tooltip rendered on the shared GlassCard surface. */
export function GlassTooltip({
  children,
  content,
  side = 'top',
  align = 'center',
  sideOffset = 10,
  delay = 120,
  closeDelay = 100,
  toggleable = false,
  className = '',
  contentClassName = '',
}: GlassTooltipProps) {
  return (
    <Tooltip delay={delay} closeDelay={closeDelay} toggleable={toggleable}>
      <TooltipTrigger render={children} />
      <TooltipContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        className={`tblu-tooltip-portal ${className}`}
      >
        <GlassCard className={`tblu-tooltip-surface rounded-2xl ${contentClassName}`}>
          {content}
        </GlassCard>
      </TooltipContent>
    </Tooltip>
  )
}
