import { describe, expect, it } from 'vitest'
import { buildPalette, spectrumFor, type CustomSpectrum } from '../src/core/palette'

const unusedCustom: CustomSpectrum = {
  low: '#000000',
  mid: '#ffffff',
  high: '#ffffff',
  customStops: 2,
}

describe('palette', () => {
  it('builds the requested number of distinct colors', () => {
    const palette = buildPalette(8, ['#aceebb', '#116329'])
    expect(palette).toHaveLength(8)
    expect(new Set(palette).size).toBe(8)
    expect(palette[0]).toBe('#aceebb')
    expect(palette[7]).toBe('#116329')
  })

  it('adapts the GitHub preset to dark mode', () => {
    expect(spectrumFor('github', false, unusedCustom).stops.at(-1)).toBe('#116329')
    expect(spectrumFor('github', true, unusedCustom).stops.at(-1)).toBe('#56d364')
  })

  it('spreads a multi-stop spectrum across the requested steps', () => {
    const stops = spectrumFor('heat', false, unusedCustom).stops
    expect(stops).toEqual(['#3fb950', '#f0c000', '#f85149'])
    const palette = buildPalette(3, stops)
    expect(palette).toEqual(stops)
    const wider = buildPalette(9, stops)
    expect(wider).toHaveLength(9)
    expect(wider[0]).toBe(stops[0])
    expect(wider[4]).toBe(stops[1])
    expect(wider[8]).toBe(stops[2])
  })

  it('builds a full rainbow from violet through red', () => {
    const stops = spectrumFor('rainbow', false, unusedCustom).stops
    expect(stops).toHaveLength(7)
    const palette = buildPalette(7, stops)
    expect(palette).toEqual(stops)
    expect(palette[0]).toBe('#8b5cf6')
    expect(palette[1]).toBe('#388bfd')
    expect(palette[3]).toBe('#3fb950')
    expect(palette[4]).toBe('#f0c000')
    expect(palette[6]).toBe('#f85149')
  })

  it('builds a red, white, blue spectrum', () => {
    expect(spectrumFor('rwb', false, unusedCustom).stops).toEqual(['#f85149', '#ffffff', '#0550ae'])
    expect(spectrumFor('rwb', true, unusedCustom).stops).toEqual(['#ff8b82', '#ffffff', '#79c0ff'])
    const palette = buildPalette(3, spectrumFor('rwb', false, unusedCustom).stops)
    expect(palette).toEqual(['#f85149', '#ffffff', '#0550ae'])
  })

  it('keeps red, white, blue steps in the red-to-blue family', () => {
    const palette = buildPalette(11, spectrumFor('rwb', false, unusedCustom).stops)
    expect(palette[0]).toBe('#f85149')
    expect(palette[5]).toBe('#ffffff')
    expect(palette[10]).toBe('#0550ae')
    for (const color of palette.slice(1, 5)) {
      const [r, g, b] = rgb(color)
      expect(r).toBeGreaterThan(g)
      expect(r).toBeGreaterThan(b)
    }
    for (const color of palette.slice(6, 10)) {
      const [r, g, b] = rgb(color)
      expect(b).toBeGreaterThan(r)
      expect(b).toBeGreaterThan(g)
    }
  })

  it('keeps custom on two colors unless three stops are requested', () => {
    expect(spectrumFor('custom', false, {
      low: '#ff0000',
      mid: '#ffffff',
      high: '#0000ff',
      customStops: 2,
    }).stops).toEqual(['#ff0000', '#0000ff'])
    expect(spectrumFor('custom', false, {
      low: '#ff0000',
      mid: '#ffffff',
      high: '#0000ff',
      customStops: 3,
    }).stops).toEqual(['#ff0000', '#ffffff', '#0000ff'])
  })
})

function rgb(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ]
}
