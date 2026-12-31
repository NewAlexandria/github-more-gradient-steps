import { describe, expect, it } from 'vitest'
import { parseCount } from '../src/core/parse'

describe('parseCount', () => {
  it('reads empty, singular, plural, and comma counts', () => {
    expect(parseCount('No contributions on January 4th.')).toBe(0)
    expect(parseCount('1 contribution on August 23rd.')).toBe(1)
    expect(parseCount('411 contributions on December 2nd.')).toBe(411)
    expect(parseCount('1,024 contributions on January 11th.')).toBe(1024)
  })

  it('returns null when the text is not a contribution count', () => {
    expect(parseCount('')).toBeNull()
    expect(parseCount('Contribution Graph')).toBeNull()
  })
})
