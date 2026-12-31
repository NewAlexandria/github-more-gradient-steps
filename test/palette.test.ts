import { describe, expect, it } from 'vitest'
import { buildPalette, spectrumFor } from '../src/core/palette'

describe('palette', () => {
  it('builds the requested number of distinct colors', () => {
    const palette = buildPalette(8, '#aceebb', '#116329')
    expect(palette).toHaveLength(8)
    expect(new Set(palette).size).toBe(8)
    expect(palette[0]).toBe('#aceebb')
    expect(palette[7]).toBe('#116329')
  })

  it('adapts the GitHub preset to dark mode', () => {
    expect(spectrumFor('github', false, '#000000', '#ffffff').high).toBe('#116329')
    expect(spectrumFor('github', true, '#000000', '#ffffff').high).toBe('#56d364')
  })
})
