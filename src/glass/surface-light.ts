/**
 * Restores the hover sheen and the sidebar's selected-item lighting. The
 * decorative gradients are painted at each recipient's own rounded edges.
 */
export function mountSurfaceLight(root: Document | HTMLElement) {
  const doc = root.nodeType === 9 ? root as Document : root.ownerDocument!
  const win = doc.defaultView!
  const scope = root.nodeType === 9 ? doc.documentElement : root as HTMLElement
  const surface = '[data-glass-host], [data-glass-light-item], [data-tblu-surface]'
  const groupSelector = '[data-glass-light-group], .sidebar-scroll, .tblu-sidebar-navigation'
  const itemSelector = '[data-glass-light-item], .tblu-menu-item'
  const activeSelector = '[aria-current]:not([aria-current=false]), [data-tblu-selected=true]'
  const preference = win.matchMedia('(forced-colors: active), (prefers-reduced-transparency: reduce)')
  const branch = (element: HTMLElement) => element.closest('.tblu-sidebar__branch')

  const inScope = (element: HTMLElement) => {
    const owner = element.closest('.tblu-root')
    return scope.contains(element) && (!owner || owner === scope)
  }
  let current: HTMLElement | undefined
  let point: { x: number; y: number } | undefined
  let frame = 0, ambientFrame = 0
  const PROXIMITY = 96
  const hovered = new Set<HTMLElement>()
  const lit = new Set<HTMLElement>()
  const enabled = (el: HTMLElement) => !preference.matches && !el.closest('[data-glass-light=off], [data-tblu-material=solid]')
  const scopeOff = () => Boolean(doc.hidden) || preference.matches || scope.matches('[data-glass-light=off], [data-tblu-material=solid]') || Boolean(scope.closest('[data-glass-light=off], [data-tblu-material=solid]'))
  const hoverEnabled = (el: HTMLElement) => enabled(el) && !el.matches('[data-glass-ready], [data-glass-morphing], [aria-expanded=true]:is([aria-haspopup=menu], [aria-haspopup=listbox], [aria-haspopup=dialog], [role=combobox])')
  function clearSurfaceHover(el: HTMLElement) {
    el.removeAttribute('data-glass-hover-lit')
    el.style.removeProperty('--tblu-hover-proximity')
  }
  function clearHover() {
    const hadItem = current?.matches(itemSelector)
    for (const el of hovered) clearSurfaceHover(el)
    hovered.clear()
    current = undefined
    point = undefined
    if (hadItem) requestAmbient()
  }
  function paintHover() {
    frame = 0
    if (!point || scopeOff()) return clearHover()
    // Read phase: measure candidate rects and border widths before mutating any styles (avoids layout thrashing).
    const hits: Array<{
      el: HTMLElement
      x: number
      y: number
      proximity: number
      border?: { inset: string; width: string }
    }> = []
    const candidates = root.querySelectorAll<HTMLElement>(surface)
    for (const el of candidates) {
      if (!el.isConnected || !inScope(el) || !hoverEnabled(el) ||
          el.matches(':disabled, [aria-disabled=true], [data-disabled]:not([data-disabled=false])') || el.closest('[inert]')) continue
      const rect = el.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) continue
      const dx = Math.max(rect.left - point.x, point.x - rect.right, 0)
      const dy = Math.max(rect.top - point.y, point.y - rect.bottom, 0)
      const dist = Math.hypot(dx, dy)
      if (dist >= PROXIMITY) continue
      const cs = win.getComputedStyle(el)
      if (cs.visibility !== 'visible') continue
      const proximity = dist === 0 ? 1 : (1 - dist / PROXIMITY) ** 1.35
      let border: { inset: string; width: string } | undefined
      if (!hovered.has(el)) {
        const bt = parseFloat(cs.borderTopWidth) || 0
        const br = parseFloat(cs.borderRightWidth) || 0
        const bb = parseFloat(cs.borderBottomWidth) || 0
        const bl = parseFloat(cs.borderLeftWidth) || 0
        border = bt || br || bb || bl
          ? { inset: `${-bt}px ${-br}px ${-bb}px ${-bl}px`, width: `${Math.max(1, bt, br, bb, bl)}px` }
          : { inset: '0px', width: '1px' }
      }
      hits.push({ el, x: point.x - rect.left, y: point.y - rect.top, proximity, border })
    }
    // Write phase: batch style & attribute mutations after all layout reads complete.
    const nextLit = new Set<HTMLElement>()
    for (const hit of hits) {
      if (hit.border) {
        hit.el.style.setProperty('--tblu-light-inset', hit.border.inset)
        hit.el.style.setProperty('--tblu-light-width', hit.border.width)
      }
      hit.el.style.setProperty('--tblu-hover-light-x', `${hit.x.toFixed(1)}px`)
      hit.el.style.setProperty('--tblu-hover-light-y', `${hit.y.toFixed(1)}px`)
      hit.el.style.setProperty('--tblu-hover-proximity', hit.proximity.toFixed(3))
      hit.el.setAttribute('data-glass-hover-lit', '')
      nextLit.add(hit.el)
    }
    for (const el of hovered) if (!nextLit.has(el)) clearSurfaceHover(el)
    hovered.clear()
    nextLit.forEach(el => hovered.add(el))
    if (current?.matches(itemSelector)) requestAmbient()
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    if (scopeOff()) {
      if (hovered.size || current || point) clearHover()
      return
    }
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>(surface) : null
    const nextCurrent = target && inScope(target) && hoverEnabled(target) &&
      !target.matches(':disabled, [aria-disabled=true], [data-disabled]:not([data-disabled=false])') && !target.closest('[inert]') ? target : undefined
    const prevWasItem = current?.matches(itemSelector)
    current = nextCurrent
    if (prevWasItem && !current?.matches(itemSelector)) requestAmbient()
    point = { x: event.clientX, y: event.clientY }
    if (!frame) frame = win.requestAnimationFrame(paintHover)
  }
  function leave(event: PointerEvent) {
    if (!(event.relatedTarget instanceof Node) || !scope.contains(event.relatedTarget)) clearHover()
  }
  function paintAmbient() {
    ambientFrame = 0
    const recipients = new Set<HTMLElement>()
    for (const group of root.querySelectorAll<HTMLElement>(groupSelector)) {
      if (!inScope(group) || !enabled(group) || group.closest('[inert]')) continue
      const bounds = group.getBoundingClientRect()
      if (!bounds.height || !bounds.width || win.getComputedStyle(group).visibility !== 'visible') continue
      const entries = [...group.querySelectorAll<HTMLElement>(itemSelector)]
        .filter(element => element.closest(groupSelector) === group && !element.closest('[inert]'))
        .flatMap(element => {
          const rect = element.getBoundingClientRect()
          const clip = branch(element)?.getBoundingClientRect() ?? bounds
          const top = Math.max(rect.top, bounds.top, clip.top)
          const bottom = Math.min(rect.bottom, bounds.bottom, clip.bottom)
          return bottom - top > 2 && rect.width > 0 ? [{ element, rect, top, bottom, active: element.matches(activeSelector) }] : []
        })
      const sources = entries.filter(({ element, active }) => active || element === current)
      for (const { element, rect, top, bottom } of entries) {
        let strength = 0, origin = 'top', highlightX = '50%'
        for (const source of sources) {
          // Nearby rows can share an edge across navigation branches.
          if (source.element === element) continue
          const hoverPoint = !source.active && source.element === current ? point : undefined
          const x = hoverPoint ? hoverPoint.x : source.rect.left + source.rect.width * .5
          const leftGap = hoverPoint ? Math.max(rect.left - x, x - rect.right, 0) :
            Math.max(rect.left - source.rect.right, source.rect.left - rect.right, 0)
          const sourceTop = hoverPoint ? Math.min(source.bottom, Math.max(source.top, hoverPoint.y)) : source.top
          const sourceBottom = hoverPoint ? sourceTop : source.bottom
          const distance = Math.hypot(leftGap, Math.max(sourceTop - bottom, top - sourceBottom, 0))
          const amount = Math.max(0, 1 - distance / 105) ** 2 * (hoverPoint ? .26 : .34)
          if (amount <= strength) continue
          strength = amount
          origin = sourceTop > top ? 'bottom' : 'top'
          highlightX = `${Math.max(0, Math.min(rect.width, x - rect.left))}px`
        }
        if (strength < .015) continue
        element.style.setProperty('--tblu-ambient-strength', strength.toFixed(3))
        element.style.setProperty('--tblu-ambient-origin', origin)
        element.style.setProperty('--tblu-ambient-x', highlightX)
        element.setAttribute('data-glass-neighbor-lit', '')
        recipients.add(element)
      }
    }
    for (const element of lit) if (!recipients.has(element)) clearAmbient(element)
    lit.clear()
    recipients.forEach(element => lit.add(element))
  }
  function clearAmbient(element: HTMLElement) {
    element.removeAttribute('data-glass-neighbor-lit')
    element.style.removeProperty('--tblu-ambient-strength')
    element.style.removeProperty('--tblu-ambient-origin')
    element.style.removeProperty('--tblu-ambient-x')
  }
  function requestAmbient() {
    if (!ambientFrame) ambientFrame = win.requestAnimationFrame(paintAmbient)
  }
  function refresh() {
    if (current && (!current.isConnected || !hoverEnabled(current))) current = undefined
    for (const el of [...hovered]) {
      if (!el.isConnected || !hoverEnabled(el)) {
        clearSurfaceHover(el)
        hovered.delete(el)
      }
    }
    if (hovered.size === 0 && !current) point = undefined
    requestAmbient()
  }
  const branchSizes = new win.ResizeObserver(requestAmbient)
  function trackLayout() {
    branchSizes.disconnect()
    for (const element of root.querySelectorAll<HTMLElement>('.tblu-sidebar__branch, .tblu-sidebar__nav, .tblu-sidebar__surface')) {
      if (inScope(element)) branchSizes.observe(element)
    }
  }
  const observe = new win.MutationObserver(records => {
    const structureChanged = records.some(record => record.type === 'childList' &&
      [...record.addedNodes, ...record.removedNodes].some(node => node instanceof Element && (
        node.matches('.tblu-sidebar__branch, .tblu-sidebar__nav') || node.querySelector('.tblu-sidebar__nav')
      )))
    if (structureChanged) trackLayout()
    if (records.some(record => record.type === 'attributes' || [...record.addedNodes, ...record.removedNodes].some(node => node instanceof Element && !node.hasAttribute('data-glass-skip')))) refresh()
  })
  observe.observe(scope, { childList: true, subtree: true, attributes: true,
    attributeFilter: ['data-glass-light', 'data-tblu-material', 'data-tblu-selected', 'aria-current', 'data-open', 'open', 'inert', 'aria-expanded', 'data-glass-morphing', 'data-sidebar', 'data-sidebar-peek'] })
  if (scope !== doc.documentElement) observe.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-glass-light', 'data-tblu-material'] })
  const scroll = (event: Event) => {
    clearHover()
    if (event.target instanceof Element && event.target.matches(groupSelector)) refresh()
  }
  root.addEventListener('pointermove', move as EventListener, { passive: true })
  root.addEventListener('pointerout', leave as EventListener, { passive: true })
  win.addEventListener('scroll', scroll, { capture: true, passive: true })
  const afterTransition = (event: Event) => {
    if (event.target instanceof Element && event.target.matches('.tblu-sidebar__surface, .tblu-sidebar__branch')) refresh()
  }
  root.addEventListener('transitionend', afterTransition)
  const onVisibility = () => { if (doc.hidden) clearHover(); else refresh() }
  win.addEventListener('resize', refresh, { passive: true })
  win.addEventListener('blur', clearHover)
  doc.addEventListener('visibilitychange', onVisibility)
  preference.addEventListener('change', refresh)
  trackLayout()
  refresh()
  return () => {
    observe.disconnect()
    branchSizes.disconnect()
    win.cancelAnimationFrame(frame)
    root.removeEventListener('pointermove', move as EventListener)
    root.removeEventListener('pointerout', leave as EventListener)
    win.removeEventListener('scroll', scroll, true)
    root.removeEventListener('transitionend', afterTransition)
    win.removeEventListener('resize', refresh)
    win.removeEventListener('blur', clearHover)
    doc.removeEventListener('visibilitychange', onVisibility)
    preference.removeEventListener('change', refresh)
    clearHover()
    win.cancelAnimationFrame(ambientFrame)
    for (const element of lit) clearAmbient(element)
  }
}
