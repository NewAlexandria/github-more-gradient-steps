import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { applyGradient, readDayCounts, restoreGradient } from '../src/core/apply'
import { DEFAULT_SETTINGS } from '../src/core/settings'

function loadFixture(): void {
  const html = readFileSync(resolve('fixtures/calendar.html'), 'utf8')
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  document.documentElement.setAttribute('data-color-mode', 'light')
  document.body.innerHTML = parsed.body.innerHTML
}

describe('applyGradient', () => {
  it('reads tooltip counts from the live calendar shape', () => {
    loadFixture()
    const days = readDayCounts(document)
    expect(days).toHaveLength(8)
    expect(days.map((day) => day.count)).toEqual([0, 1, 7, 20, 54, 139, 411, 1024])
  })

  it('paints more than five colors and rebuilds the legend', () => {
    loadFixture()
    const distinct = applyGradient({ ...DEFAULT_SETTINGS, steps: 8 }, document)
    const painted = Array.from(document.querySelectorAll<HTMLElement>('td.ContributionCalendar-day'))
      .map((cell) => cell.style.getPropertyValue('background-color'))
    expect(new Set(painted).size).toBeGreaterThan(5)
    expect(distinct).toBeGreaterThan(5)
    expect(document.querySelectorAll('[data-mgs-legend]')).toHaveLength(8)
    expect(document.querySelector('#contribution-graph-legend-level-1')).toHaveProperty('hidden', true)
  })

  it('changes the spectrum when the step count changes', () => {
    loadFixture()
    applyGradient({ ...DEFAULT_SETTINGS, steps: 8 }, document)
    applyGradient({ ...DEFAULT_SETTINGS, steps: 12 }, document)
    expect(document.querySelectorAll('[data-mgs-legend]')).toHaveLength(12)
  })

  it('uses six log steps by default', () => {
    loadFixture()
    applyGradient(DEFAULT_SETTINGS, document)
    expect(DEFAULT_SETTINGS.steps).toBe(6)
    expect(DEFAULT_SETTINGS.scale).toBe('log')
    expect(document.querySelectorAll('[data-mgs-legend]')).toHaveLength(6)
  })

  it('restores GitHub legend swatches', () => {
    loadFixture()
    applyGradient(DEFAULT_SETTINGS, document)
    restoreGradient(document)
    expect(document.querySelectorAll('[data-mgs-legend]')).toHaveLength(0)
    expect(document.querySelector('#contribution-graph-legend-level-4')).toHaveProperty('hidden', false)
  })
})
