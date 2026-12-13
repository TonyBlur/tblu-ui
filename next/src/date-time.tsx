import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CalendarDays, Clock } from 'lucide-react'
import { GlassButton } from './glass/glass-button'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogFooter, GlassDialogTitle, GlassDialogTrigger } from './glass/glass-dialog'
import { Switch } from './glass/controls/Switch'

const pad = (n: number) => String(n).padStart(2, '0')
const encode = (y: number, m: number, d: number) => [y, pad(m + 1), pad(d)].join('-')

export function DatePicker({ value, onChange, locale = 'en', minYear = 1900, maxYear = 2100 }: {
  value: string; onChange: (value: string) => void; locale?: string; minYear?: number; maxYear?: number
}) {
  const zh = locale.startsWith('zh')
  const [y, m, d] = value.split('-').map(Number)
  const [draft, setDraft] = useState(value)
  const [open, setOpen] = useState(false)
  const yearOptions = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i)
  const [year, month, day] = draft.split('-').map(Number)
  const days = (y:number,m:number) => new Date(y,m,0).getDate()
  const update = (y:number,m:number,d:number) => setDraft(encode(y,m-1,Math.min(d,days(y,m))))
  const today = new Date()
  const dayFormatter = new Intl.DateTimeFormat(locale, { dateStyle: 'full' })
  return <GlassDialog open={open} onOpenChange={next => {
    if (next) setDraft(value)
    setOpen(next)
  }}>
    <GlassDialogTrigger icon={<CalendarDays size={17} />}>{dayFormatter.format(new Date(y, m - 1, d))}</GlassDialogTrigger>
    <GlassDialogContent className="tblu-picker">
      <GlassDialogTitle>{zh ? '选择日期' : 'Choose a date'}</GlassDialogTitle>
      <div className="tblu-wheels">
        <Wheel label={zh ? '年份' : 'Year'} options={yearOptions} value={year} onChange={n => update(n,month,day)} />
        <Wheel label={zh ? '月份' : 'Month'} options={Array.from({length:12},(_,i)=>i+1)} value={month} onChange={n => update(year,n,day)} />
        <Wheel label={zh ? '日期' : 'Day'} options={Array.from({length:days(year,month)},(_,i)=>i+1)} value={day} onChange={n => update(year,month,n)} />
      </div>
      <GlassButton size="sm" disabled={today.getFullYear()<minYear || today.getFullYear()>maxYear}
        onClick={() => { const now = new Date(); update(now.getFullYear(),now.getMonth()+1,now.getDate()) }}>{zh ? '今天' : 'Today'}</GlassButton>
      <GlassDialogFooter><GlassDialogClose>{zh ? '取消' : 'Cancel'}</GlassDialogClose>
        <GlassDialogClose variant="solid" onClick={() => onChange(draft)}>{zh ? '确定' : 'Apply'}</GlassDialogClose></GlassDialogFooter>
    </GlassDialogContent>
  </GlassDialog>
}

const ROW = 36
function Wheel({ value, options, onChange, label }: { value: number; options: readonly number[]; onChange: (n: number) => void; label: string }) {
  const list = useRef<HTMLDivElement>(null)
  const drag = useRef<{id:number; y:number; at:number; start:number; velocity:number; last:number} | null>(null)
  const [position, setPosition] = useState<number | null>(null)
  const index = Math.max(0, options.indexOf(value))
  const end = options.length - 1
  const select = (n: number) => onChange(options[Math.min(end, Math.max(0, Math.round(n)))])
  const step = useRef((delta: number) => select(index + delta))
  useLayoutEffect(() => { step.current = delta => select(index + delta) })
  useEffect(() => {
    const node = list.current!
    let pixels = 0, last = 0
    function scroll(e: WheelEvent) {
      if (e.ctrlKey || !e.deltaY || drag.current) return
      e.preventDefault()
      if (e.timeStamp - last > 150 || pixels * e.deltaY < 0) pixels = 0
      last = e.timeStamp
      pixels += e.deltaY
      if (e.deltaMode === 0 && Math.abs(pixels) < 16) return
      step.current(Math.sign(pixels))
      pixels = 0
    }
    node.addEventListener('wheel', scroll, { passive: false })
    return () => node.removeEventListener('wheel', scroll)
  }, [])
  const center = position ?? index
  const from = Math.max(0, Math.floor(center) - 4)
  return <div className="tblu-wheel"><span>{label}</span><div ref={list} className="tblu-wheel__list"
    role="spinbutton" aria-label={label} tabIndex={0} aria-valuenow={value} aria-valuemin={options[0]} aria-valuemax={options[end]}
    data-moving={position !== null || undefined}
    onKeyDown={e => {
      const to = { ArrowDown:index+1, ArrowUp:index-1, Home:0, End:end, PageDown:index+5, PageUp:index-5 }
      if (!Object.hasOwn(to,e.key)) return
      e.preventDefault()
      select(to[e.key as keyof typeof to])
    }}
    onPointerDown={e => {
      if (e.button || !e.isPrimary) return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = {id:e.pointerId, y:e.clientY, start:index, last:e.clientY, at:e.timeStamp, velocity:0}
    }}
    onPointerMove={e => {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      d.velocity = (d.last-e.clientY) / Math.max(8,e.timeStamp-d.at)
      d.at = e.timeStamp
      d.last = e.clientY
      const raw = d.start + (d.y-e.clientY)/ROW
      const bounded = Math.max(0,Math.min(end,raw))
      setPosition(bounded + .42 * Math.tanh(raw-bounded))
    }}
    onPointerUp={e => {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      const rect = e.currentTarget.getBoundingClientRect()
      const dy = d.y-e.clientY
      const inertia = e.timeStamp-d.at < 70 ? Math.max(-4, Math.min(4,d.velocity*2)) : 0
      select(d.start + (Math.abs(dy)<5 ? (e.clientY-rect.top-rect.height/2)/ROW : dy/ROW + inertia))
      drag.current = null
      setPosition(null)
    }}
    onLostPointerCapture={() => { drag.current = null; setPosition(null) }}>
    {options.slice(from, Math.floor(center)+6).map((n,i) => {
      const offset = from+i-center
      return <span key={n} aria-hidden data-current={Math.abs(offset)<.5 || undefined}
        style={{transform:'translateY('+offset*ROW+'px) rotateX('+(-offset*18)+'deg)',opacity:Math.max(0,1-Math.abs(offset)*.37)}}>{pad(n)}</span>
    })}
  </div></div>
}
const hours = Array.from({ length: 24 }, (_, i) => i)
const minutes = Array.from({ length: 60 }, (_, i) => i)
const fiveMinutes = minutes.filter(n => n % 5 === 0)

export function TimePicker({ value, onChange, locale = 'en' }: { value: string; onChange: (value: string) => void; locale?: string }) {
  const zh = locale.startsWith('zh')
  const [hour, setHour] = useState(0)
  const [minute, setMinute] = useState(0)
  const [stepped, setStepped] = useState(false)
  const [open, setOpen] = useState(false)
  // Preserve the incoming time even when it is between steps. The very next wheel option is directional.
  const allowed = stepped && minute % 5 ? [...fiveMinutes, minute].sort((a, b) => a - b) : stepped ? fiveMinutes : minutes
  return <GlassDialog open={open} onOpenChange={next => {
    if (next) { const [h, m] = value.split(':').map(Number); setHour(h); setMinute(m) }
    setOpen(next)
  }}>
    <GlassDialogTrigger icon={<Clock size={17} />}>{value}</GlassDialogTrigger>
    <GlassDialogContent className="tblu-picker">
      <GlassDialogTitle>{zh ? '选择时间' : 'Choose a time'}</GlassDialogTitle>
      <div className="tblu-wheels"><Wheel value={hour} options={hours} onChange={setHour} label={zh ? '小时' : 'Hours'} />
        <Wheel key={Number(stepped)} value={minute} options={allowed} onChange={setMinute} label={zh ? '分钟' : 'Minutes'} /></div>
      <GlassButton size="sm" onClick={() => { const now = new Date(); setHour(now.getHours()); setMinute(now.getMinutes()) }}>{zh ? '现在' : 'Now'}</GlassButton>
      <Switch label={zh ? '每 5 分钟调整' : 'Five-minute increments'} checked={stepped} onChange={setStepped} />
      <GlassDialogFooter><GlassDialogClose>{zh ? '取消' : 'Cancel'}</GlassDialogClose>
        <GlassDialogClose variant="solid" onClick={() => onChange(`${pad(hour)}:${pad(minute)}`)}>{zh ? '确定' : 'Apply'}</GlassDialogClose></GlassDialogFooter>
    </GlassDialogContent>
  </GlassDialog>
}
