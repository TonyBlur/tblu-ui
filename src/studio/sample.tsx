import type { ReactNode } from 'react'
import { GlassCard } from '../glass/glass-card'

export function Sample({ title, children, wide = false, id }: { title: string; children: ReactNode; wide?: boolean; id?: string }) {
  return <GlassCard as="section" id={id} className="studio-panel" data-wide={wide || undefined} data-glass-passive=""><h2>{title}</h2>{children}</GlassCard>
}
