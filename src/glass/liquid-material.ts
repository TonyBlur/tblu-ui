import type { GlassOptics } from './glass-layer'

/** The optical profile shared by floating chrome, controls, fields and overlays. */
export const liquidTint = .68
export const liquidContentTint = .78
export const liquidBlur = 5
export const liquidDark = [18 / 255, 23 / 255, 36 / 255] as const
export const liquidEdge = { light: .09, dark: .20, width: .55 }
export const liquidOptics: GlassOptics = {
  referenceHeight: 60, refraction: 1, dispersion: .12, rim: .8, rimWidth: .78,
  fresnel: .55, inner: .23, reflection: .6, mirror: .5,
  outlineAlpha: 0, borderWidth: liquidEdge.width,
  borderColor: '#172032', borderAlpha: liquidEdge.light,
  dark: { tintColor: '#121724', borderColor: '#d7e6ff', borderAlpha: liquidEdge.dark },
}
/** Restrained content-layer optics for reading cards (Apple HIG control-vs-content separation). */
export const liquidContentOptics: GlassOptics = {
  ...liquidOptics,
  refraction: .55, dispersion: .04, rim: .55, fresnel: .38, inner: .16, reflection: .42, mirror: .25,
}
