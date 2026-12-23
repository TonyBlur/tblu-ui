import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { GlassCard } from './glass/glass-card'
import { GlassButton } from './glass/glass-button'

export function Drawer({ open, onOpenChange, title, closeLabel = 'Close', children }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; closeLabel?: string; children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useEffect(() => {
    const node = dialog.current
    if (open && node && !node.open) node.showModal()
    if (!open && node?.open) node.close()
  }, [open])
  return <dialog ref={dialog} className="tblu-drawer" data-glass-skip="" aria-labelledby={heading}
    onCancel={event => { event.preventDefault(); onOpenChange(false) }}
    onClick={event => { if (event.target === event.currentTarget) onOpenChange(false) }}>
    {open && <GlassCard className="tblu-drawer__panel">
      <div className="tblu-drawer__bar"><h2 id={heading}>{title}</h2>
        <GlassButton size="sm" className="tblu-drawer__close" onClick={() => onOpenChange(false)} aria-label={closeLabel}><X size={17} /></GlassButton>
      </div>
      <div className="tblu-drawer__content">{children}</div>
    </GlassCard>}
  </dialog>
}
