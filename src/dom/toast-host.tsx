import { useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { createToaster, GlassToast, GlassToaster } from '../glass/glass-toast'
import { GlassStyles, GlassSurfaceContext } from '../glass/glass-layer'
import { liquidBlur, liquidOptics, liquidTint } from '../glass/liquid-material'

export function mountToastHost(doc: Document, side:'top'|'bottom', align:'start'|'center'|'end') {
  const container = doc.createElement('div')
  container.dataset.glassSkip = ''
  doc.body.append(container)
  const toaster = createToaster()
  const readLanguage = () => doc.documentElement.lang
  const readMaterial = () => doc.documentElement.dataset.tbluMaterial || 'liquid'
  const subscribe = (update: () => void) => {
    const observer = new MutationObserver(update)
    observer.observe(doc.documentElement, { attributes: true, attributeFilter: ['lang', 'data-tblu-material'] })
    return () => observer.disconnect()
  }
  function Host() {
    const zh = useSyncExternalStore(subscribe, readLanguage).startsWith('zh')
    const material = useSyncExternalStore(subscribe, readMaterial)
    const title = zh ? '通知' : 'Notifications'
    const surface = material === 'liquid'
      ? { refraction: true, 'data-card-material': 'glass' }
      : { refraction: false, 'data-card-material': material }
    return <GlassSurfaceContext.Provider value={surface}>
    <GlassStyles />
    <GlassToaster toaster={toaster} side={side} align={align} title={title} aria-label={title}
      labels={zh ? { more: '展开通知', less: '收起通知', clear: '清除通知' } : undefined} tint={liquidTint} blur={liquidBlur} optics={liquidOptics}>
      {item => <GlassToast id={item.id} closeLabel={(item.data as { closeLabel?: string } | undefined)?.closeLabel} />}
    </GlassToaster>
    </GlassSurfaceContext.Provider>
  }
  createRoot(container).render(<Host />)
  return { toaster }
}
