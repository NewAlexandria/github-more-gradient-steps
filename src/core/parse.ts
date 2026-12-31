const COUNT_RE = /^\s*(no|\d[\d,]*)\s+contributions?\b/i

export function parseCount(text: string | null | undefined): number | null {
  if (!text) return null
  const match = COUNT_RE.exec(text.replace(/\s+/g, ' ').trim())
  if (!match?.[1]) return null
  if (match[1].toLowerCase() === 'no') return 0
  return Number(match[1].replaceAll(',', ''))
}
