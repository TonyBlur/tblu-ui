'use client'

import { useCallback, useContext, useEffect, useRef } from 'react'

import { GlassSurfaceContext } from '../../glass-layer'
import type { GlassViewHandle, GlassViewSpec, GlassViewStats } from './runtime'

/**
 * Registers a canvas with the shared glass renderer. The spec is read fresh every
 * frame, so callers keep animation state in refs and simply return a new spec.
 */
export function useGlassCanvas(spec: GlassViewSpec) {
  const profile = useContext(GlassSurfaceContext)
  const enabled = profile.refraction !== false
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const specRef = useRef(spec)
  specRef.current = spec
  const handle = useRef<GlassViewHandle | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (!enabled) {
      canvas.dataset.glassFallback = ''
      canvas.removeAttribute('data-rendered')
      canvas.style.display = 'none'
      return () => {
        delete canvas.dataset.glassFallback
        canvas.style.display = ''
      }
    }
    delete canvas.dataset.glassFallback
    canvas.style.display = ''
    let disposed = false
    // The renderer loads lazily: it is the control's own chunk, fetched when one is on the page.
    import('./runtime')
      .then(({ getGlassRuntime }) => getGlassRuntime())
      .then((runtime) => runtime.createView(canvas, () => specRef.current))
      .then((view) => {
        if (disposed) view.dispose()
        else handle.current = view
      })
      .catch((error) => {
        if (disposed) return
        canvas.dataset.glassFallback = ''
        canvas.style.display = 'none'
        if (!(error instanceof Error && error.message === 'WebGL2 is not available')) {
          console.warn('Liquid glass renderer unavailable', error)
        }
      })
    return () => {
      disposed = true
      handle.current?.dispose()
      handle.current = null
    }
  }, [enabled])

  // Any React render (new props, theme, size) repaints once.
  useEffect(() => {
    if (enabled) handle.current?.invalidate()
  })

  const invalidate = useCallback(() => handle.current?.invalidate(), [])
  /** Running totals of GPU passes for this canvas (zero until the renderer is up). */
  const stats = useCallback((): GlassViewStats => handle.current?.stats() ?? { renders: 0, ms: 0 }, [])
  return { canvasRef, invalidate, stats, enabled }
}
