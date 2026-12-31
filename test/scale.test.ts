import { describe, expect, it } from 'vitest'
import { bucketForCount, clampSteps, DEFAULT_STEPS } from '../src/core/scale'

describe('scale', () => {
  it('defaults to 6 steps', () => {
    expect(DEFAULT_STEPS).toBe(6)
    expect(clampSteps(Number.NaN)).toBe(6)
  })

  it('clamps the step count to 2..32', () => {
    expect(clampSteps(8)).toBe(8)
    expect(clampSteps(1)).toBe(2)
    expect(clampSteps(99)).toBe(32)
  })

  it('keeps empty days in bucket 0', () => {
    expect(bucketForCount(0, 411, 8, 'log')).toBe(0)
  })

  it('puts 20 and 411 in different log buckets at 8 steps', () => {
    const twenty = bucketForCount(20, 411, 8, 'log')
    const peak = bucketForCount(411, 411, 8, 'log')
    expect(peak).toBe(8)
    expect(twenty).toBeGreaterThan(1)
    expect(twenty).toBeLessThan(peak)
  })

  it('uses linear and quantile scales', () => {
    expect(bucketForCount(411, 411, 8, 'linear')).toBe(8)
    expect(bucketForCount(20, 411, 8, 'linear')).toBe(1)
    const counts = [1, 7, 20, 54, 139, 411]
    expect(bucketForCount(1, 411, 8, 'quantile', counts)).toBeGreaterThanOrEqual(1)
    expect(bucketForCount(411, 411, 8, 'quantile', counts)).toBe(8)
  })
})
