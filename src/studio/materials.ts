export type StudioMaterial = 'glass' | 'frosted' | 'solid'
export type StudioOptics = { bend: number; dispersion: number; rim: number; tint: number; blur: number }
export const defaultOptics: StudioOptics = { bend: 1, dispersion: .12, rim: .8, tint: .68, blur: 5 }

export function studioCardMaterial(material: StudioMaterial, optics: StudioOptics) {
  return {
    'data-card-material': material,
    refraction: material === 'glass',
    tint: optics.tint,
    blur: optics.blur,
    optics: { refraction: optics.bend, dispersion: optics.dispersion, rim: optics.rim },
    style: material === 'frosted' ? {
      backdropFilter: `blur(${optics.blur * 3}px) saturate(1.42)`,
      backgroundColor: `color-mix(in srgb, var(--tblu-panel) ${optics.tint * 100}%, transparent)`,
    } : undefined,
  }
}
