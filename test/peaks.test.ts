import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { applyGradient, restoreGradient } from '../src/core/apply'
import { DEFAULT_SETTINGS, normalizeSettings } from '../src/core/settings'

function loadFixture(mode: 'light' | 'dark' = 'light'): void {
  const html = readFileSync(resolve('fixtures/calendar.html'), 'utf8')
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  document.documentElement.setAttribute('data-color-mode', mode)
  document.body.innerHTML = parsed.body.innerHTML
}

function peakCounts(): number[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-mgs-peak]')).map((cell) => {
    const tip = document.querySelector(`tool-tip[for="${cell.id}"]`)
    const text = tip?.textContent ?? ''
    const match = text.match(/([\d,]+)/)
    return match ? Number(match[1].replaceAll(',', '')) : 0
  }).sort((a, b) => b - a)
}

describe('peak day outlines', () => {
  it('defaults to outlining the top 5 days and clamps the setting to 3..5', () => {
    expect(DEFAULT_SETTINGS.topDays).toBe(5)
    expect(normalizeSettings({}).topDays).toBe(5)
    expect(normalizeSettings({ topDays: 1 }).topDays).toBe(3)
    expect(normalizeSettings({ topDays: 9 }).topDays).toBe(5)
  })

  it('outlines the busiest days in the visible calendar', () => {
    loadFixture()
    applyGradient(DEFAULT_SETTINGS, document)
    expect(peakCounts()).toEqual([1024, 411, 139, 54, 20])
    const peak = document.querySelector<HTMLElement>('#contribution-day-component-0-7')
    expect(peak?.style.getPropertyValue('outline')).toContain('#000000')
  })

  it('includes every day tied at the cutoff count', () => {
    loadFixture()
    const tip = document.querySelector('tool-tip[for="contribution-day-component-0-4"]')
    if (tip) tip.textContent = '139 contributions on January 8th.'
    applyGradient({ ...DEFAULT_SETTINGS, topDays: 3 }, document)
    expect(peakCounts()).toEqual([1024, 411, 139, 139])
  })

  it('uses a white outline on a dark theme', () => {
    loadFixture('dark')
    applyGradient({ ...DEFAULT_SETTINGS, topDays: 3 }, document)
    const peak = document.querySelector<HTMLElement>('#contribution-day-component-0-7')
    expect(peak?.style.getPropertyValue('outline')).toContain('#ffffff')
  })

  it('removes peak outlines when the calendar is restored', () => {
    loadFixture()
    applyGradient(DEFAULT_SETTINGS, document)
    restoreGradient(document)
    expect(document.querySelectorAll('[data-mgs-peak]')).toHaveLength(0)
    const peak = document.querySelector<HTMLElement>('#contribution-day-component-0-7')
    expect(peak?.style.getPropertyValue('outline')).toBe('')
  })
})
