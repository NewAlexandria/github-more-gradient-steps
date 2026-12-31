import { parseCount } from './parse'
import { buildPalette, spectrumFor } from './palette'
import { bucketForCount } from './scale'
import type { Settings } from './settings'
import { isDarkTheme } from './theme'

const CELL_SELECTOR = 'td.ContributionCalendar-day'
const STEP_ATTR = 'data-mgs-step'
const LEGEND_ATTR = 'data-mgs-legend'
const ORIGINAL_BG_ATTR = 'data-mgs-original-bg'
const PEAK_ATTR = 'data-mgs-peak'

export interface DayCount {
  cell: HTMLTableCellElement
  count: number | null
  level: number
}

export function readDayCounts(root: ParentNode = document): DayCount[] {
  return Array.from(root.querySelectorAll<HTMLTableCellElement>(CELL_SELECTOR)).map((cell) => ({
    cell,
    count: countForCell(cell, root),
    level: Number(cell.dataset.level ?? '0'),
  }))
}

export function applyGradient(settings: Settings, root: ParentNode = document): number {
  if (!settings.enabled) {
    restoreGradient(root)
    return 0
  }

  const days = readDayCounts(root)
  if (days.length === 0) return 0
  for (const day of days) clearPeakOutline(day.cell)

  const knownCounts = days.some((day) => day.count !== null)
  const resolved = days.map((day) => ({
    ...day,
    count: day.count ?? (knownCounts ? null : fallbackCount(day.level)),
  }))
  const painted = resolved.filter((day) => day.count !== null) as Array<DayCount & { count: number }>
  const counts = painted.map((day) => day.count)
  const maxCount = Math.max(0, ...counts)
  const positiveCounts = counts.filter((count) => count > 0)
  const spectrum = spectrumFor(settings.preset, isDarkTheme(root), settings.low, settings.high)
  const palette = buildPalette(settings.steps, spectrum.stops)
  const high = spectrum.stops[spectrum.stops.length - 1] ?? spectrum.empty

  for (const day of painted) {
    const bucket = bucketForCount(day.count, maxCount, settings.steps, settings.scale, positiveCounts)
    paintCell(day.cell, bucket === 0 ? spectrum.empty : palette[bucket - 1] ?? high, bucket)
  }

  rebuildLegends(root, spectrum.empty, palette)
  outlinePeakDays(painted, settings.topDays, isDarkTheme(root))
  return new Set(
    painted.map((day) => day.cell.style.getPropertyValue('background-color')),
  ).size
}

export function restoreGradient(root: ParentNode = document): void {
  for (const cell of Array.from(root.querySelectorAll<HTMLElement>(CELL_SELECTOR))) {
    const original = cell.getAttribute(ORIGINAL_BG_ATTR)
    cell.style.removeProperty('background-color')
    if (original) cell.style.backgroundColor = original
    cell.removeAttribute(ORIGINAL_BG_ATTR)
    cell.removeAttribute(STEP_ATTR)
    clearPeakOutline(cell)
  }

  for (const legend of Array.from(root.querySelectorAll<HTMLElement>(`[${LEGEND_ATTR}]`))) {
    legend.remove()
  }

  for (const swatch of Array.from(root.querySelectorAll<HTMLElement>('[id^="contribution-graph-legend-level-"]'))) {
    swatch.hidden = false
    swatch.style.removeProperty('background-color')
  }
}

function countForCell(cell: HTMLTableCellElement, root: ParentNode): number | null {
  if (cell.id) {
    const tip = root.querySelector(`tool-tip[for="${cssEscape(cell.id)}"]`)
    const fromTip = parseCount(tip?.textContent)
    if (fromTip !== null) return fromTip
  }

  const fromAria = parseCount(cell.getAttribute('aria-label'))
  if (fromAria !== null) return fromAria

  const describedBy = cell.getAttribute('aria-describedby')
  if (describedBy) {
    for (const id of describedBy.split(/\s+/)) {
      if (id.startsWith('contribution-graph-legend-level-')) continue
      const node = root instanceof Document
        ? root.getElementById(id)
        : root.querySelector(`#${cssEscape(id)}`)
      const fromDescribed = parseCount(node?.textContent)
      if (fromDescribed !== null) return fromDescribed
    }
  }

  return parseCount(cell.textContent)
}

function fallbackCount(level: number): number {
  if (!Number.isFinite(level) || level <= 0) return 0
  return level
}

export function peakOutlineColor(dark: boolean): string {
  return dark ? '#ffffff' : '#000000'
}

function outlinePeakDays(
  days: Array<DayCount & { count: number }>,
  topDays: number,
  dark: boolean,
): void {
  for (const day of days) clearPeakOutline(day.cell)

  const positive = days.filter((day) => day.count > 0).sort((a, b) => b.count - a.count)
  if (positive.length === 0) return

  const cutoffIndex = Math.min(topDays, positive.length) - 1
  const cutoff = positive[cutoffIndex]?.count ?? 0
  const color = peakOutlineColor(dark)
  for (const day of positive) {
    if (day.count < cutoff) continue
    day.cell.setAttribute(PEAK_ATTR, '')
    day.cell.style.setProperty('outline', `1px solid ${color}`, 'important')
    day.cell.style.setProperty('outline-offset', '0px', 'important')
  }
}

function clearPeakOutline(cell: HTMLElement): void {
  cell.style.removeProperty('outline')
  cell.style.removeProperty('outline-offset')
  cell.removeAttribute(PEAK_ATTR)
}

function paintCell(cell: HTMLElement, color: string, bucket: number): void {
  if (!cell.hasAttribute(ORIGINAL_BG_ATTR)) {
    cell.setAttribute(ORIGINAL_BG_ATTR, cell.style.backgroundColor)
  }
  cell.style.setProperty('background-color', color, 'important')
  cell.setAttribute(STEP_ATTR, String(bucket))
}

function rebuildLegends(root: ParentNode, empty: string, palette: string[]): void {
  const anchors = Array.from(root.querySelectorAll<HTMLElement>('#contribution-graph-legend-level-0'))
  for (const emptySwatch of anchors) {
    const row = emptySwatch.parentElement
    if (!row) continue

    emptySwatch.style.setProperty('background-color', empty, 'important')
    for (let level = 1; level <= 4; level += 1) {
      const swatch = row.querySelector<HTMLElement>(`#contribution-graph-legend-level-${level}`)
      if (swatch) swatch.hidden = true
    }

    for (const stale of Array.from(row.querySelectorAll(`[${LEGEND_ATTR}]`))) {
      stale.remove()
    }

    const more = Array.from(row.children).find((child) => child.textContent?.trim() === 'More')
    palette.forEach((color, index) => {
      const swatch = document.createElement('div')
      swatch.setAttribute(LEGEND_ATTR, String(index + 1))
      swatch.className = emptySwatch.className
      swatch.style.width = '10px'
      swatch.style.height = '10px'
      swatch.style.setProperty('background-color', color, 'important')
      const label = document.createElement('span')
      label.className = 'sr-only'
      label.textContent = `Gradient step ${index + 1} of ${palette.length}.`
      swatch.append(label)
      row.insertBefore(swatch, more ?? null)
    })
  }
}

function cssEscape(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') return CSS.escape(value)
  return value.replace(/"/g, '\\"')
}
