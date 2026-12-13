import { ValueReel } from './glass/controls/ValueReel'
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { liveValue, snapValue } from './glass/controls/drag-value'
import { roundRect } from './glass/controls/glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring } from './glass/controls/glass/physics'
import { useGlassCanvas } from './glass/controls/glass/useGlassCanvas'

export type Interval = readonly [number, number]

export type RangeIntervalProps = {
  label: string
  value: Interval
  onChange: (value: Interval) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  name?: string
  thumbLabels?: readonly [string, string]
  formatValue?: (value: number) => string
}
type Part = 0 | 1 | 'band'
type Drag = { pointer: number; part: Part; origin: number; width: number; start: Interval; original: Interval; report: ReturnType<typeof liveValue<Interval>> }
const CENTER = 42
const UNIT = .34
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

function GlassThumb({ position, lower, upper, trackWidth, pressed, disabled }: {
  position: number; lower: number; upper: number; trackWidth: number; pressed: boolean; disabled: boolean
}) {
  const state = useRef({ press: { x: 0, v: 0 }, lastPosition: position, stretch: 0 })
  const { canvasRef } = useGlassCanvas({
    width: CENTER * 2,
    height: CENTER * 2,
    unit: UNIT,
    cursorLight: !disabled,
    step(dt, reduced) {
      const s = state.current
      if (reduced) {
        s.press = { x: Number(pressed), v: 0 }
        s.lastPosition = position
        s.stretch = 0
        return false
      }
      const pressing = stepSpring(s.press, Number(pressed), PRESS.omega, PRESS.zeta, dt)
      const delta = position - s.lastPosition
      const stretch = pressed ? clamp(delta / (dt * 1500), -.16, .16) : 0
      s.lastPosition = position
      s.stretch += (stretch - s.stretch) * Math.min(1, dt * 17)
      return pressing || Math.abs(s.stretch) > .001
    },
    draw(bg, _fg, colors) {
      const s = state.current
      const offset = CENTER - position
      const lens = pressedLens(s.press.x, { w: 65, h: 45 }, { w: 153, h: 106 }, 1, sliderOptics)
      roundRect(bg, offset, CENTER - 3, trackWidth, 6, 3)
      bg.fillStyle = colors.track
      bg.fill()
      roundRect(bg, offset + lower, CENTER - 3, upper - lower, 6, 3)
      bg.fillStyle = colors.accent
      bg.fill()
      const canvas = canvasRef.current
      if (canvas) {
        const hx = lens.hx * UNIT * (1 + Math.abs(s.stretch)) + 1
        const hy = lens.hy * UNIT * (1 - Math.abs(s.stretch) / 2) + 1
        canvas.style.clipPath = `inset(${CENTER - hy}px ${CENTER - hx}px ${CENTER - hy}px ${CENTER - hx}px round ${hy}px)`
        canvas.setAttribute('data-rendered', '')
      }
      return {
        ...lens,
        x: CENTER / UNIT,
        y: CENTER / UNIT,
        stretchX: 1 + Math.abs(s.stretch),
        stretchY: 1 - Math.abs(s.stretch) / 2,
        shiftX: -s.stretch * 20,
        frostCenter: '#ffffff',
        frostEdge: '#e2e8f0',
      }
    },
  })
  return <><canvas ref={canvasRef} width={84} height={84} className="tblu-interval__glass" aria-hidden="true" /><span className="tblu-interval__fallback" /></>
}

/** Two keyboard-focusable endpoints and a pointer-movable selection, with the shared glass lens on each thumb. */
export function RangeInterval({
  label, value, onChange, min = 0, max = 100, step = 1, disabled = false, name,
  thumbLabels = ['Minimum', 'Maximum'], formatValue = String,
}: RangeIntervalProps) {
  const id = useId()
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const [preview, setPreview] = useState<Interval | null>(null)
  const [part, setPart] = useState<Part | null>(null)
  const [width, setWidth] = useState(0)
  const span = max - min
  const fraction = (n: number) => saturate((n - min) / (span || 1))
  const quantize = (n: number) => snapValue(n, min, max, step)
  const shown = preview ?? value
  const lower = fraction(shown[0])
  const upper = fraction(shown[1])
  const trackRef = (node: HTMLDivElement | null) => {
    track.current = node
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(node)
    return () => { observer.disconnect(); track.current = null }
  }
  // Keep the callback ref stable so a value update does not restart size tracking.
  const [observeTrack] = useState(() => trackRef)

  const adjust = (index: 0 | 1, n: number, current: Interval): Interval =>
    index === 0 ? [clamp(n, min, current[1]), current[1]] : [current[0], clamp(n, current[0], max)]

  function move(e: PointerEvent, final = false) {
    const d = drag.current
    if (!d || e.pointerId !== d.pointer) return
    const delta = (e.clientX - d.origin) / d.width * span
    if (d.part === 'band') {
      const start = clamp(d.start[0] + delta, min, max - (d.start[1] - d.start[0]))
      const snapped = clamp(quantize(start), min, max - (d.start[1] - d.start[0]))
      const length = d.start[1] - d.start[0]
      if (!final) setPreview([start, start + length])
      d.report([snapped, Number((snapped + length).toPrecision(12))], onChange)
    } else {
      const raw = clamp(d.start[d.part] + delta, min, max)
      if (!final) setPreview(adjust(d.part, raw, d.start))
      d.report(adjust(d.part, quantize(raw), d.start), onChange)
    }
  }

  function begin(e: PointerEvent<HTMLDivElement>) {
    if (disabled || drag.current || e.button !== 0 || !track.current || span <= 0) return
    const rect = track.current.getBoundingClientRect()
    if (!rect.width) return
    const f = saturate((e.clientX - rect.left) / rect.width)
    const marker = (e.target as HTMLElement).closest<HTMLElement>('[data-part]')
    const nearest = Math.abs(f - lower) <= Math.abs(f - upper) ? 0 : 1
    const target = marker?.dataset.part === 'band' ? 'band' : marker ? Number(marker.dataset.part) as 0 | 1 : nearest
    const start = marker ? value : adjust(nearest, min + f * span, value)
    if (target !== 'band') e.currentTarget.querySelector<HTMLElement>(`[data-part="${target}"]`)?.focus({ preventScroll: true })
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { part: target, pointer: e.pointerId, width: rect.width, origin: e.clientX, start, original: value, report: liveValue(value) }
    setPart(target)
    setPreview(start)
    if (!marker) move(e)
    e.preventDefault()
  }

  function finish(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== e.pointerId) return
    if (e.type === 'pointerup') move(e, true)
    else drag.current.report(drag.current.original, onChange)
    drag.current = null
    setPreview(null)
    setPart(null)
  }

  function stepThumb(e: KeyboardEvent, index: 0 | 1) {
    const changes: Record<string, number> = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -step * 10, PageUp: step * 10 }
    const requested = e.key === 'Home' ? min : e.key === 'End' ? max : value[index] + (changes[e.key] ?? NaN)
    if (Number.isNaN(requested)) return
    e.preventDefault()
    onChange(adjust(index, quantize(requested), value))
  }

  return <div className="tblu-interval" role="group" aria-labelledby={id} data-disabled={disabled || undefined}>
    <div className="tblu-field-heading"><span id={id}>{label}</span><span><ValueReel value={preview ? quantize(shown[0]) : value[0]} format={formatValue}/> – <ValueReel value={preview ? quantize(shown[1]) : value[1]} format={formatValue}/></span></div>
    <div className="tblu-interval__area" onPointerDown={begin} onPointerMove={e => move(e)} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
      style={{ '--lower': lower * 100 + '%', '--upper': upper * 100 + '%' } as CSSProperties}>
      <div ref={observeTrack} className="tblu-interval__track"><div className="tblu-interval__band" data-part="band" /></div>
      {([0, 1] as const).map(index => <div key={index} className="tblu-interval__thumb" data-part={index} data-active={(part === index || part === 'band') || undefined}
        role="slider" tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined} aria-label={thumbLabels[index]}
        aria-valuemin={index === 0 ? min : value[0]} aria-valuemax={index === 1 ? max : value[1]} aria-valuenow={value[index]} aria-valuetext={formatValue(value[index])}
        onKeyDown={e => { if (!disabled) stepThumb(e, index) }}>
        <GlassThumb position={(index === 0 ? lower : upper) * width} lower={lower * width} upper={upper * width} trackWidth={width} disabled={disabled}
          pressed={part === index || part === 'band'} />
      </div>)}
    </div>
    {name && value.map((n, i) => <input key={i} type="hidden" name={name} value={n} disabled={disabled} />)}
  </div>
}
