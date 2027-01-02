import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, normalizeSettings } from '../src/core/settings'

describe('settings', () => {
  it('keeps older two-color custom settings on two stops', () => {
    const settings = normalizeSettings({
      preset: 'custom',
      low: '#112233',
      high: '#445566',
    })
    expect(settings.customStops).toBe(2)
    expect(settings.low).toBe('#112233')
    expect(settings.mid).toBe(DEFAULT_SETTINGS.mid)
    expect(settings.high).toBe('#445566')
  })

  it('accepts a three-color custom gradient', () => {
    const settings = normalizeSettings({
      preset: 'custom',
      customStops: 3,
      low: '#ff0000',
      mid: '#ffffff',
      high: '#0000ff',
    })
    expect(settings.customStops).toBe(3)
    expect(settings.low).toBe('#ff0000')
    expect(settings.mid).toBe('#ffffff')
    expect(settings.high).toBe('#0000ff')
  })

  it('accepts the red, white, blue preset', () => {
    expect(normalizeSettings({ preset: 'rwb' }).preset).toBe('rwb')
  })
})
