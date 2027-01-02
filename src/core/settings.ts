import { isPresetId, normalizeHex, type CustomStopCount, type PresetId } from './palette'
import { clampSteps, DEFAULT_STEPS, isScaleMode, type ScaleMode } from './scale'

export interface Settings {
  enabled: boolean
  steps: number
  scale: ScaleMode
  preset: PresetId
  customStops: CustomStopCount
  low: string
  mid: string
  high: string
  topDays: number
}

export const MIN_TOP_DAYS = 3
export const MAX_TOP_DAYS = 5
export const DEFAULT_TOP_DAYS = 5

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  steps: DEFAULT_STEPS,
  scale: 'log',
  preset: 'github',
  customStops: 2,
  low: '#aceebb',
  mid: '#ffffff',
  high: '#116329',
  topDays: DEFAULT_TOP_DAYS,
}

export function clampTopDays(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_TOP_DAYS
  return Math.min(MAX_TOP_DAYS, Math.max(MIN_TOP_DAYS, Math.round(value)))
}

export const SETTINGS_KEY = 'github-more-gradient-steps'

export function normalizeSettings(input: unknown): Settings {
  const raw = input && typeof input === 'object' ? input as Partial<Settings> : {}
  return {
    enabled: raw.enabled !== false,
    steps: clampSteps(typeof raw.steps === 'number' ? raw.steps : DEFAULT_STEPS),
    scale: isScaleMode(raw.scale) ? raw.scale : DEFAULT_SETTINGS.scale,
    preset: isPresetId(raw.preset) ? raw.preset : DEFAULT_SETTINGS.preset,
    customStops: Number(raw.customStops) === 3 ? 3 : DEFAULT_SETTINGS.customStops,
    low: normalizeHex(typeof raw.low === 'string' ? raw.low : DEFAULT_SETTINGS.low, DEFAULT_SETTINGS.low),
    mid: normalizeHex(typeof raw.mid === 'string' ? raw.mid : DEFAULT_SETTINGS.mid, DEFAULT_SETTINGS.mid),
    high: normalizeHex(typeof raw.high === 'string' ? raw.high : DEFAULT_SETTINGS.high, DEFAULT_SETTINGS.high),
    topDays: clampTopDays(typeof raw.topDays === 'number' ? raw.topDays : DEFAULT_TOP_DAYS),
  }
}
