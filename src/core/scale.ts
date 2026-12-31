export type ScaleMode = 'log' | 'linear' | 'quantile'

export const MIN_STEPS = 2
export const MAX_STEPS = 32
export const DEFAULT_STEPS = 8

export function clampSteps(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_STEPS
  return Math.min(MAX_STEPS, Math.max(MIN_STEPS, Math.round(value)))
}

export function isScaleMode(value: unknown): value is ScaleMode {
  return value === 'log' || value === 'linear' || value === 'quantile'
}

export function bucketForCount(
  count: number,
  maxCount: number,
  steps: number,
  mode: ScaleMode,
  positiveCounts: readonly number[] = [],
): number {
  if (count <= 0) return 0
  const n = clampSteps(steps)

  if (mode === 'quantile') {
    const sorted = positiveCounts.filter((value) => value > 0).slice().sort((a, b) => a - b)
    if (sorted.length === 0) return 1
    let rank = 0
    for (const value of sorted) {
      if (value <= count) rank += 1
    }
    return clampBucket(Math.ceil((rank / sorted.length) * n), n)
  }

  const max = Math.max(maxCount, count, 1)
  const t = mode === 'linear' ? count / max : Math.log1p(count) / Math.log1p(max)
  return clampBucket(Math.ceil(t * n), n)
}

function clampBucket(bucket: number, steps: number): number {
  return Math.min(steps, Math.max(1, bucket))
}
