type Channels = [number, number, number]
export type ColorFormat = 'hex' | 'rgb' | 'hsl'

export function toHex([red, green, blue]: Channels) {
  return '#' + [red, green, blue].map(value => Math.round(value).toString(16).padStart(2, '0')).join('')
}

export function hexChannels(hex: string): Channels {
  return [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16) || 0) as Channels
}

export function hueToRgb(hue: number, chroma: number, offset: number): Channels {
  const first = (((hue % 360) + 360) % 360) / 60
  const second = chroma * (1 - Math.abs(first % 2 - 1))
  const sectors: Channels[] = [[chroma, second, 0], [second, chroma, 0], [0, chroma, second], [0, second, chroma], [second, 0, chroma], [chroma, 0, second]]
  return sectors[Math.floor(first)].map(channel => 255 * (channel + offset)) as Channels
}

function colorParts(hex: string) {
  const [red, green, blue] = hexChannels(hex).map(channel => channel / 255)
  const high = Math.max(red, green, blue), low = Math.min(red, green, blue), chroma = high - low
  const sector = !chroma ? 0 : high === red ? (green - blue) / chroma : high === green ? 2 + (blue - red) / chroma : 4 + (red - green) / chroma
  const hue = (sector * 60 + 360) % 360
  return { hue, high, low, chroma }
}

export function hexToHsv(hex: string): Channels {
  const { hue, high, chroma } = colorParts(hex)
  return [hue, high ? chroma / high : 0, high]
}

export function formatColor(hex: string, format: ColorFormat) {
  if (format === 'hex') return hex.toUpperCase()
  if (format === 'rgb') return `rgb(${hexChannels(hex).join(', ')})`
  const { hue, high, low, chroma } = colorParts(hex)
  const lightness = (high + low) / 2
  const saturation = chroma ? chroma / (1 - Math.abs(2 * lightness - 1)) : 0
  return `hsl(${Math.round(hue)}, ${Math.round(100 * saturation)}%, ${Math.round(100 * lightness)}%)`
}

export function parseColor(text: string, format: ColorFormat) {
  const value = text.trim().toLowerCase()
  if (format === 'hex') return /^#[0-9a-f]{6}$/.test(value) ? value : undefined
  const match = value.match(format === 'rgb'
    ? /^rgb\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)$/
    : /^hsl\(\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)%\s*[, ]\s*(\d+(?:\.\d+)?)%\s*\)$/)
  if (!match) return
  const channels = match.slice(1).map(Number) as Channels
  if (format === 'rgb') return channels.every(channel => channel <= 255) ? toHex(channels) : undefined
  const [hue, saturation, lightness] = channels
  if (!Number.isFinite(hue) || saturation > 100 || lightness > 100) return
  const light = lightness / 100
  const chroma = (1 - Math.abs(2 * light - 1)) * saturation / 100
  return toHex(hueToRgb(hue, chroma, light - chroma / 2))
}
