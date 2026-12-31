export type PresetId = 'github' | 'ocean' | 'ember' | 'violet' | 'custom'

export interface Spectrum {
  empty: string
  low: string
  high: string
}

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

export function isPresetId(value: unknown): value is PresetId {
  return value === 'github' || value === 'ocean' || value === 'ember' || value === 'violet' || value === 'custom'
}

export function normalizeHex(value: string, fallback: string): string {
  const match = HEX_RE.exec(value.trim())
  if (!match?.[1]) return fallback
  const hex = match[1].length === 3
    ? match[1].split('').map((part) => part + part).join('')
    : match[1]
  return `#${hex.toLowerCase()}`
}

export function spectrumFor(preset: PresetId, dark: boolean, customLow: string, customHigh: string): Spectrum {
  if (preset === 'custom') {
    return {
      empty: dark ? '#151b23' : '#eff2f5',
      low: normalizeHex(customLow, dark ? '#033a16' : '#aceebb'),
      high: normalizeHex(customHigh, dark ? '#56d364' : '#116329'),
    }
  }

  if (preset === 'ocean') {
    return dark
      ? { empty: '#151b23', low: '#0a3069', high: '#79c0ff' }
      : { empty: '#eff2f5', low: '#b6e3ff', high: '#0550ae' }
  }

  if (preset === 'ember') {
    return dark
      ? { empty: '#151b23', low: '#5c1d0e', high: '#ffa657' }
      : { empty: '#eff2f5', low: '#ffd8b5', high: '#bc4c00' }
  }

  if (preset === 'violet') {
    return dark
      ? { empty: '#151b23', low: '#3b1d6e', high: '#d2a8ff' }
      : { empty: '#eff2f5', low: '#e6d5ff', high: '#6639ba' }
  }

  return dark
    ? { empty: '#151b23', low: '#033a16', high: '#56d364' }
    : { empty: '#eff2f5', low: '#aceebb', high: '#116329' }
}

export function buildPalette(steps: number, low: string, high: string): string[] {
  const n = Math.max(1, Math.round(steps))
  if (n === 1) return [normalizeHex(high, '#116329')]
  const from = normalizeHex(low, '#aceebb')
  const to = normalizeHex(high, '#116329')
  const start = hexToOklch(from)
  const end = hexToOklch(to)
  const colors: string[] = []
  for (let i = 0; i < n; i += 1) {
    if (i === 0) {
      colors.push(from)
      continue
    }
    if (i === n - 1) {
      colors.push(to)
      continue
    }
    const t = i / (n - 1)
    colors.push(oklchToHex({
      l: lerp(start.l, end.l, t),
      c: lerp(start.c, end.c, t),
      h: lerpHue(start.h, end.h, t),
    }))
  }
  return colors
}

interface Oklch {
  l: number
  c: number
  h: number
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpHue(a: number, b: number, t: number): number {
  let delta = b - a
  if (delta > 180) delta -= 360
  if (delta < -180) delta += 360
  return (a + delta * t + 360) % 360
}

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.slice(1)
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

function srgbToLinear(channel: number): number {
  const x = channel / 255
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
}

function linearToSrgb(channel: number): number {
  const x = channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055
  return Math.round(Math.min(1, Math.max(0, x)) * 255)
}

function hexToOklch(hex: string): Oklch {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear) as [number, number, number]
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
  return {
    l: L,
    c: Math.hypot(A, B),
    h: (Math.atan2(B, A) * 180) / Math.PI,
  }
}

function oklchToHex(color: Oklch): string {
  const hr = (color.h * Math.PI) / 180
  const A = color.c * Math.cos(hr)
  const B = color.c * Math.sin(hr)
  const l = (color.l + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (color.l - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (color.l - 0.0894841775 * A - 1.2914855480 * B) ** 3
  const r = linearToSrgb(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)
  const g = linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)
  const b = linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
  return rgbToHex(r, g, b)
}
