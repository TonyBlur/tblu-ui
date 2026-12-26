'use client'

// Behaviour (keyboard steps, the label, screen-reader gestures, the hidden input a form
// reads) comes from UI SDK's slider; the drag is the glass's own. Needs @ui-sdk/core and
// @ui-sdk/react.

import { ValueReel } from './ValueReel'
import { Field, FieldLabel } from '@ui-sdk/react/field'
import { Slider, SliderThumb, SliderTrack } from '@ui-sdk/react/slider'
import { useRef, useState, type PointerEvent, type CSSProperties } from 'react'

import { liveValue, snapValue } from './drag-value'
import { drawTrack } from './glass/draw'
import { PRESS, pressedLens, sliderOptics, stepSpring, saturate, type Spring } from './glass/physics'
import { useGlassCanvas } from './glass/useGlassCanvas'
import { Icon, type IconName } from './Icon'
import { useElementSize, useSyncedState, type Theme } from './shared'

export type RangeSliderProps = {
  value?: number
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  /** Submits the value with the form around it under this name. */
  name?: string
  theme?: Theme
  /** Colour of the filled part of the track: a hex, rgb() or named colour, not a CSS variable. Defaults to the kit's blue. */
  color?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  startIcon?: IconName | 'none'
  endIcon?: IconName | 'none'
  showLabel?: boolean
  showValue?: boolean
  keyboardStep?: number
  disabled?: boolean
  formatValue?: (value: number) => string
  /** At rest: 1 (default) = a flat white pill, 0 = clear glass. Held, it is always clear glass. */
  restFrost?: number
  refraction?: number
  dispersion?: number
  rimIntensity?: number
  magnification?: number
  motionStretch?: number
  motionSmoothing?: number
  pressSpeed?: number
  pressBounce?: number
}

// The hero slider's design units (params.ts / engine.ts).
const TRACK = 32
const LENS = { w: 245, h: 120 }
const REST = { w: 132, h: 68 }
const PRESS_LEAD = 22
const MARGIN = { x: 80, top: 80, bottom: 220 }
const trackHeights = { xs: 5, sm: 8, md: 12, lg: 18, xl: 26 }

export function RangeSlider({
  value = 50,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label = 'Volume',
  name,
  theme,
  color,
  size = 'md',
  startIcon = 'none',
  endIcon = 'none',
  showLabel = true,
  showValue = true,
  keyboardStep = step,
  disabled = false,
  formatValue = String,
  restFrost = 1,
  refraction = 37,
  dispersion = 0.12,
  rimIntensity = 0.55,
  magnification = 0,
  motionStretch = 3,
  motionSmoothing = 30,
  pressSpeed = PRESS.omega,
  pressBounce = 1 - PRESS.zeta,
}: RangeSliderProps) {
  const [current, setCurrent] = useSyncedState(value, onChange)
  const [areaRef, { width: areaW }] = useElementSize<HTMLDivElement>()

  const unit = trackHeights[size] / TRACK
  const length = Math.max(areaW / unit, 1)
  const areaH = Math.max(24, REST.h * unit + 8)
  const fraction = max > min ? saturate((current - min) / (max - min)) : 0

  const sim = useRef({ value: { x: fraction, v: 0 } as Spring, press: { x: 0, v: 0 } as Spring, stretch: 0, pressed: false, dragFraction: null as number | null })
  const [dragFraction, setDragFraction] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const displayFraction = dragFraction ?? fraction
  // Keep the visual position continuous until an active drag completes.
  const drag = useRef<{ id: number; startX: number; startFraction: number; width: number; original: number; report: ReturnType<typeof liveValue<number>> } | null>(null)
  const optics = { ...sliderOptics, refraction, dispersion, rimIntensity, magnification }

  const glassCenter = () => {
    const s = sim.current
    const lens = pressedLens(s.press.x, REST, LENS, restFrost, optics)
    const pc = saturate(s.press.x)
    const inset = lens.hx * (1 - 0.44 * pc)
    return { lens, x: Math.min(length - inset, Math.max(inset, s.value.x * length - PRESS_LEAD * pc)) }
  }

  const { canvasRef, invalidate, enabled: glassEnabled } = useGlassCanvas({
    width: areaW + MARGIN.x * 2 * unit,
    height: (MARGIN.top + MARGIN.bottom) * unit,
    unit,
    cursorLight: !disabled,
    step(dt, reduced) {
      const s = sim.current
      const pressTarget = s.pressed ? 1 : 0
      const target = s.dragFraction ?? fraction
      if (reduced) {
        s.value = { x: target, v: 0 }
        s.press = { x: pressTarget, v: 0 }
        s.stretch = 0
        return false
      }
      const moving = stepSpring(s.value, target, Math.max(motionSmoothing, 0.01), 1, dt)
      // Velocity-driven squash & stretch
      const speed = s.value.v * length
      const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch))
      s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18)
      const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce))
      const pressing = stepSpring(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt)
      return moving || pressing || Math.abs(s.stretch) > 1e-4
    },
    draw(bg, _fg, tokens) {
      const s = sim.current
      drawTrack(bg, {
        x: MARGIN.x * unit,
        y: MARGIN.top * unit,
        length: areaW,
        height: TRACK * unit,
        fillEnd: (MARGIN.x + s.value.x * length) * unit,
        track: tokens.track,
        accent: color ?? tokens.accent,
      })
      const { lens, x } = glassCenter()
      return {
        ...lens,
        x: MARGIN.x + x,
        y: MARGIN.top,
        stretchX: 1 + Math.abs(s.stretch),
        stretchY: 1 - Math.abs(s.stretch) * 0.45,
        shiftX: s.stretch * -60,
        // The resting thumb is a white pill in both themes; it turns to glass only while held.
        frostCenter: '#ffffff',
        frostEdge: '#e9ebef',
      }
    },
  })
  if (!glassEnabled) sim.current.value.x = displayFraction

  const setFraction = (f: number) => {
    const raw = min + saturate(f) * (max - min)
    drag.current?.report(snapValue(raw, min, max, step), setCurrent)
  }
  const localX = (e: PointerEvent<HTMLDivElement>) => e.clientX - e.currentTarget.getBoundingClientRect().left

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const width = areaW || e.currentTarget.getBoundingClientRect().width
    if (disabled || e.button !== 0 || drag.current || width <= 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    sim.current.pressed = true
    setDragging(true)
    const x = localX(e)
    let start = fraction
    if (glassEnabled) {
      const { lens, x: gx } = glassCenter()
      // Clicked the track rather than the glass: jump there, then drag relative to it.
      if (Math.abs(x / unit - gx) > lens.hx + 8) start = saturate(x / width)
    } else if (Math.abs(x - fraction * width) > Math.max(18, trackHeights[size] * 1.4)) {
      start = saturate(x / width)
    }
    drag.current = { id: e.pointerId, startX: x, startFraction: start, width, original: current, report: liveValue(current) }
    sim.current.dragFraction = start
    setDragFraction(start)
    setFraction(start)
    invalidate()
    e.preventDefault()
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    const dx = localX(e) - d.startX
    const nextF = saturate(d.startFraction + dx / d.width)
    sim.current.dragFraction = nextF
    setDragFraction(nextF)
    setFraction(nextF)
    invalidate()
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    if (e.type === 'pointerup') setFraction(d.startFraction + (localX(e) - d.startX) / d.width)
    else d.report(d.original, setCurrent)
    drag.current = null
    sim.current.dragFraction = null
    sim.current.pressed = false
    setDragging(false)
    setDragFraction(null)
    invalidate()
  }

  return (
    <Field data-theme={theme} data-size={size} className="tblu-range-field flex w-full max-w-md flex-col gap-2">
      {((showLabel && label) || showValue) && (
        <div className="flex items-center justify-between px-1 text-[13px] font-medium">
          {showLabel && <FieldLabel className="text-neutral-900 dark:text-white">{label}</FieldLabel>}
          {showValue && <span className="text-neutral-500 tabular-nums"><ValueReel value={current} format={formatValue}/></span>}
        </div>
      )}
      <Slider
        value={current}
        disabled={disabled}
        onValueChange={(next) => setCurrent(next as number)}
        min={min}
        max={max}
        step={keyboardStep}
        largeStep={Math.max(keyboardStep, (max - min) / 10)}
        format={formatValue}
        name={name}
        className="flex items-center gap-4 text-neutral-500"
      >
        {startIcon !== 'none' && <Icon name={startIcon} size={Math.max(14, trackHeights[size] + 4)} className="relative z-10" />}
        <SliderTrack
          ref={areaRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onLostPointerCapture={onPointerUp}
          data-disabled={disabled || undefined}
          data-dragging={dragging ? 'true' : undefined}
          className="relative flex-1 cursor-grab touch-pan-y [-webkit-tap-highlight-color:transparent] rounded-full select-none active:cursor-grabbing has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#3291FF]"
          style={{ height: areaH, '--glass-slider-value': `${displayFraction * 100}%`, ...(color ? { '--tblu-slider-fill': color } : {}) } as CSSProperties}
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              left: -MARGIN.x * unit,
              top: areaH / 2 - MARGIN.top * unit,
              width: areaW + MARGIN.x * 2 * unit,
              height: (MARGIN.top + MARGIN.bottom) * unit,
            }}
          />
          <span className="tblu-slider-fallback" aria-hidden="true" />
          {/* The thumb carries the input that takes focus; the canvas draws the glass. */}
          <SliderThumb aria-label={label} className="pointer-events-none size-px" />
        </SliderTrack>
        {endIcon !== 'none' && <Icon name={endIcon} size={Math.max(14, trackHeights[size] + 4)} className="relative z-10" />}
      </Slider>
    </Field>
  )
}

export default RangeSlider
