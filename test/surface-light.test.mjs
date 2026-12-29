import test from 'node:test'
import assert from 'node:assert/strict'
import { mountSurfaceLight } from '../src/glass/surface-light.ts'

class FakeTarget {
  listeners = new Map()
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set())
    this.listeners.get(type).add(fn)
  }
  removeEventListener(type, fn) { this.listeners.get(type)?.delete(fn) }
  dispatchEvent(ev) {
    for (const fn of this.listeners.get(ev.type) ?? []) fn(ev)
    return true
  }
}

class FakeStyle {
  props = new Map()
  setProperty(name, value) { this.props.set(name, String(value)) }
  getPropertyValue(name) { return this.props.get(name) ?? '' }
  removeProperty(name) { this.props.delete(name) }
}

class FakeNode extends FakeTarget {
  nodeType = 1
  attributes = new Map()
  children = []
  parentElement = null
  isConnected = true
  style = new FakeStyle()
  rect = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }
  computed = { visibility: 'visible', borderTopWidth: '0px', borderRightWidth: '0px', borderBottomWidth: '0px', borderLeftWidth: '0px' }
  constructor(doc, tag = 'div') {
    super()
    this.ownerDocument = doc
    this.tagName = tag.toUpperCase()
  }
  setAttribute(name, value) { this.attributes.set(name, String(value)) }
  getAttribute(name) { return this.attributes.get(name) ?? null }
  hasAttribute(name) { return this.attributes.has(name) }
  removeAttribute(name) { this.attributes.delete(name) }
  append(...nodes) {
    for (const node of nodes) {
      node.parentElement = this
      this.children.push(node)
    }
  }
  contains(node) {
    return node === this || this.children.some(child => child.contains(node))
  }
  getBoundingClientRect() { return this.rect }
  matches(selector) {
    return selector.split(',').some(raw => {
      const part = raw.trim()
      if (!part) return false
      if (part === ':disabled') return this.hasAttribute('disabled')
      if (part === '[aria-current]:not([aria-current=false])') {
        return this.hasAttribute('aria-current') && this.getAttribute('aria-current') !== 'false'
      }
      if (part === '[data-disabled]:not([data-disabled=false])') {
        return this.hasAttribute('data-disabled') && this.getAttribute('data-disabled') !== 'false'
      }
      if (part.startsWith('[') && part.endsWith(']')) {
        const inner = part.slice(1, -1)
        const eq = inner.indexOf('=')
        if (eq < 0) return this.hasAttribute(inner)
        return this.getAttribute(inner.slice(0, eq)) === inner.slice(eq + 1)
      }
      if (part.startsWith('.')) return (this.getAttribute('class') ?? '').split(/\s+/).includes(part.slice(1))
      return false
    })
  }
  closest(selector) {
    for (let cur = this; cur; cur = cur.parentElement) if (cur.matches(selector)) return cur
    return null
  }
  querySelectorAll(selector) {
    const out = []
    for (const child of this.children) {
      if (child.matches(selector)) out.push(child)
      out.push(...child.querySelectorAll(selector))
    }
    return out
  }
}

function setupBoundary() {
  const prevElement = globalThis.Element
  const prevNode = globalThis.Node
  globalThis.Element = FakeNode
  globalThis.Node = FakeNode
  const rafQueue = []
  let rafId = 0
  const doc = new FakeTarget()
  doc.nodeType = 9
  const win = new FakeTarget()
  win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
  win.ResizeObserver = class { observe() {} disconnect() {} }
  win.MutationObserver = class { observe() {} disconnect() {} }
  win.getComputedStyle = el => el.computed
  win.requestAnimationFrame = fn => { const id = ++rafId; rafQueue.push({ id, fn }); return id }
  win.cancelAnimationFrame = id => { const i = rafQueue.findIndex(item => item.id === id); if (i >= 0) rafQueue.splice(i, 1) }
  doc.defaultView = win
  doc.documentElement = new FakeNode(doc, 'html')
  doc.documentElement.setAttribute('data-tblu-material', 'frosted')
  doc.querySelectorAll = selector => doc.documentElement.querySelectorAll(selector)
  const flushRaf = () => { while (rafQueue.length) rafQueue.shift().fn(16) }
  const pendingRafCount = () => rafQueue.length
  const restore = () => { globalThis.Element = prevElement; globalThis.Node = prevNode }
  return { doc, win, flushRaf, pendingRafCount, restore }
}

test('mountSurfaceLight illuminates frosted edges on proximity approach before entering, syncs border inset, and disables in solid mode', () => {
  const { doc, flushRaf, restore } = setupBoundary()
  try {
    const card = new FakeNode(doc, 'div')
    card.setAttribute('data-glass-host', '')
    card.rect = { left: 200, top: 100, right: 400, bottom: 250, width: 200, height: 150 }
    card.computed = { ...card.computed, borderTopWidth: '1px', borderRightWidth: '1px', borderBottomWidth: '1px', borderLeftWidth: '1px' }

    const link = new FakeNode(doc, 'a')
    link.setAttribute('data-glass-light-item', '')
    link.rect = { left: 10, top: 10, right: 110, bottom: 50, width: 100, height: 40 }
    doc.documentElement.append(card, link)

    const stop = mountSurfaceLight(doc)

    // Approaching 40px outside card's left edge illuminates it BEFORE pointer enters card.
    doc.dispatchEvent({ type: 'pointermove', pointerType: 'mouse', target: doc.documentElement, clientX: 160, clientY: 160 })
    flushRaf()
    assert.equal(card.hasAttribute('data-glass-hover-lit'), true)
    assert.equal(card.style.getPropertyValue('--tblu-hover-light-x'), '-40.0px')
    assert.equal(card.style.getPropertyValue('--tblu-hover-light-y'), '60.0px')
    const approachProximity = parseFloat(card.style.getPropertyValue('--tblu-hover-proximity'))
    assert.ok(approachProximity > 0.3 && approachProximity < 0.7, `expected mid proximity, got ${approachProximity}`)
    assert.equal(card.style.getPropertyValue('--tblu-light-inset'), '-1px -1px -1px -1px')
    assert.equal(card.style.getPropertyValue('--tblu-light-width'), '1px')
    assert.equal(link.hasAttribute('data-glass-hover-lit'), false)

    // Inside card: full proximity (1.000).
    doc.dispatchEvent({ type: 'pointermove', pointerType: 'mouse', target: card, clientX: 245, clientY: 112 })
    flushRaf()
    assert.equal(card.hasAttribute('data-glass-hover-lit'), true)
    assert.equal(card.style.getPropertyValue('--tblu-hover-light-x'), '45.0px')
    assert.equal(card.style.getPropertyValue('--tblu-hover-light-y'), '12.0px')
    assert.equal(card.style.getPropertyValue('--tblu-hover-proximity'), '1.000')

    // Moving far away from card (> 96px) onto link clears card and lights borderless link with explicit 0px inset (never inheriting parent -1px).
    doc.dispatchEvent({ type: 'pointermove', pointerType: 'mouse', target: link, clientX: 30, clientY: 25 })
    flushRaf()
    assert.equal(card.hasAttribute('data-glass-hover-lit'), false)
    assert.equal(card.style.getPropertyValue('--tblu-hover-proximity'), '')
    assert.equal(link.hasAttribute('data-glass-hover-lit'), true)
    assert.equal(link.style.getPropertyValue('--tblu-light-inset'), '0px')
    assert.equal(link.style.getPropertyValue('--tblu-light-width'), '1px')

    // Nested borderless child inside a bordered parent card gets explicit 0px inset instead of inheriting -1px.
    const nested = new FakeNode(doc, 'a')
    nested.setAttribute('data-glass-light-item', '')
    nested.rect = { left: 210, top: 110, right: 380, bottom: 150, width: 170, height: 40 }
    card.append(nested)
    doc.dispatchEvent({ type: 'pointermove', pointerType: 'mouse', target: nested, clientX: 250, clientY: 130 })
    flushRaf()
    assert.equal(card.style.getPropertyValue('--tblu-light-inset'), '-1px -1px -1px -1px')
    assert.equal(nested.style.getPropertyValue('--tblu-light-inset'), '0px')
    assert.equal(nested.style.getPropertyValue('--tblu-light-width'), '1px')

    // Leaving window clears hover light.
    doc.dispatchEvent({ type: 'pointerout', pointerType: 'mouse', target: link, relatedTarget: null })
    assert.equal(link.hasAttribute('data-glass-hover-lit'), false)

    // Solid mode disables hover proximity lighting and skips scheduling pointermove RAF frames.
    doc.documentElement.setAttribute('data-tblu-material', 'solid')
    flushRaf()
    doc.dispatchEvent({ type: 'pointermove', pointerType: 'mouse', target: card, clientX: 220, clientY: 120 })
    assert.equal(card.hasAttribute('data-glass-hover-lit'), false)

    stop()
  } finally {
    restore()
  }
})

test('mountSurfaceLight skips data-disabled hosts, short-circuits RAF in solid mode, and clears hover when tab is hidden', () => {
  const { doc, flushRaf, pendingRafCount, restore } = setupBoundary()
  try {
    const activeCard = new FakeNode(doc, 'div')
    activeCard.setAttribute('data-glass-host', '')
    activeCard.rect = { left: 100, top: 100, right: 200, bottom: 200, width: 100, height: 100 }

    const disabledCard = new FakeNode(doc, 'div')
    disabledCard.setAttribute('data-glass-host', '')
    disabledCard.setAttribute('data-disabled', '')
    disabledCard.rect = { left: 100, top: 100, right: 200, bottom: 200, width: 100, height: 100 }

    doc.documentElement.append(activeCard, disabledCard)
    const stop = mountSurfaceLight(doc)
    flushRaf()

    doc.dispatchEvent({ type: 'pointermove', pointerType: 'mouse', target: activeCard, clientX: 150, clientY: 150 })
    flushRaf()
    assert.equal(activeCard.hasAttribute('data-glass-hover-lit'), true)
    assert.equal(disabledCard.hasAttribute('data-glass-hover-lit'), false)

    // Backgrounding the tab clears hover immediately.
    doc.hidden = true
    doc.dispatchEvent({ type: 'visibilitychange' })
    assert.equal(activeCard.hasAttribute('data-glass-hover-lit'), false)
    doc.hidden = false

    // Solid mode does not schedule any hover RAF frames on pointermove.
    doc.documentElement.setAttribute('data-tblu-material', 'solid')
    flushRaf()
    doc.dispatchEvent({ type: 'pointermove', pointerType: 'mouse', target: activeCard, clientX: 150, clientY: 150 })
    assert.equal(pendingRafCount(), 0)

    stop()
  } finally {
    restore()
  }
})

test('mountSurfaceLight paints neighbor ambient light in navigation groups and cleans up on destroy', () => {
  const { doc, flushRaf, restore } = setupBoundary()
  try {
    const nav = new FakeNode(doc, 'nav')
    nav.setAttribute('data-glass-light-group', '')
    nav.rect = { left: 0, top: 0, right: 200, bottom: 300, width: 200, height: 300 }

    const active = new FakeNode(doc, 'a')
    active.setAttribute('data-glass-light-item', '')
    active.setAttribute('aria-current', 'page')
    active.rect = { left: 0, top: 0, right: 200, bottom: 40, width: 200, height: 40 }

    const nearby = new FakeNode(doc, 'a')
    nearby.setAttribute('data-glass-light-item', '')
    nearby.rect = { left: 0, top: 44, right: 200, bottom: 84, width: 200, height: 40 }

    const far = new FakeNode(doc, 'a')
    far.setAttribute('data-glass-light-item', '')
    far.rect = { left: 0, top: 240, right: 200, bottom: 280, width: 200, height: 40 }

    nav.append(active, nearby, far)
    doc.documentElement.append(nav)

    const stop = mountSurfaceLight(doc)
    flushRaf()

    assert.equal(nearby.hasAttribute('data-glass-neighbor-lit'), true)
    assert.equal(nearby.style.getPropertyValue('--tblu-ambient-origin'), 'top')
    assert.ok(parseFloat(nearby.style.getPropertyValue('--tblu-ambient-strength')) > 0.2)
    assert.equal(far.hasAttribute('data-glass-neighbor-lit'), false)

    stop()
    assert.equal(nearby.hasAttribute('data-glass-neighbor-lit'), false)
    assert.equal(nearby.style.getPropertyValue('--tblu-ambient-strength'), '')
  } finally {
    restore()
  }
})
