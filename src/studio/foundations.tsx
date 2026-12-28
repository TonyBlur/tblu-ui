import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, GripVertical, Layers3, PanelTop, Sparkles } from 'lucide-react'
import { GlassCard } from '../glass/glass-card'
import { Separator } from '../separator'
import { Sample } from './sample'
import { useCopy } from './strings'
import { GlassButton } from '../glass/glass-button'
import { studioCardMaterial, type StudioMaterial, type StudioOptics } from './materials'

const cards = [
  { id: 'review', zh: '设计评审', en: 'Design review', value: '10:00', size: 'wide' },
  { id: 'notes', zh: '会议记录', en: 'Meeting notes', value: '12', size: 'small' },
  { id: 'assets', zh: '设计资源', en: 'Design assets', value: '24', size: 'small' },
  { id: 'prototype', zh: '原型演示', en: 'Prototype review', value: '14:30', size: 'wide' },
] as const
type Card = typeof cards[number]

export function Foundations({material, optics}: {material: StudioMaterial; optics: StudioOptics}) {
  const copy = useCopy()
  const [order, setOrder] = useState<readonly Card[]>(cards)
  const grid = useRef<HTMLDivElement>(null)
  const drag = useRef<{
    id: Card['id']; node: HTMLElement; pointer: number; x: number; y: number
    before: readonly Card[]; slots: DOMRect[]; left: number; top: number; active: boolean
  } | null>(null)
  const previous = useRef(new Map<HTMLElement, {left:number; top:number}>())
  const positions = () => Array.from(grid.current!.querySelectorAll<HTMLElement>('[data-card-id]'))
  const follow = (d: NonNullable<typeof drag.current>) => {
    d.node.style.translate = (d.left-d.node.offsetLeft)+'px '+(d.top-d.node.offsetTop)+'px'
  }
  useLayoutEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.tbluMotion === 'reduced'
    for (const el of positions()) {
      const last = previous.current.get(el)
      const left = el.offsetLeft, top = el.offsetTop
      previous.current.set(el,{left,top})
      if (drag.current?.node === el) follow(drag.current)
      else if (!reduced && last && (left !== last.left || top !== last.top)) {
        el.animate([{translate:(last.left-left)+'px '+(last.top-top)+'px'},{translate:'0px 0px'}],{duration:280,easing:'cubic-bezier(.18,.87,.28,1.1)'})
      }
    }
  }, [order])
  const move = (id: Card['id'], to: number) => setOrder(before => {
    const from = before.findIndex(card => card.id === id)
    if (from < 0 || from === to || to < 0 || to >= before.length) return before
    const next = [...before]
    next.splice(to, 0, ...next.splice(from, 1))
    return next
  })
  const preview = (event: PointerEvent) => {
    const d = drag.current
    if (!d || d.pointer !== event.pointerId) return
    const dx = event.clientX-d.x, dy = event.clientY-d.y
    if (!d.active && Math.hypot(dx,dy)<4) return
    d.active = true
    d.node.dataset.dragging = ''
    const box = grid.current!.getBoundingClientRect()
    const initial = d.slots[d.before.findIndex(item => item.id===d.id)]
    d.left = initial.left - box.left + dx
    d.top = initial.top - box.top + dy
    follow(d)
    // Stable hit zones prevent a reflow under a stationary pointer from reversing the move.
    const index = d.slots.findIndex(r => event.clientX>=r.left && event.clientX<=r.right && event.clientY>=r.top && event.clientY<=r.bottom)
    if (index>=0) move(d.id,index)
  }
  const finish = (event: PointerEvent) => {
    const d = drag.current
    if (!d || d.pointer!==event.pointerId) return
    if (event.type==='pointerup') preview(event)
    else setOrder(d.before)
    drag.current = null
    delete d.node.dataset.dragging
    d.node.style.removeProperty('translate')
  }
  return <div className="studio-stack" data-wide=""><Sample id="glass-card" title={copy('卡片', 'Cards')} wide>
    <p>{copy('拖动卡片调整顺序，也可以使用卡片上的箭头。', 'Drag cards to reorder them, or use the arrows on each card.')}</p>
    <div ref={grid} className="studio-optic-preview studio-bento" onPointerMove={preview} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
      <div className="studio-optic-pattern" aria-hidden="true" />
      {order.map((card, index) => <GlassCard key={card.id} className="studio-foundation__card studio-card-material"
        data-card-id={card.id} {...studioCardMaterial(material, optics)} data-card-size={card.size}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || !(event.target instanceof Element) || event.target.closest('button')) return
          if (event.pointerType === 'touch' && !event.target.closest('.studio-bento__handle')) return
          if (drag.current) return
          const node = event.currentTarget
          drag.current = {id:card.id, node, x:event.clientX, y:event.clientY, pointer:event.pointerId, before:order,
            slots:positions().map(el => el.getBoundingClientRect()), left:node.offsetLeft, top:node.offsetTop, active:false}
          grid.current!.setPointerCapture(event.pointerId)
        }}>
        <span className="studio-bento__title"><span className="studio-bento__handle" aria-hidden="true"><GripVertical size={16} /></span>{copy(card.zh, card.en)}</span>
        <strong>{card.value}</strong>
        <div className="studio-row">
          <GlassButton size="sm" className="studio-bento__arrow" aria-label={copy('向前移动', 'Move earlier') + ' · ' + copy(card.zh, card.en)}
            disabled={index === 0} onClick={() => move(card.id, index - 1)}><ArrowLeft size={14} /></GlassButton>
          <GlassButton size="sm" className="studio-bento__arrow" aria-label={copy('向后移动', 'Move later') + ' · ' + copy(card.zh, card.en)}
            disabled={index === order.length - 1} onClick={() => move(card.id, index + 1)}><ArrowRight size={14} /></GlassButton>
        </div>
      </GlassCard>)}
    </div>
  </Sample><Sample id="foundation" title={copy('排版与布局', 'Typography and layout')} wide>
    <div className="studio-foundation">
      {[
        [PanelTop, copy('布局', 'Layout'), copy('卡片在可用空间内自动换行。', 'Cards reflow as the workspace narrows.')],
        [Layers3, copy('表面', 'Surface'), copy('面板的背景、边缘和文字均使用主题颜色。', 'The panel background, rim and text follow the theme.')],
        [Sparkles, copy('图标', 'Icons'), copy('配合文字标识组件，装饰性图标从辅助技术隐藏。', 'Labels identify components, and decorative icons are hidden from assistive technology.')],
      ].map(([Icon, label, description]) => {
        const Glyph = Icon as typeof PanelTop
        return <GlassCard className="studio-foundation__card" key={String(label)}>
          <Glyph size={20} aria-hidden="true" /><h3>{String(label)}</h3><p>{String(description)}</p>
        </GlassCard>
      })}
    </div>
    <Separator label={copy('滚动区域', 'Scrollable area')} />
    <div className="studio-foundation__scroll" tabIndex={0} role="region" aria-label={copy('滚动区域', 'Scrollable area')}>
      {Array.from({length:7},(_, index) => <p key={index}>{copy('排版示例', 'Typography sample')} {index + 1}</p>)}
    </div>
  </Sample></div>
}
