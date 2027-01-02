export type PresetId = 'github' | 'ocean' | 'ember' | 'violet' | 'rainbow' | 'heat' | 'rwb' | 'custom'

export type CustomStopCount = 2 | 3

export interface CustomSpectrum {
  low: string
  mid: string
  high: string
  customStops: CustomStopCount
}

export interface Spectrum {
  empty: string
  stops: string[]
}

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

export function isPresetId(value: unknown): value is PresetId {
  return value === 'github'
    || value === 'ocean'
    || value === 'ember'
    || value === 'violet'
    || value === 'rainbow'
    || value === 'heat'
    || value === 'rwb'
    || value === 'custom'
}

export function isCustomStopCount(value: unknown): value is CustomStopCount {
  return value === 2 || value === 3
}

export function normalizeHex(value: string, fallback: string): string {
  const match = HEX_RE.exec(value.trim())
  if (!match?.[1]) return fallback
  const hex = match[1].length === 3
    ? match[1].split('').map((part) => part + part).join('')
    : match[1]
  return `#${hex.toLowerCase()}`
}

export function spectrumFor(preset: PresetId, dark: boolean, custom: CustomSpectrum): Spectrum {
  const empty = dark ? '#151b23' : '#eff2f5'

  if (preset === 'custom') {
    const low = normalizeHex(custom.low, dark ? '#033a16' : '#aceebb')
    const high = normalizeHex(custom.high, dark ? '#56d364' : '#116329')
    if (custom.customStops === 3) {
      return {
        empty,
        stops: [low, normalizeHex(custom.mid, '#ffffff'), high],
      }
    }
    return { empty, stops: [low, high] }
  }

  if (preset === 'ocean') {
    return dark
      ? { empty, stops: ['#0a3069', '#79c0ff'] }
      : { empty, stops: ['#b6e3ff', '#0550ae'] }
  }

  if (preset === 'ember') {
    return dark
      ? { empty, stops: ['#5c1d0e', '#ffa657'] }
      : { empty, stops: ['#ffd8b5', '#bc4c00'] }
  }

  if (preset === 'violet') {
    return dark
      ? { empty, stops: ['#3b1d6e', '#d2a8ff'] }
      : { empty, stops: ['#e6d5ff', '#6639ba'] }
  }

  if (preset === 'rainbow') {
    return dark
      ? { empty, stops: ['#e2c5ff', '#79b8ff', '#56d4dd', '#56d364', '#f5d76e', '#ffb86b', '#ff8b82'] }
      : { empty, stops: ['#8b5cf6', '#388bfd', '#22b8cf', '#3fb950', '#f0c000', '#f0883e', '#f85149'] }
  }

  if (preset === 'heat') {
    return dark
      ? { empty, stops: ['#56d364', '#f5d76e', '#ff8b82'] }
      : { empty, stops: ['#3fb950', '#f0c000', '#f85149'] }
  }

  if (preset === 'rwb') {
    return dark
      ? { empty, stops: ['#ff8b82', '#ffffff', '#79c0ff'] }
      : { empty, stops: ['#f85149', '#ffffff', '#0550ae'] }
  }

  return dark
    ? { empty, stops: ['#033a16', '#56d364'] }
    : { empty, stops: ['#aceebb', '#116329'] }
}

export function buildPalette(steps: number, stops: string[]): string[] {
  const n = Math.max(1, Math.round(steps))
  const colors = (stops.length > 0 ? stops : ['#116329']).map((stop, index, all) => (
    normalizeHex(stop, index === all.length - 1 ? '#116329' : '#aceebb')
  ))
  const last = colors[colors.length - 1] ?? '#116329'
  if (n === 1) return [last]
  if (colors.length === 1) return Array.from({ length: n }, () => last)

  const segments = colors.length - 1
  const points = colors.map(hexToOklch)
  const palette: string[] = []
  for (let i = 0; i < n; i += 1) {
    if (i === 0) {
      palette.push(colors[0] ?? last)
      continue
    }
    if (i === n - 1) {
      palette.push(last)
      continue
    }
    const position = (i / (n - 1)) * segments
    const segment = Math.min(Math.floor(position), segments - 1)
    const t = position - segment
    if (t < 1e-9) {
      palette.push(colors[segment] ?? last)
      continue
    }
    const start = points[segment]
    const end = points[segment + 1]
    if (!start || !end) {
      palette.push(last)
      continue
    }
    palette.push(oklchToHex({
      l: lerp(start.l, end.l, t),
      c: lerp(start.c, end.c, t),
      h: interpolateHue(start, end, t),
    }))
  }
  return palette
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

const NEUTRAL_CHROMA = 0.02

function interpolateHue(start: Oklch, end: Oklch, t: number): number {
  if (start.c < NEUTRAL_CHROMA) return end.h
  if (end.c < NEUTRAL_CHROMA) return start.h
  return lerpHue(start.h, end.h, t)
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
