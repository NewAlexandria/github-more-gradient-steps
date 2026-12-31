import { applyGradient, restoreGradient } from './apply'
import type { Settings } from './settings'

export interface RuntimeHandle {
  refresh: () => void
  stop: () => void
}

export function startRuntime(getSettings: () => Settings): RuntimeHandle {
  let frame = 0
  let applying = false

  const refresh = () => {
    if (frame) cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      frame = 0
      applying = true
      try {
        const settings = getSettings()
        if (!settings.enabled) {
          restoreGradient(document)
          return
        }
        applyGradient(settings, document)
      } finally {
        applying = false
      }
    })
  }

  const observer = new MutationObserver((mutations) => {
    if (applying) return
    if (mutations.every(isOwnMutation)) return
    refresh()
  })
  observer.observe(document.documentElement, { childList: true, subtree: true })

  const onTheme = () => refresh()
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', onTheme)
  const themeObserver = new MutationObserver(onTheme)
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-color-mode', 'data-dark-theme', 'data-light-theme'],
  })

  refresh()

  return {
    refresh,
    stop() {
      observer.disconnect()
      themeObserver.disconnect()
      media.removeEventListener('change', onTheme)
      if (frame) cancelAnimationFrame(frame)
      restoreGradient(document)
    },
  }
}

function isOwnMutation(mutation: MutationRecord): boolean {
  const nodes = [...Array.from(mutation.addedNodes), ...Array.from(mutation.removedNodes)]
  return nodes.length > 0 && nodes.every((node) => {
    if (!(node instanceof HTMLElement)) return false
    return node.hasAttribute('data-mgs-legend') || node.hasAttribute('data-mgs-panel') || Boolean(node.closest('[data-mgs-panel]'))
  })
}
