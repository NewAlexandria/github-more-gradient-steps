import { describe, expect, it } from 'vitest'
import { buildPalette, spectrumFor } from '../src/core/palette'

describe('palette', () => {
  it('builds the requested number of distinct colors', () => {
    const palette = buildPalette(8, ['#aceebb', '#116329'])
    expect(palette).toHaveLength(8)
    expect(new Set(palette).size).toBe(8)
    expect(palette[0]).toBe('#aceebb')
    expect(palette[7]).toBe('#116329')
  })

  it('adapts the GitHub preset to dark mode', () => {
    expect(spectrumFor('github', false, '#000000', '#ffffff').stops.at(-1)).toBe('#116329')
    expect(spectrumFor('github', true, '#000000', '#ffffff').stops.at(-1)).toBe('#56d364')
  })

  it('spreads a multi-stop spectrum across the requested steps', () => {
    const stops = spectrumFor('heat', false, '#000000', '#ffffff').stops
    expect(stops).toEqual(['#1a7f37', '#9a6700', '#cf222e'])
    const palette = buildPalette(3, stops)
    expect(palette).toEqual(stops)
    const wider = buildPalette(9, stops)
    expect(wider).toHaveLength(9)
    expect(wider[0]).toBe(stops[0])
    expect(wider[4]).toBe(stops[1])
    expect(wider[8]).toBe(stops[2])
  })

  it('builds a full rainbow from violet through red', () => {
    const stops = spectrumFor('rainbow', false, '#000000', '#ffffff').stops
    expect(stops).toHaveLength(7)
    const palette = buildPalette(7, stops)
    expect(palette).toEqual(stops)
    expect(palette[0]).toBe('#6639ba')
    expect(palette[6]).toBe('#cf222e')
  })
})
