import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check, FilePlus2, Star } from 'lucide-react'
import { GlassButton } from './glass/glass-button'
import { GlassLayer } from './glass/glass-layer'
import { GlassTabs } from './glass/glass-tabs'
import { RangeSlider } from './glass/controls/RangeSlider'
import { formatColor, hexToHsv, hueToRgb, parseColor, toHex, type ColorFormat } from './color-formats'
import { GlassInput } from './glass/glass-input'
import { GlassPopover, GlassPopoverContent, GlassPopoverTitle, GlassPopoverTrigger } from './glass/glass-popover'

const swatches = ['#3291ff', '#6556da', '#ad55ca', '#e54d75', '#f98135', '#3cb482', '#242635', '#f5f7ff']

export function ColorField({ value, onChange, label, name, hexLabel = 'Hex color', labels }: {
  value: string; onChange: (color: string) => void; label: string; name?: string; hexLabel?: string
  labels?: { format: string; hue: string; saturation: string; brightness: string; clear?: string }
}) {
  const [draft, setDraft] = useState<string>()
  const [format, setFormat] = useState<ColorFormat>('hex')
  const [hueOverride, setHue] = useState<number>()
  const color = value.toLowerCase()
  const [colorHue, saturation, brightness] = hexToHsv(color)
  const hue = hueOverride ?? colorHue
  const apply = (h: number, s: number, v: number) => {
    setDraft(undefined)
    setHue(h)
    onChange(toHex(hueToRgb(h, s * v, v * (1 - s))))
  }
  const adjustPlane = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = (n: number) => Math.max(0, Math.min(1, n))
    apply(hue, ratio((event.clientX - rect.left) / rect.width), 1 - ratio((event.clientY - rect.top) / rect.height))
  }
  const strings = labels ?? { format: 'Color format', hue: 'Hue', saturation: 'Saturation', brightness: 'Brightness' }
  return <div className="tblu-color">
    {name && <input type="hidden" name={name} value={value} />}
    <GlassPopover onOpenChange={() => { setDraft(undefined); setHue(undefined) }}>
      <GlassPopoverTrigger aria-label={label} className="tblu-color__trigger">
        <span className="tblu-color__swatch" style={{ '--swatch': value } as CSSProperties} aria-hidden="true" />
      </GlassPopoverTrigger>
      <GlassPopoverContent over="edge" align="start" sideOffset={8} className="tblu-color__palette">
        <GlassPopoverTitle>{label}</GlassPopoverTitle>
        <div className="tblu-color__plane" aria-hidden="true" style={{ '--hue': hue } as CSSProperties}
          onPointerDown={event => { if (event.button !== 0) return; event.currentTarget.setPointerCapture(event.pointerId); adjustPlane(event) }}
          onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) adjustPlane(event) }}>
          <span style={{ left: `${saturation * 100}%`, top: `${(1 - brightness) * 100}%` }} />
        </div>
        <label className="tblu-color__hue">{strings.hue}<input type="range" min={0} max={359} step={1} value={Math.round(hue)}
          style={{ '--hue': hue } as CSSProperties} onChange={event => apply(Number(event.currentTarget.value), saturation, brightness)} /></label>
        <div className="tblu-color__axes">
          <RangeSlider label={strings.saturation} min={0} max={100} value={Math.round(saturation * 100)} formatValue={n => `${Math.round(n)}%`} step={1} onChange={next => apply(hue, next / 100, brightness)} />
          <RangeSlider label={strings.brightness} min={0} max={100} value={Math.round(brightness * 100)} formatValue={n => `${Math.round(n)}%`} step={1} onChange={next => apply(hue, saturation, next / 100)} />
        </div>
        <div className="tblu-color__samples" role="group" aria-label={label}>
          {swatches.map(choice => <button key={choice} type="button" aria-label={choice.toUpperCase()}
            className="tblu-color__swatch" style={{ '--swatch': choice } as CSSProperties} aria-pressed={color === choice}
            data-glass-pick="" onClick={() => { setDraft(undefined); setHue(undefined); onChange(choice) }}>
            {color === choice && <Check size={16} aria-hidden="true" />}
          </button>)}
        </div>
        <GlassTabs aria-label={strings.format} size="sm" value={format} onValueChange={next => { setDraft(undefined); setFormat(next) }}
          options={[{ value: 'hex', label: 'HEX' }, { value: 'rgb', label: 'RGB' }, { value: 'hsl', label: 'HSL' }]} />
        <div className="tblu-color__value"><GlassInput size="sm" className="w-full" aria-label={format === 'hex' ? hexLabel : format.toUpperCase()} value={draft ?? formatColor(color, format)}
          clearLabel={labels?.clear} maxLength={40} autoComplete="off" spellCheck={false}
          onValueChange={next => {
            setDraft(next)
            const parsed = parseColor(next, format)
            if (parsed) { setHue(undefined); onChange(parsed) }
          }} onBlur={() => setDraft(undefined)} /></div>
      </GlassPopoverContent>
    </GlassPopover>
    <span>{label}</span><code>{formatColor(color, format)}</code>
  </div>
}

export function Rating({ value, onChange, label, max = 5, labels = n => String(n), name }: {
  value: number; onChange: (n: number) => void; label: string; max?: number; labels?: (n: number) => string; name?: string
}) {
  const id = useId()
  const [preview, setPreview] = useState<number>()
  return <fieldset className="tblu-rating"><legend>{label}</legend>
    <div className="tblu-rating__options" data-glass-host="" onPointerLeave={() => setPreview(undefined)}>
      <GlassLayer swell={false} tint={.54} />
      {Array.from({ length: max }, (_, i) => i + 1).map(n => <label key={n} data-filled={n <= (preview ?? value)} data-selected={n === value}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setPreview(n) }}>
      <input type="radio" name={name ?? id} value={n} checked={value === n} onChange={() => onChange(n)} aria-label={labels(n)} />
      <Star size={24} aria-hidden="true" />
    </label>)}
  </div></fieldset>
}

export function FileField({ label, empty, onChange, accept, multiple, name, showSelection = true }: {
  label: string; empty: string; onChange?: (files: readonly File[]) => void; accept?: string; multiple?: boolean; name?: string; showSelection?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const [fileNames, setFileNames] = useState<string[]>([])
  return <div className="tblu-file">
    <input hidden ref={input} type="file" accept={accept} name={name} multiple={multiple} onChange={event => {
      const files = Array.from(event.target.files ?? [])
      if (showSelection) setFileNames(files.map(file => file.name))
      onChange?.(files)
      if (!showSelection && !name) event.currentTarget.value = ''
    }} />
    <GlassButton size="sm" icon={<FilePlus2 size={16} />} onClick={() => input.current?.click()}>{label}</GlassButton>
    {showSelection && <output>{fileNames.length ? fileNames.join(', ') : empty}</output>}
  </div>
}

export function Text({ overflow = 'wrap', children }: { overflow?: 'wrap' | 'ellipsis' | 'clip'; children: ReactNode }) {
  return <span className="tblu-text" data-overflow={overflow}>{children}</span>
}

export function Progress({ value, max = 100, label }: { value?: number; max?: number; label: string }) {
  return <progress className="tblu-progress" value={value} max={max} aria-label={label} />
}
