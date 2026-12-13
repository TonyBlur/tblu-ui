import { clamp, getGlassEngine, stepSpring } from './engine'

/** Elastic feedback at document boundaries, with native scrolling inside the page. */
export function mountPageOverscroll(doc: Document, content: string) {
  const win = doc.defaultView!
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const spring = { x: 0, v: 0 }
  let nodes: HTMLElement[] = []
  let touching = false, lastTouch = 0, timer = 0, frame = 0, stopDriver: (() => void) | undefined
  const enabled = () => !motion.matches && doc.documentElement.dataset.tbluMotion !== 'reduced'
  const write = (offset: number) => {
    getGlassEngine()?.refreshHeader()
    for (const node of nodes) {
      if (offset) node.style.setProperty('--tblu-page-offset', `${offset.toFixed(2)}px`)
      else node.style.removeProperty('--tblu-page-offset')
    }
  }
  const stop = () => { stopDriver?.(); stopDriver = undefined; win.cancelAnimationFrame(frame) }
  const reset = () => { win.clearTimeout(timer); stop(); spring.x = spring.v = 0; write(0); nodes = [] }
  function release() {
    win.clearTimeout(timer)
    stop()
    if (!spring.x || !enabled()) return reset()
    const step = (dt: number) => {
      const moving = stepSpring(spring, 0, { omega: 17, zeta: .56 }, dt)
      write(spring.x)
      return moving
    }
    const engine = getGlassEngine()
    if (engine) stopDriver = engine.drive(step)
    else {
      let last = win.performance.now()
      const update = (now: number) => {
        if (step(Math.min((now - last) / 1000, 1 / 30))) frame = win.requestAnimationFrame(update)
        last = now
      }
      frame = win.requestAnimationFrame(update)
    }
  }
  function atBoundary(event: Event, delta: number) {
    if (!delta || !enabled() || event.defaultPrevented) return false
    const target = event.target instanceof Element ? event.target : null
    if (!target || target.closest('dialog, [popover], [role=listbox], [role=menu], [data-tblu-overscroll-ignore]')) return false
    for (let node: Element | null = target; node && node !== doc.body && node !== doc.documentElement; node = node.parentElement) {
      if (node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(win.getComputedStyle(node).overflowY)) return false
    }
    const page = doc.scrollingElement
    if (!page) return false
    return delta < 0 ? page.scrollTop <= 1 : page.scrollTop >= page.scrollHeight - page.clientHeight - 1
  }
  function stretch(delta: number) {
    const targets = [...doc.querySelectorAll<HTMLElement>(content)]
    if (!targets.length) return
    stop()
    nodes = targets
    if (spring.x && Math.sign(spring.x) === Math.sign(delta)) spring.x = 0
    spring.x = clamp(spring.x - delta * .32 * (1 - Math.min(1, Math.abs(spring.x) / 42)), -42, 42)
    spring.v = 0
    write(spring.x)
  }
  const wheel = (event: WheelEvent) => {
    if (!event.cancelable || event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || !atBoundary(event, event.deltaY)) return
    event.preventDefault()
    stretch(event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 80 : 1))
    win.clearTimeout(timer)
    timer = win.setTimeout(release, 65)
  }
  const touchStart = (event: TouchEvent) => {
    touching = event.touches.length === 1
    if (touching) lastTouch = event.touches[0].clientY
  }
  const touchMove = (event: TouchEvent) => {
    if (!touching || event.touches.length !== 1) return
    const current = event.touches[0].clientY
    const delta = lastTouch - current
    lastTouch = current
    if (!atBoundary(event, delta) || !event.cancelable) return
    event.preventDefault()
    stretch(delta)
  }
  const touchEnd = () => { if (touching) release(); touching = false }
  doc.addEventListener('wheel', wheel, { passive: false })
  doc.addEventListener('touchstart', touchStart, { passive: true })
  doc.addEventListener('touchmove', touchMove, { passive: false })
  doc.addEventListener('touchend', touchEnd)
  doc.addEventListener('touchcancel', touchEnd)
  win.addEventListener('scroll', reset, { passive: true })
  motion.addEventListener('change', reset)
  return () => {
    reset()
    doc.removeEventListener('wheel', wheel)
    doc.removeEventListener('touchstart', touchStart)
    doc.removeEventListener('touchmove', touchMove)
    doc.removeEventListener('touchend', touchEnd)
    doc.removeEventListener('touchcancel', touchEnd)
    win.removeEventListener('scroll', reset)
    motion.removeEventListener('change', reset)
  }
}
