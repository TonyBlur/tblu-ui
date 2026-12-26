'use client'

// GlassTabs — a segmented control whose selection slides as a liquid glass lens.
//
//   const [view, setView] = useState('week')
//   <GlassTabs
//     aria-label="Range"
//     value={view}
//     onValueChange={setView}
//     options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]}
//   />
//
// Behaviour comes from UI SDK's segmented control: a radiogroup with one tab stop, arrow
// keys that move the selection, and a hidden radio per option so `name` submits with a
// form. Needs @ui-sdk/core and @ui-sdk/react. Colours come from the classes below:
// change `highlightClassName` to recolour the lens. COPY VERBATIM. MIT.

import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control'
import { useContext, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import { GlassSurfaceContext } from './glass-layer'
import { GlassLens } from './glass-lens'

export type GlassTabOption<T extends string> = { value: T; label: ReactNode; icon?: ReactNode; 'aria-label'?: string }

export type GlassTabsProps<T extends string> = {
  options: readonly GlassTabOption<T>[]
  value: T | null
  onValueChange: (value: T) => void
  'aria-label': string
  /** Submits the selected value under this name with the form around it. */
  name?: string
  size?: 'sm' | 'md' | 'lg'
  /** Classes of the selected (resting) pill; its background colour is the lens colour. */
  highlightClassName?: string
  className?: string
  motionDisabled?: boolean
}

export function GlassTabs<T extends string>({
  options,
  value,
  onValueChange,
  name,
  size = 'md',
  highlightClassName = '',
  className = '',
  motionDisabled = false,
  ...aria
}: GlassTabsProps<T>) {
  const profile = useContext(GlassSurfaceContext)
  const useCssSlider = motionDisabled || profile.refraction === false
  const rootRef = useRef<HTMLDivElement>(null)
  const [slider, setSlider] = useState<{ x: number; y: number; w: number; h: number; r: string; ready: boolean; animate: boolean } | null>(null)
  const mountedRef = useRef(false)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!useCssSlider || !root || value === null) {
      setSlider(null)
      mountedRef.current = false
      return
    }
    let raf = 0
    const measure = (animate: boolean) => {
      const active = root.querySelector<HTMLElement>('[role="radio"][aria-checked="true"], [role="tab"][aria-selected="true"]')
      if (!active || active.offsetWidth < 1 || active.offsetHeight < 1) {
        setSlider(null)
        return
      }
      const radius = getComputedStyle(active).borderRadius
      setSlider({
        x: active.offsetLeft,
        y: active.offsetTop,
        w: active.offsetWidth,
        h: active.offsetHeight,
        r: radius || '999px',
        ready: true,
        animate,
      })
    }
    const wasMounted = mountedRef.current
    measure(wasMounted)
    mountedRef.current = true
    if (!wasMounted) {
      raf = requestAnimationFrame(() => setSlider((prev) => (prev ? { ...prev, animate: true } : prev)))
    }
    const ro = new ResizeObserver(() => measure(true))
    ro.observe(root)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [value, useCssSlider, options.length, size])

  const sliderStyle: CSSProperties | undefined = slider
    ? {
        width: slider.w,
        height: slider.h,
        borderRadius: slider.r,
        transform: `translate3d(${slider.x}px, ${slider.y}px, 0)`,
      }
    : undefined

  return (
    <SegmentedControl<T>
      ref={rootRef}
      aria-label={aria['aria-label']}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onValueChange(next)
      }}
      name={name}
      data-glass-host=""
      data-size={size}
      data-css-slider={slider?.ready ? '' : undefined}
      className={`tblu-glass-tabs ${className}`}
    >
      <GlassLens value={value} disabled={motionDisabled} />
      {slider?.ready && (
        <span
          aria-hidden
          data-animate={slider.animate ? '' : undefined}
          className={`tblu-glass-tabs__slider ${highlightClassName}`}
          style={sliderStyle}
        />
      )}
      {options.map((o) => {
        const selected = o.value === value
        return (
          <SegmentedControlItem
            key={o.value}
            value={o.value}
            aria-label={o['aria-label']}
            title={o['aria-label']}
            className="tblu-glass-tabs__item"
          >
            {selected && (
              <span
                aria-hidden
                data-glass-highlight=""
                className={`tblu-glass-tabs__highlight ${highlightClassName}`}
              />
            )}
            {o.icon && <span className="tblu-glass-tabs__icon">{o.icon}</span>}
            {o.label !== undefined && o.label !== null && o.label !== '' && <span className="tblu-glass-tabs__label">{o.label}</span>}
          </SegmentedControlItem>
        )
      })}
    </SegmentedControl>
  )
}

export default GlassTabs
