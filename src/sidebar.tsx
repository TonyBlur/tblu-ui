import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Menu, PanelLeftClose, PanelLeftOpen, PanelLeftDashed } from 'lucide-react'
import { GlassButton } from './glass/glass-button'
import { GlassCard } from './glass/glass-card'
import { GlassLayer } from './glass/glass-layer'
import { clamp, getGlassEngine, stepSpring } from './glass/engine'

export const sidebarModes = ['expanded', 'icons', 'hidden'] as const
export type SidebarMode = typeof sidebarModes[number]
export type SidebarDock = 'start' | 'end' | 'bottom'
export type SidebarCycle = readonly [SidebarMode, SidebarMode, ...SidebarMode[]]

export function nextSidebarMode(mode: SidebarMode, cycle: SidebarCycle = sidebarModes): SidebarMode {
  return cycle[(cycle.indexOf(mode) + 1) % cycle.length]
}
export type SidebarItem = { id: string; href: string; label: string; icon: ReactNode; children?: SidebarItem[] }
type Labels = Record<SidebarMode, string> & { navigation: string; resize: string; open: string; close: string }
const defaultLabels: Labels = {
  expanded: 'Expand sidebar', icons: 'Icon sidebar', hidden: 'Hide sidebar', navigation: 'Navigation',
  resize: 'Sidebar width', open: 'Open navigation', close: 'Close navigation',
}

export function SidebarLayout({ mode, cycle, width, onWidthChange, onModeChange, mobileMode = 'expanded', mobileDock = 'start', mobileResizable = true, mobileWidth = 248, onMobileWidthChange, hoverPreview = false, items, active, brand, toolbar, children, labels = defaultLabels }: {
  mode: SidebarMode; cycle?: SidebarCycle; width: number; onWidthChange: (width: number) => void; onModeChange: (mode: SidebarMode) => void
  mobileMode?: SidebarMode; mobileDock?: SidebarDock; mobileResizable?: boolean; mobileWidth?: number; onMobileWidthChange?: (width: number) => void
  hoverPreview?: boolean
  items: SidebarItem[]; active: string; brand: ReactNode; toolbar: ReactNode; children: ReactNode; labels?: Labels
}) {
  const id = useId()
  const drawer = useRef<HTMLDialogElement>(null)
  const backdropPress = useRef(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [peek, setPeek] = useState(false)
  const peekTimer = useRef<ReturnType<typeof setTimeout>>(null)
  const preview = hoverPreview && peek && mode !== 'expanded'
  useEffect(() => () => { if (peekTimer.current) clearTimeout(peekTimer.current) }, [])
  const showPreview = (pointer: string) => {
    if (pointer !== 'mouse' || !hoverPreview || mode === 'expanded') return
    if (peekTimer.current) clearTimeout(peekTimer.current)
    setPeek(true)
  }
  const hidePreview = () => {
    if (!preview) return
    if (peekTimer.current) clearTimeout(peekTimer.current)
    peekTimer.current = setTimeout(() => setPeek(false), 260)
  }
  const resizeFrom = useRef<{ x: number; width: number; lastWidth: number; at: number; velocity: number }>(null)
  const stopResizeSpring = useRef<(() => void) | null>(null)
  useEffect(() => () => stopResizeSpring.current?.(), [])
  const [folded, setFolded] = useState<Set<string>>(new Set())
  const [resizing, setResizing] = useState(false)
  const fitWidth = (n: number) => Math.min(340, Math.max(208, n))
  const nextMode = nextSidebarMode(mode, cycle)
  const ModeIcon = { expanded: PanelLeftOpen, icons: PanelLeftDashed, hidden: PanelLeftClose }[nextMode]
  useEffect(() => {
    const media = matchMedia('(min-width: 761px)')
    const closeWide = () => { if (media.matches) drawer.current?.close() }
    media.addEventListener('change', closeWide)
    return () => media.removeEventListener('change', closeWide)
  }, [])
  const dockMode = mobileMode === 'icons' ? 'icons' : 'expanded'
  const dock = mobileDock
  const resizeHandle = (mobile: boolean) => {
    const change = mobile ? onMobileWidthChange : onWidthChange
    if (!change) return null
    const current = mobile ? mobileWidth : width
    const target = `${id}-${mobile ? 'drawer' : 'sidebar'}`
    const direction = () => {
      const rtl = getComputedStyle(document.getElementById(target)!).direction === 'rtl'
      return (rtl !== (mobile && dock === 'end')) ? -1 : 1
    }
    return <div className="tblu-sidebar__resize" role="separator" tabIndex={0} aria-label={labels.resize}
      aria-valuemin={208} aria-valuemax={340} aria-valuenow={fitWidth(current)} aria-orientation="vertical" aria-controls={target}
      onDoubleClick={() => change(248)}
      onKeyDown={event => {
        const deltas = { ArrowLeft: -8 * direction(), ArrowRight: 8 * direction(), Home: 208 - current, End: 340 - current }
        const delta = deltas[event.key as keyof typeof deltas]
        if (delta === undefined) return
        event.preventDefault()
        change(fitWidth(current + delta))
      }}
      onPointerDown={event => {
        if (event.button !== 0) return
        stopResizeSpring.current?.()
        const size = document.getElementById(target)?.clientWidth ?? current
        resizeFrom.current = { x: event.clientX, width: size, lastWidth: size, at: performance.now(), velocity: 0 }
        event.currentTarget.setPointerCapture(event.pointerId)
        setResizing(true)
      }}
      onPointerMove={event => {
        const from = resizeFrom.current
        if (!from) return
        const next = fitWidth(from.width + (event.clientX - from.x) * direction())
        const now = performance.now()
        if (now > from.at) from.velocity = .24 * from.velocity + .76 * ((next - from.lastWidth) * 1000 / Math.max(8, now - from.at))
        from.at = now
        from.lastWidth = next
        change(next)
      }}
      onLostPointerCapture={() => {
        const from = resizeFrom.current
        resizeFrom.current = null
        setResizing(false)
        const engine = getGlassEngine()
        const panel = document.getElementById(target)?.querySelector<HTMLElement>('.tblu-shell__surface')
        if (!from || !engine || !panel || matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const velocity = from.velocity * Math.exp(-(performance.now() - from.at) / 80)
        if (Math.abs(velocity) < 18) return
        const spring = { x: 0, v: clamp(velocity, -210, 210) }
        const origin = direction() > 0 ? 'left' : 'right'
        panel.style.transformOrigin = `${origin} center`
        const reset = () => {
          panel.style.removeProperty('scale')
          panel.style.removeProperty('transform-origin')
          panel.dispatchEvent(new Event('glass-measure'))
        }
        const stop = engine.drive(dt => {
          const moving = stepSpring(spring, 0, { omega: 18, zeta: .49 }, dt)
          if (moving) {
            panel.style.scale = `${1 + spring.x / Math.max(panel.offsetWidth, 1)} 1`
            panel.dispatchEvent(new Event('glass-measure'))
          } else reset()
          return moving
        })
        stopResizeSpring.current = () => { stop(); reset() }
      }} />
  }
  const nav = (mobile: boolean) => <nav aria-label={labels.navigation} className="tblu-sidebar__nav" data-glass-light-group="">
    {items.map(item => {
      const expandable = item.children?.length && (mobile ? dockMode === 'expanded' : mode === 'expanded' || preview)
      const open = !folded.has(item.id)
      return <div key={item.id} className="tblu-sidebar__group">
        <div className="tblu-sidebar__row">
          <a href={item.href} data-glass-host={active === item.id ? '' : undefined} aria-current={active === item.id ? 'page' : undefined} title={item.label} aria-label={item.label}
            className="tblu-sidebar__link" data-glass-light-item="" onClick={() => { if (mobile) drawer.current?.close(); else setPeek(false) }}>
            {active === item.id && <GlassLayer swell={false} />}{item.icon}<span>{item.label}</span>
          </a>
          {expandable ? <button type="button" className="tblu-sidebar__disclosure" aria-label={item.label}
            aria-expanded={open} aria-controls={`${id}-${mobile ? 'mobile' : 'desktop'}-${item.id}`}
            onClick={() => setFolded(previous => {
              const next = new Set(previous)
              if (next.has(item.id)) next.delete(item.id)
              else next.add(item.id)
              return next
            })}><svg aria-hidden="true" viewBox="0 0 16 16"><path d="m5 3 5 5-5 5" /></svg></button> : null}
        </div>
        {item.children?.length ? <div className="tblu-sidebar__branch" data-open={Boolean((mobile || expandable) && open)}
          id={`${id}-${mobile ? 'mobile' : 'desktop'}-${item.id}`} inert={!(mobile ? open : expandable && open)}>
          <div>{item.children!.map(child => <a key={child.id} href={child.href} aria-label={child.label} data-glass-host={active === child.id ? '' : undefined} className="tblu-sidebar__link" data-glass-light-item=""
            aria-current={active === child.id ? 'page' : undefined} onClick={() => { if (mobile) drawer.current?.close(); else setPeek(false) }}>
            {active === child.id && <GlassLayer swell={false} />}{child.icon}<span>{child.label}</span></a>)}</div>
        </div> : null}
      </div>
    })}
  </nav>
  return <div className="tblu-shell" data-sidebar={mode} data-sidebar-peek={preview || undefined} data-resizing={resizing || undefined}
    onKeyDown={event => {
      if (event.key !== 'Escape' || !preview) return
      setPeek(false)
      if (event.target instanceof HTMLElement && event.target.closest('.tblu-sidebar')) {
        event.currentTarget.querySelector<HTMLButtonElement>('.tblu-shell__desktop-toggle button')?.focus()
      }
    }}
    style={{ '--sidebar-width': `${fitWidth(width)}px`, '--sidebar-mobile-width': `${fitWidth(mobileWidth)}px` } as CSSProperties}>
    <aside className="tblu-sidebar" data-glass-stage="" id={`${id}-sidebar`} inert={mode === 'hidden' && !preview}
      onPointerEnter={event => { if (preview) showPreview(event.pointerType) }} onPointerLeave={hidePreview}>
      <GlassCard surfaceRole="chrome" className="tblu-sidebar__surface tblu-shell__surface" data-glass-passive=""><div className="tblu-sidebar__brand">{brand}</div>{nav(false)}</GlassCard>
      {mode === 'expanded' && resizeHandle(false)}
    </aside>
    <div className="tblu-shell__work">
      <GlassCard as="header" surfaceRole="chrome" className="tblu-shell__header tblu-shell__surface" data-glass-stage="" data-glass-passive="">
        <div className="tblu-shell__desktop-toggle" onPointerEnter={event => showPreview(event.pointerType)} onPointerLeave={hidePreview}><GlassButton size="sm" pull={false} aria-controls={`${id}-sidebar`} aria-expanded={mode !== 'hidden' || preview} aria-label={labels[nextMode]} title={labels[nextMode]}
          className="tblu-shell__nav-trigger" onClick={() => { setPeek(false); onModeChange(nextMode) }}><ModeIcon size={17} /></GlassButton></div>
        <div className="tblu-shell__mobile-toggle"><GlassButton size="sm" pull={false} aria-label={labels.open} aria-haspopup="dialog" aria-expanded={drawerOpen}
          className="tblu-shell__nav-trigger" aria-controls={`${id}-drawer`} onClick={() => { drawer.current?.showModal(); setDrawerOpen(true) }}><Menu size={17} /></GlassButton></div>
        {toolbar}
      </GlassCard>
      {children}
    </div>
    <dialog className="tblu-sidebar-drawer" data-dock={dock} data-mode={dockMode} ref={drawer} id={`${id}-drawer`} aria-label={labels.navigation}
      onClose={() => setDrawerOpen(false)}
      onPointerDown={event => { backdropPress.current = event.currentTarget === event.target }}
      onClick={event => {
        if (backdropPress.current && event.currentTarget === event.target) drawer.current?.close()
        backdropPress.current = false
      }}>
      <GlassCard surfaceRole="chrome" className="tblu-sidebar-drawer__content tblu-shell__surface" data-glass-passive="">
        <div className="tblu-sidebar__brand" autoFocus tabIndex={-1}>{brand}</div>
        {nav(true)}
      </GlassCard>
      {mobileMode === 'expanded' && dock !== 'bottom' && mobileResizable && resizeHandle(true)}
    </dialog>
  </div>
}
